"""Genera una versione candidata in un percorso separato. Non effettua commit né deploy."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import zipfile
from assemble import ROOT, OUTPUT, build, read

HERE = Path(__file__).resolve().parent

def run(script,*args,**env):
    subprocess.run([sys.executable,'-B',HERE/script,*map(str,args)], cwd=ROOT,check=True,
                   env={**os.environ,**{k:str(v) for k,v in env.items()}})

def sha(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()

def validate(stage, output):
    run('omi/test_omi.py',OMI_DATA=stage/'omi')
    run('geo/test_geografie.py')
    run('geo/test_geografie.py',stage/'geo/out',stage/'omi/quotes.csv')
    run('volumi/test_volumi.py',VOLUMI_DATA=stage/'volumi/volumi.json')
    run(stage/'context/test_context.py',CASA_CONTEXT=stage/'context/context.json')
    build(stage, output)
    data = read(output/'market.json')
    geo = read(output/'geo.json')
    for p,s in geo['index'].items():
        if p not in data['raw'] or len(geo['shapes'][s])<20:
            raise ValueError(f'Copertura anomala {p}')
    for p in data['periods']:
        if not read(output/'context.json')['foi'].get(p[:4]+'-S'+p[-1]):
            raise ValueError('Manca il deflatore '+p)
    if not set(read(OUTPUT/'market.json')['periods'])<=set(data['periods']):
        raise ValueError('Semestri già pubblicati mancanti')
    last=data['periods'][-1]
    if set(geo['shapes'][geo['index'][last]])!=set(read(OUTPUT/'incroci.json')['zones']):
        raise ValueError('Nuovi codici di zona, rivedere etichette e raccordi')

def candidate(cache, dest, mode, macro):
    if dest.exists():
        raise FileExistsError('Usare un percorso candidato ancora libero')
    dest.parent.mkdir(parents=True,exist_ok=True)
    raw=cache/'omi'
    if mode!='offline':
        run('omi/fetch_omi.py','--raw',raw,*(['--refresh'] if mode=='refresh' else []))
    lock=raw/'omi.lock.json'
    if mode=='offline':
        from importlib import import_module
        sys.path.insert(0,str(HERE/'omi'))
        check=import_module('fetch_omi')
        meta=read(lock)
        for key,digest in meta['files'].items():
            if check.git_sha((raw/Path(key).name).read_bytes())!=digest:
                raise ValueError(key)
        for key,digest in meta['agid'].items():
            if sha(raw/key)!=digest: raise ValueError(key)
    with tempfile.TemporaryDirectory(dir=dest.parent) as tmp:
        stage=Path(tmp)/'edition'
        for part in ('omi','geo/out','volumi','incroci','annunci'):
            (stage/part).mkdir(parents=True,exist_ok=True)
        for f in ('history.csv','history_sources.json'):
            shutil.copy(HERE/'omi'/f,stage/'omi'/f)
        shutil.copy(lock,stage/'omi/omi.lock.json')
        run('omi/process_omi.py','--raw',raw,'--out',stage/'omi')
        last=read(stage/'omi/omi_audit.json')['last']
        run('geo/geografie.py','--cache',cache/'geo','--out',stage/'geo/out','--end',last,
            *(['--offline'] if mode=='offline' else ['--refresh','2']))
        shape=stage/'geo/out'/(last+'.geojson')
        run('incroci/night.py','--geometry',shape,'--output',stage/'incroci/notte.json')
        fixed=read(OUTPUT/'incroci.json')
        if mode=='offline':
            if fixed['sources']['geometrySha256']!=sha(shape):
                raise ValueError('Il riparto va ricalcolato sulle nuove geometrie')
            shutil.copy(OUTPUT/'incroci.json',stage/'incroci/incroci.json')
        else:
            run('incroci/incroci.py','--geometry',shape,'--cache',cache/('census-'+last),
                '--output',stage/'incroci/incroci.json')
        run('volumi/volumi.py','--raw',raw,'--output',stage/'volumi/volumi.json')
        shutil.copytree(HERE/'context',stage/'context',ignore=shutil.ignore_patterns('__pycache__'))
        if macro:
            run('context/update_macro.py',stage/'macro')
            shutil.copytree(stage/'macro',stage/'context',dirs_exist_ok=True)
        run(stage/'context/build_context.py')
        shutil.copy(OUTPUT/'annunci.json',stage/'annunci/annunci.json')
        validate(stage,stage/'web')
        package=stage/'Lamezia_OMI.gpkg'
        run('geo/geopackage.py','--geo',stage/'geo/out','--omi',stage/'omi','--out',package,
            '--context',stage/'context/context.json','--volumi',stage/'volumi/volumi.json',
            '--incroci',stage/'incroci/incroci.json')
        with zipfile.ZipFile(stage/'Lamezia_OMI.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
            archive.write(package,package.name)
        changes={f.name:{'sha256':sha(f),'changed':not (OUTPUT/f.name).exists() or read(f)!=read(OUTPUT/f.name)}
                 for f in sorted((stage/'web').glob('*.json'))}
        report={'last':last,'inputs':read(lock)['revision'],'outputs':changes}
        (stage/'changes.json').write_text(json.dumps(report,indent=2)+'\n')
        print(report)
        stage.rename(dest)

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--cache',type=Path,required=True)
    cli.add_argument('--out',type=Path,required=True)
    cli.add_argument('--mode',choices=['locked','offline','refresh'],default='locked')
    cli.add_argument('--macro',action='store_true',help='Verifica anche FOI, TAEG e IPAB')
    args=cli.parse_args()
    if args.macro and args.mode=='offline': cli.error('Aggiornamento macro richiede accesso alla rete')
    candidate(args.cache.resolve(),args.out.resolve(),args.mode,args.macro)
