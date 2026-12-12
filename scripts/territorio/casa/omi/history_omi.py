"""Appendice GeoPOI 2006–2008 su codici osservati a inizio 2009, più riscontri storici."""
import csv
import json
import html
import re
import hashlib
from pathlib import Path
import time
import requests
from normalise import TYPES,normalise,write_quotes
from process_omi import save,IH

ROOT='https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/stampaomi.php?'
PERIODS=['20061','20062','20071','20072','20081','20082']
CONTROL=['20091','20101','20132','20141','20182','20191','20241','20242','20261']


def clean(value):
    return ' '.join(html.unescape(re.sub(r'<[^>]+>',' ',value)).split())


def fields(doc,period,zone,link):
    plain=clean(doc)
    for check in [f'Anno {period[:4]} - Semestre {period[4]}','LAMEZIA TERME (M208)',f'Codice zona: {zone} ']:
        if check not in plain: raise ValueError(f'Intestazione non attesa: {check}')
    name=plain.split('Zona: ',1)[1].split(' Codice zona:',1)[0]
    for tr in re.findall(r'<tr\b[^>]*>(.*?)</tr>',doc,re.I|re.S):
        cells=[clean(c) for c in re.findall(r'<td\b[^>]*>(.*?)</td>',tr,re.I|re.S)]
        if not cells or cells[0] not in TYPES: continue
        if len(cells)!=8: raise ValueError(f'Celle GeoPOI inattese: {cells}')
        for i in [2,3,5,6]:
            cells[i]=cells[i].replace(',','.').replace('-','')
        yield [period,'079160','M208','Lamezia Terme','CZ',zone,link,zone[0],name,'Residenziale',*cells]


def fetch_history(raw,dest):
    archive=raw/'geopoi'
    archive.mkdir(parents=True,exist_ok=True)
    by_period={}
    with (dest/'quotes.csv').open(encoding='utf-8') as f:
        for r in csv.DictReader(f):
            if r['cadastre']=='M208':
                by_period.setdefault(r['period'],{}).setdefault((r['zone'],r['link']),[]).append(list(r.values()))
    tasks=[(p,z,l) for p in PERIODS for z,l in sorted(by_period['20091'])]
    for i,p in enumerate(CONTROL):
        zones=sorted(by_period[p])
        tasks.append((p,*zones[(i*7)%len(zones)]))
    rows,issues,log=[],[],[]
    session=requests.Session()
    for p,z,l in tasks:
        url=ROOT+f'M208/{l}/{p}/R/{z}/0/0'
        target=archive/f'{p}-{z}.html'
        if not target.exists():
            time.sleep(0.8)
            response=session.get(url,timeout=40)
            response.raise_for_status()
            body=response.content
            entries=list(fields(body.decode('utf-8'),p,z,l))
            target.write_bytes(body)
        else:
            body=target.read_bytes()
            entries=list(fields(body.decode('utf-8'),p,z,l))
        decoded=[normalise(r,issues) for r in entries]
        if p in PERIODS:
            rows.extend(decoded)
        else:
            def essential(items):
                return sorted((r[9],r[10],*[float(v) if v and j in [0,1,3,4] else v for j,v in enumerate(r[11:])]) for r in items)
            if essential(decoded)!=essential(by_period[p][z,l]):
                raise ValueError(f'Disaccordo tra GeoPOI e fornitura per {p} {z}')
        log.append({'period':p,'zone':z,'link':l,'url':url,'observations':len(decoded),
                    'sample_check':p in CONTROL,'sha256':hashlib.sha256(body).hexdigest()})
        print(p,z,len(decoded),flush=True)
    write_quotes(dest/'history.csv',rows)
    save(dest/'history_issues.csv',IH,issues)
    (dest/'history_sources.json').write_text(json.dumps(log,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')


if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--raw',type=Path,default=Path('raw'))
    parser.add_argument('--out',type=Path,default=Path('.'))
    args=parser.parse_args()
    fetch_history(args.raw,args.out)
