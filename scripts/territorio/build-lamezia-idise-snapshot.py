#!/usr/bin/env python3
"""Deterministic, offline validation and projection of the two published ADU rows."""
import argparse
import hashlib
import json
from pathlib import Path
import math
import re
import zipfile
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[2]
RAW=ROOT/'data/raw/territorio/istat/idise_2023'
WORKBOOK=RAW/'079160_Lamezia_Terme.xlsx'
TRACE=RAW/'Tracciato_record-dati-disagio_2023.xlsx'
GEOMETRY=ROOT/'data/processed/territorio/istat_sezioni_censimento_lamezia.geojson'
OUTPUT=ROOT/'artifacts/lamezia-trasparente/src/data/generated/lameziaIstatIdise2023.json'
PINS={WORKBOOK:'0d3baf2af9cd3465b3f9e426610a4058702bf390eef56a5a74955186ea9003a6',TRACE:'5dbf0e8b1b8b665163c01d4cb80519bb8aad6c9c9a9e7de85f923486b5604551',GEOMETRY:'07d63c4fdbb31df58c26b649fc82d4d7d4f5f4bf706554c788c5301be6de7042'}
NS={'s':'http://schemas.openxmlformats.org/spreadsheetml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships','p':'http://schemas.openxmlformats.org/package/2006/relationships'}
DIS=[f'DIS{i}' for i in range(1,10)]
MUNICIPALITY='079160'

def sha(file):return hashlib.sha256(file.read_bytes()).hexdigest()
def read_sheet(file, sheet):
    with zipfile.ZipFile(file) as z:
        wb=ET.fromstring(z.read('xl/workbook.xml')); rr=ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
        matches=[e for e in wb.findall('s:sheets/s:sheet',NS) if e.attrib['name']==sheet and e.attrib.get('state','visible')=='visible']
        if len(matches)!=1:raise ValueError('worksheet missing or hidden')
        rel_id=matches[0].attrib['{'+NS['r']+'}id'];rels=[e for e in rr.findall('p:Relationship',NS) if e.attrib['Id']==rel_id]
        if len(rels)!=1:raise ValueError('worksheet relationship invalid')
        target=rels[0].attrib['Target'].lstrip('/');target=target if target.startswith('xl/') else 'xl/'+target
        if not re.fullmatch(r'xl/worksheets/sheet[0-9]+\.xml',target):raise ValueError('invalid worksheet path')
        strings=[]
        if 'xl/sharedStrings.xml' in z.namelist():
            strings=[''.join(t.text or '' for t in s.findall('.//s:t',NS)) for s in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('s:si',NS)]
        rows=[]
        for row in ET.fromstring(z.read(target)).findall('s:sheetData/s:row',NS):
            cells={}
            for cell in row.findall('s:c',NS):
                if cell.find('s:f',NS) is not None:raise ValueError('formula not permitted')
                ref=cell.attrib['r'];col=re.match(r'^([A-Z]+)\d+$',ref).group(1);idx=0
                for c in col:idx=idx*26+ord(c)-64
                v=cell.findtext('s:v',None,NS);kind=cell.attrib.get('t')
                if kind=='s':v=strings[int(v)]
                elif kind=='inlineStr':v=''.join(t.text or '' for t in cell.findall('.//s:t',NS))
                elif v is not None:v=float(v) if '.' in v or 'E' in v.upper() else int(v)
                cells[idx]=v
            if cells:rows.append([cells.get(i) for i in range(1,max(cells)+1)])
        return rows

def as_records(rows):
    h=rows[0];
    if len(set(h))!=len(h) or not all(isinstance(x,str) for x in h):raise ValueError('ambiguous workbook headers')
    if any(len(r)!=len(h) for r in rows[1:]):raise ValueError('missing or surplus worksheet cells')
    return [dict(zip(h,r)) for r in rows[1:]]

