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

def check_layers(folder, last, geometry_hash):
    census = read(folder/'incroci.json')
    micro = read(folder/'micro.json')
    sheets = read(folder/'fogli.json')
    night = read(folder/'notte.json')
    layers = (
        ('incroci', census['geography'], census['sources']['geometrySha256']),
        ('micro', micro['period'], micro['sources']['geometrySha256']),
        ('fogli', sheets['audit']['period'], sheets['sources']['geometrySha256']),
        ('notte', night['geography'], night['hash']['geometry']),
    )
    for name, period, fingerprint in layers:
        if period != last or fingerprint != geometry_hash:
            raise ValueError(f'{name}: semestre o perimetri OMI cambiati, rivedere i raccordi prima della pubblicazione')
    sources = micro['sources']
    if sources['displaySha256'] != sha(ROOT/'data/processed/territorio/istat_sezioni_censimento_lamezia.geojson'):
        raise ValueError('Geometrie ISTAT di visualizzazione cambiate, rivedere il raccordo delle sezioni')
    for source, file in (('territory', 'R18_21.zip'), ('anncsu', 'anncsu_full.json'), ('census2023', 'census.json')):
        if sources[source+'Sha256'] != census['sources']['sha256'][file]:
            raise ValueError(f'Estratti diversi fra sezioni e riparto per zona: {file}')
    if sources['census2021Sha256'] != census['sources']['extract2021Sha256']:
        raise ValueError('Estratti ISTAT 2021 incoerenti')
    zones = set(census['zones'])
    for name, records in (('sezioni', micro['sections']), ('fogli', sheets['sheets'])):
        if {p['zone'] for v in records.values() for p in v['parts']} != zones:
            raise ValueError(f'Zone OMI incoerenti nel raccordo con {name}')
    return sheets['sources']['sheetsSha256']

def local_layers(stage, cache, mode, last, shape):
    folder = stage/'incroci'
    geometry_hash = sha(shape)
    if last != read(OUTPUT/'market.json')['periods'][-1]:
        raise ValueError(f'Nuovo semestre {last}, rivedere perimetri, associazioni ed etichette prima della pubblicazione')
    sheet_hash = check_layers(OUTPUT, last, geometry_hash)
    run('incroci/night.py', '--geometry', shape, '--output', folder/'notte.json')
    shared = cache/('census-'+last)
    for name, script in (('incroci', 'incroci/incroci.py'), ('micro', 'incroci/micro.py'), ('fogli', 'geo/fogli.py')):
        file = name+'.json'
        if mode == 'offline':
            shutil.copyfile(OUTPUT/file, folder/file)
        else:
            run(script, '--geometry', shape, '--cache', shared, '--output', folder/file)
    if check_layers(folder, last, geometry_hash) != sheet_hash:
        raise ValueError('Cartografia catastale aggiornata, rivedere i fogli prima della pubblicazione')
    # Offline è possibile riusare i soli pesi verificati se la cache conserva
    # i perimetri ma non i microdati. Controllare anche le impronte storiche.
    panel = folder/'panel.json'
    inputs = ('anncsu_full.json', 'R18_21.zip', 'census.json', '079160_map.geojson.gz')
    if mode == 'offline' and not all((shared/f).is_file() for f in inputs):
        shutil.copyfile(OUTPUT/'panel.json', panel)
    else:
        run('incroci/panel.py', '--geo', shape.parent, '--cache', shared, '--output', panel)
    index = read(shape.parent/'index.json')
    hashes = {p: sha(shape.parent/(k+'.geojson')) for p,k in index.items() if k}
    if hashes != read(panel)['audit']['geometrySha256']:
        raise ValueError('Semestri o perimetri storici diversi dal pannello dei civici')
    run('incroci/test_micro.py', MICRO_DATA=folder/'micro.json')
    run('geo/test_fogli.py')
    run('geo/test_fogli.py', folder/'fogli.json')

def validate(stage, output):
    run('omi/test_omi.py',OMI_DATA=stage/'omi')
    run('geo/test_geografie.py')
    run('geo/test_geografie.py',stage/'geo/out',stage/'omi/quotes.csv')
    run('volumi/test_volumi.py',VOLUMI_DATA=stage/'volumi/volumi.json')
    run(stage/'context/test_context.py',CASA_CONTEXT=stage/'context/context.json')
    build(stage, output)
    for file in ('micro.json', 'fogli.json', 'panel.json'):
        shutil.copyfile(stage/'incroci'/file, output/file)
    for file in ('strade.json', 'accordo.json'):
        shutil.copyfile(OUTPUT/file, output/file)
    if not set(read(output/'strade.json')) <= set(read(output/'micro.json')['roads']):
        raise ValueError('Rivedere i collegamenti editoriali delle strade non più presenti')
    run('incroci/test_panel.py', PANEL_DIR=output)
    data = read(output/'market.json')
    geo = read(output/'geo.json')
    previous = read(OUTPUT/'geo.json')
    if geo['index'] != previous['index'] or geo['shapes'] != previous['shapes']:
        raise ValueError('Copertura o confini storici modificati, rivedere la cartografia prima della pubblicazione')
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
        local_layers(stage, cache, mode, last, shape)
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
