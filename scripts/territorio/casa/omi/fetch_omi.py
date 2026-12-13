"""Aggiorna la cache locale delle forniture OMI e dei riscontri di Cruscotto Italia."""
import argparse
import concurrent.futures
import hashlib
import json
import re
import time
from pathlib import Path
import requests
from normalise import CITIES

REPO='addisfederico-web/omi-portale'
AGID='https://cruscotto-italia.dati.gov.it/data/omi/'
MATCH=re.compile(r'dati/(quotazioni/OMI_[0-9]{4}[12]\.csv\.gz|ntn/ntn_[0-9]{4}\.csv|perimetri/(CZ\.geojson\.gz|fornitura\.json)|stato\.json)')
LOCK=Path(__file__).with_name('omi.lock.json')


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def git_sha(data):
    return hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()


def download(url):
    for attempt in range(3):
        try:
            r=requests.get(url,timeout=(15,75))
            r.raise_for_status()
            return r.content
        except requests.HTTPError as error:
            if error.response.status_code<500 or attempt==2:
                raise
        except (requests.Timeout,requests.ConnectionError):
            if attempt==2: raise
        time.sleep(2**(attempt+1))


def latest():
    api=f'https://api.github.com/repos/{REPO}'
    commit=json.loads(download(api+'/commits/main'))['sha']
    tree=json.loads(download(api+'/git/trees/'+commit+'?recursive=1'))
    if tree.get('truncated'): raise ValueError('Inventario remoto incompleto')
    indexed={node['path']:node['sha'] for node in tree['tree'] if MATCH.fullmatch(node['path'])}
    if not indexed or 'dati/stato.json' not in indexed: raise ValueError('Tracciato remoto non riconosciuto')
    return {'repository':REPO,'revision':commit,'files':indexed,'agid':{}}


def archive_change(file,data,digest):
    """Conserva i contenuti precedenti per impronta. Scrive solo file completi."""
    if file.exists():
        previous=file.read_bytes()
        if previous==data: return
        version=file.parent/'revisions'/digest(previous)/file.name
        version.parent.mkdir(exist_ok=True,parents=True)
        if not version.exists(): version.write_bytes(previous)
    temp=file.with_name(file.name+'.tmp')
    temp.write_bytes(data)
    temp.replace(file)


def fetch(raw,refresh=False):
    raw.mkdir(parents=True,exist_ok=True)
    locked=json.loads(LOCK.read_text(encoding='utf-8'))
    plan=latest() if refresh else locked
    if not re.fullmatch('[a-f0-9]{40}',plan['revision']) or plan['repository']!=REPO:
        raise ValueError('Riferimento non valido')
    if set(locked['files'])-set(plan['files']):
        raise ValueError('Forniture storiche rimosse dalla fonte, controllare prima di proseguire')

    def resource(item):
        remote,want=item
        if not MATCH.fullmatch(remote): raise ValueError(f'Percorso non previsto: {remote}')
        target=raw/Path(remote).name
        if target.exists() and git_sha(target.read_bytes())==want: return
        body=download(f'https://raw.githubusercontent.com/{REPO}/{plan["revision"]}/{remote}')
        if git_sha(body)!=want: raise ValueError(f'Impronta inattesa per {remote}')
        archive_change(target,body,git_sha)

    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        list(pool.map(resource,sorted(plan['files'].items())))
    status=json.loads((raw/'stato.json').read_text(encoding='utf-8'))
    filenames={Path(key).name for key in plan['files']}
    for p in status['semestri_completi']:
        if f'OMI_{p}.csv.gz' not in filenames: raise ValueError('Semestre mancante '+p)
    for y in status['ntn_anni']:
        if f'ntn_{y}.csv' not in filenames: raise ValueError('NTN mancante '+str(y))
    for code,(istat,city) in CITIES.items():
        name=istat+'.json'
        target=raw/name
        if target.exists() and sha256(target.read_bytes())==plan['agid'].get(name): continue
        body=download(AGID+name)
        doc=json.loads(body)
        if doc['istat_code']!=istat or doc['codcom']!=code:
            raise ValueError(f'Identità AgID non valida: {city}')
        if not refresh and sha256(body)!=plan['agid'][name]:
            raise ValueError('Il riscontro AgID è cambiato. Acquisire una nuova versione con --refresh.')
        plan['agid'][name]=sha256(body)
        archive_change(target,body,sha256)
    info=(json.dumps(plan,ensure_ascii=False,indent=2,sort_keys=True)+'\n').encode()
    archive_change(raw/'omi.lock.json',info,sha256)
    print(f"{plan['revision']} — {len(plan['files'])} file, {len(plan['agid'])} riscontri AgID")
    return plan


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--raw',type=Path,default=Path('raw'))
    parser.add_argument('--refresh',action='store_true',help='Verifica anche nuovi semestri e revisioni upstream')
    args=parser.parse_args()
    fetch(args.raw,args.refresh)