def materialise(area_rows, member_rows, definitions, geometry):
    if len(area_rows)!=2 or len(member_rows)!=15:raise ValueError('unexpected ADU edition coverage')
    geo={}
    for f in geometry['features']:
        p=f['properties'];key=p['sezione_censimento_id']
        if key in geo:raise ValueError('duplicate geometry identifier')
        geo[key]=p
    if len(geo)!=317:raise ValueError('unexpected geometry edition coverage')
    descriptors={r[0]:r[1] for r in definitions if len(r)>=2 and r[0] in DIS}
    if set(descriptors)!=set(DIS):raise ValueError('missing indicator definition')
    areas={}
    for row in area_rows:
        if row['PRO_COM']!=MUNICIPALITY or row['COMUNE']!='Lamezia Terme' or not re.fullmatch(r'079160A23\d{3}',row['COD_ADU23']) or row['COD_ADU23'] in areas:raise ValueError('invalid municipality or area')
        if any(not isinstance(row[k],int) or row[k]<0 for k in ('SEZ_TOT','POP_TOT','POP_FAM','FAM')) or row['POP_FAM']>row['POP_TOT']:raise ValueError('invalid population')
        if not (isinstance(row['IDISE'],(float,int)) and math.isfinite(row['IDISE']) and row['IDISE']>0):raise ValueError('invalid index')
        if any(not isinstance(row[k],(float,int)) or not math.isfinite(row[k]) or not 0<=row[k]<=100 for k in DIS):raise ValueError('invalid indicator')
        areas[row['COD_ADU23']]={'id':row['COD_ADU23'],'index':round(row['IDISE'],2),'sectionsCount':row['SEZ_TOT'],'residents':row['POP_TOT'],'residentsInFamilies':row['POP_FAM'],'families':row['FAM'],'indicators':{k:round(row[k],2) for k in DIS},'sections':[]}
    seen=set()
    for row in member_rows:
        key=str(row['SEZIONE']).zfill(13);aid=row['COD_ADU23']
        if row['PRO_COM']!=MUNICIPALITY or row['COMUNE']!='Lamezia Terme' or not re.fullmatch(r'079160\d{7}',key) or key in seen or key not in geo or aid not in areas:raise ValueError('invalid or ambiguous section mapping')
        p=geo[key]
        if not p['matched_istat_2023_variables']:raise ValueError('missing 2023 census row')
        seen.add(key);areas[aid]['sections'].append(key)
    for a in areas.values():
        a['sections'].sort();ids=a['sections'];rows=[geo[key]['indicators_istat_2023'] for key in ids]
        if len(ids)!=a['sectionsCount'] or sum(p['popolazione_totale'] for p in rows)!=a['residents'] or sum(p['famiglie_totale'] for p in rows)!=a['families']:raise ValueError('coverage or population mismatch with retained census data')
    result=sorted(areas.values(),key=lambda x:x['id'])
    return {'schemaVersion':1,'geography':{'code':MUNICIPALITY,'label':'Lamezia Terme'},'source':{'name':'ISTAT','dataset':'IDISE','referenceDate':'2023-12-31','geometryYear':2021,'base':100,'regionalEditionDate':'2026-10-28','pageUpdatedDate':'2026-12-09','retrievedAt':'2027-01-01T21:02:50.801328Z','url':'https://www.istat.it/comunicato-stampa/dati-disagio-socio-economico-livello-sub-comunale-idise/','regionalZipUrl':'https://www.istat.it/wp-content/uploads/2026/10/R18_Calabria_IDISE_2023.zip','regionalZipSha256':'4f7d1ed9dab5d548366c3d5ebda887f299874ad37c01b997e1bc759f667da403','workbookSha256':PINS[WORKBOOK],'recordLayoutSha256':PINS[TRACE],'geometrySha256':PINS[GEOMETRY],'license':'CC BY 4.0','licenseUrl':'https://creativecommons.org/licenses/by/4.0/'},'coverage':{'officialAreas':len(result),'mappedSections':len(seen),'atlasSections':len(geo),'residents':sum(a['residents'] for a in result),'residentsInFamilies':sum(a['residentsInFamilies'] for a in result),'families':sum(a['families'] for a in result),'ascAvailable':False},'definitions':descriptors,'areas':result}

def build():
    for file,digest in PINS.items():
        if sha(file)!=digest:raise ValueError('source pin mismatch: '+file.name)
    return materialise(as_records(read_sheet(WORKBOOK,'ADU_2023')),as_records(read_sheet(WORKBOOK,'ADU_SEZ')),read_sheet(TRACE,'Dati ADU23'),json.loads(GEOMETRY.read_text()))

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');args=p.parse_args();value=json.dumps(build(),ensure_ascii=False,indent=2)+'\n'
    if args.check:
        if OUTPUT.read_text()!=value:raise SystemExit('IDISE projection differs from originals')
    else:OUTPUT.write_text(value)
