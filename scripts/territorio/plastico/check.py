"""Offline publication gate for #2606, including comparison with the last release."""
import gzip
import json
import hashlib
import sys
from pathlib import Path
from collections import defaultdict

import shapely as s
from progress import verify
from model import OUT, municipality, height, classify


def check(old=None):
    report=json.loads((OUT/'audit.json').read_text())
    source=(OUT/'city.json.gz').read_bytes()
    if hashlib.sha256(source).hexdigest()!=report['sha256']:
        raise ValueError('Digest del plastico non valido')
    data=json.loads(gzip.decompress(source))
    area=municipality()
    if abs(area.area-report['area'])>1 or not s.Polygon(data['boundary']).equals_exact(area,.01):
        raise ValueError('Perimetro non allineato')
    margin=area.buffer(.02)
    s.prepare(margin)
    ids=defaultdict(set)
    for k,oid,p,n,t,h,holes,extra in data['features']:
        geom=s.Point(p[0]) if len(p)==1 else s.Polygon(p,holes) if k in ('b','s','g','p','lake') else s.LineString(p)
        if not geom.is_valid or geom.is_empty or not margin.covers(geom):
            raise ValueError('Geometria da riesaminare '+oid)
        if k=='b' and h!=height(extra):
            raise ValueError('Altezza incoerente '+oid)
        ids[k].add(oid)
    if {k:len(v) for k,v in ids.items()}!=report['ids'] or len(ids['b'])<4500 or len(ids['r'])<3000:
        raise ValueError('Copertura da riesaminare')
    if len(report['grid'])!=len({tuple(r[:2]) for r in report['grid']}) or abs(sum(r[2] for r in report['grid'])-area.area)>150:
        raise ValueError('Griglia comunale incompleta')
    ms = json.loads(gzip.decompress((OUT/'candidates.json.gz').read_bytes()))
    if ms['city'] != report['sha256'] or not ms['candidates']:
        raise ValueError('Confronto da riallineare')
    if not set(ms['heights']).issubset(ids['b']):
        raise ValueError('Stima di quota orfana')
    for index,ring,h,confidence in ms['candidates']:
        polygon = s.Polygon(ring)
        if confidence < .8 or not polygon.is_valid or not margin.covers(polygon):
            raise ValueError('Sagoma da verificare '+str(index))
    verify(report,ms,json.loads(Path(old).read_text()) if old else None)
    if old:
        prev=json.loads(Path(old).read_text())
        if report['osm']<prev['osm'] or any(len(ids[k])<.98*v for k,v in prev['ids'].items() if v>=30):
            raise ValueError('Regressione delle fonti')
        if set(report['repaired'])-set(prev['repaired']):
            raise ValueError('Nuove geometrie riparate da verificare')
        current={tuple(r[:2]):r[3:] for r in report['grid']}
        for row in prev['grid']:
            if any(b < a*.8 and a>=10 for a,b in zip(row[3:],current[tuple(row[:2])])):
                raise ValueError('Regressione locale '+str(row[:2]))
    if (height({'height':'12 m','building:levels':'6'})!=12 or height({'building:levels':'4'})!=-12.4
        or height({'height':'n.d.'})!=0 or classify({'building':'no'},2) is not None):
        raise ValueError('Contratto semantico')
    print(report['osm'],report['ids'])


if __name__=='__main__':
    check(*sys.argv[1:])
