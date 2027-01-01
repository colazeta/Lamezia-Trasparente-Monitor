#!/usr/bin/env python3
"""Reproduce the official municipal/province/region comparison from the pinned workbook."""
import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
import math

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'artifacts/lamezia-trasparente/src/data/generated/lameziaIstatIdiseContext2023.json'
RAW=ROOT/'data/raw/territorio/istat/idise_2023/context-extract.json'
SOURCE_SHA='86c8c814b1fc75d8b34e7760c33dfeb0039f157287352a24cc433b942cbba487'
EXTRACT_SHA='36c34be46f331802c8b2ecbc5799d3c4f0a39420c49cfe0202f57834c94b96a4'
DIS=[f'DIS{i}' for i in range(1,10)]
COUNT=['POP_TOT','POP_FAM','FAM','POP_FAM_DIS','FAM_DIS']
SOURCE={'name':'ISTAT','url':'https://www.istat.it/comunicato-stampa/dati-disagio-socio-economico-livello-sub-comunale-idise/','workbookUrl':'https://www.istat.it/wp-content/uploads/2026/10/Indicatori_per_comune_2023_reg_prov-9dicembre2026.xlsx','workbookSha256':SOURCE_SHA,'workbookBytes':3344050,'referenceDate':'2023-12-31','editionDate':'2026-12-09','retrievedAt':'2027-01-01T22:00:16.373578Z','license':'CC BY 4.0','licenseUrl':'https://creativecommons.org/licenses/by/4.0/'}

def workbook_rows(path):
    if hashlib.sha256(path.read_bytes()).hexdigest()!=SOURCE_SHA:raise ValueError('workbook hash mismatch')
    spec=importlib.util.spec_from_file_location('adu',Path(__file__).with_name('build-lamezia-idise-snapshot.py'))
    reader=importlib.util.module_from_spec(spec);spec.loader.exec_module(reader)
    definitions={r[0]:' '.join(r[1].split()) for r in reader.read_sheet(path,'Tracciato dati 2023') if len(r)>=2 and r[0] in DIS}
    expected=json.loads((OUT.parent/'lameziaIstatIdise2023.json').read_text())['definitions']
    if definitions!={k:' '.join(v.split()) for k,v in expected.items()}:raise ValueError('indicator definitions differ from ADU workbook')
    results=[]; national=[]
    for sheet,code,name,field,label in [('Indicatori per comune','079160','Lamezia Terme','PRO_COM','municipality'),('Indicatori per provincia','079','Catanzaro','COD_PROV','province'),('Indicatori per regione','18','Calabria','COD_REG','region')]:
        rows=reader.read_sheet(path,sheet);h=rows[1];keys=[*DIS,*COUNT]
        if len(set(h))!=len(h) or not set(keys+[field]).issubset(h):raise ValueError('invalid official columns')
        records=[(i,dict(zip(h,r))) for i,r in enumerate(rows[2:],3)]
        matches=[(i,r) for i,r in records if r.get(field)==code]
        if len(matches)!=1:raise ValueError('ambiguous geographic code')
        i,r=matches[0];nk={'municipality':'COMUNE','province':'PROVINCIA','region':'REGIONE'}[label]
        if r[nk]!=name:raise ValueError('geography name mismatch')
        results.append({'id':label,'code':code,'label':name,'sheet':sheet,'row':i,'values':{k:r[k] for k in keys}})
        nkey=h[0];nr=[(i,r) for i,r in records if r.get(nkey)=='Italia']
        if len(nr)!=1:raise ValueError('ambiguous national total')
        ni,n=nr[0];national.append({'sheet':sheet,'row':ni,'values':{k:n[k] for k in keys}})
    if any(n['values']!=national[0]['values'] for n in national):raise ValueError('national values differ by sheet')
    results.append({'id':'national','code':'IT','label':'Italia','sheet':national[0]['sheet'],'row':national[0]['row'],'values':national[0]['values']})
    return {'source':SOURCE,'rows':results,'nationalCrosscheck':national}

def projection(extract):
    if extract['source']!=SOURCE:raise ValueError('source metadata mismatch')
    rows=extract['rows'];spec=[('municipality','079160','Lamezia Terme'),('province','079','Catanzaro'),('region','18','Calabria'),('national','IT','Italia')]
    if [(r['id'],r['code'],r['label']) for r in rows]!=spec:raise ValueError('invalid context geography')
    checks=extract['nationalCrosscheck'];
    if len(checks)!=3 or len(set(n['sheet'] for n in checks))!=3 or any(n['values']!=rows[-1]['values'] for n in checks):raise ValueError('national crosscheck mismatch')
    result=[]
    for r in rows:
        v=r['values']
        if set(v)!=set(DIS+COUNT):raise ValueError('invalid columns')
        if any(not isinstance(v[k],(int,float)) or not math.isfinite(v[k]) or not 0<=v[k]<=100 for k in DIS):raise ValueError('invalid rate')
        if any(not isinstance(v[k],int) or v[k]<0 for k in COUNT) or not v['POP_FAM_DIS']<=v['POP_FAM']<=v['POP_TOT'] or v['FAM_DIS']>v['FAM']:raise ValueError('invalid coverage')
        result.append({'id':r['id'],'code':r['code'],'label':r['label'],'indicators':{k:round(v[k],2) for k in DIS},'populationInScope':v['POP_FAM_DIS'],'populationInFamilies':v['POP_FAM'],'familiesInScope':v['FAM_DIS'],'families':v['FAM']})
    return {'schemaVersion':1,'source':SOURCE,'geographies':result}

def dump(x):return json.dumps(x,ensure_ascii=False,indent=2)+'\n'
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--workbook',type=Path);p.add_argument('--check',action='store_true');a=p.parse_args()
    if a.check and (not RAW.exists() or hashlib.sha256(RAW.read_bytes()).hexdigest()!=EXTRACT_SHA):raise SystemExit('extract hash mismatch')
    v=json.loads(RAW.read_text()) if RAW.exists() else None
    if a.workbook:
        candidate=workbook_rows(a.workbook)
        if a.check:
            if v!=candidate:raise SystemExit('extract differs from original workbook')
        else:RAW.write_text(dump(candidate))
        v=candidate
    if v is None:raise SystemExit('no verified extract')
    data=dump(projection(v))
    if a.check:
        if OUT.read_text()!=data:raise SystemExit('projection differs from recorded extract')
    else:OUT.write_text(data)
