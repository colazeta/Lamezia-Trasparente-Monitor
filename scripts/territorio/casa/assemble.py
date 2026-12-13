"""Materializza dati web e archivio analitico, senza dedurre i confini mancanti."""
from pathlib import Path
import argparse, csv, hashlib, json, statistics, math
from itertools import chain
from collections import defaultdict

ROOT = Path(__file__).resolve().parents[3]
OUTPUT = ROOT / 'artifacts/lamezia-trasparente/src/data/casa'
def read(path):
    return json.loads(path.read_text(encoding="utf-8"))

def dump(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(',',':'), allow_nan=False)+'\n',encoding='utf-8')

def rows(path):
    with path.open(encoding='utf-8',newline='') as f:
        yield from csv.DictReader(f)

def kind(r):
    return r['type']+'|'+r['condition']

def num(s):
    if not s:
        return None
    n=float(s)
    if not math.isfinite(n) or n<=0: raise ValueError(s)
    return int(n) if n.is_integer() else n

def make_market(src):
    raw,names,links,cities,bench={},{},{},{},{}
    obs=defaultdict(list)
    hist=src/'omi/history.csv'
    for r in chain(rows(hist) if hist.exists() else [],rows(src/'omi/quotes.csv')):
        p,z,c,k=r['period'],r['zone'],r['city'],kind(r)
        cities[c]=r['cadastre']
        a=[]
        for m in ['sale','rent']:
            lo,hi,b=num(r[m+'_min']),num(r[m+'_max']),r[m+'_area']
            if (lo,hi,b)!=(None,None,''):
                if not(lo and hi and lo<=hi and b in ('L','N')): raise ValueError(r)
                obs[(k,m+b,c,p)].append((lo+hi)/2)
            a.extend([lo,hi,b])
        if r['cadastre']!='M208': continue
        d=raw.setdefault(p,{}).setdefault(k,{})
        if z in d: raise ValueError(r)
        d[z]=a
        names.setdefault(p,{})[z]=r['description']
        links.setdefault(p,{})[z]=r['link']
    periods=sorted(raw)
    for (k,m,c,p),v in obs.items():
        bench.setdefault(k,{}).setdefault(m,{}).setdefault(c,{})[p]=[statistics.median(v),len(v)]
    for r in rows(src/'omi/benchmarks.csv'):
        k,m,c,p=kind(r),r['measure']+r['basis'],r['area'],r['period']
        bench.setdefault(k,{}).setdefault(m,{}).setdefault(c,{})[p]=[num(r['median']),int(r['municipalities'])]
    return dict(periods=periods,raw=raw,names=names,links=links,cities=cities,bench=bench)

def compact(g):
    # Delta encoding of coordinates at the same five-decimal web precision
    def line(ring):
        data=[]
        prev=[0,0]
        for point in ring:
            for i,v in enumerate(point):
                x=round(v*100000)
                d=x-prev[i]
                prev[i]=x
                n=d*2 if d>=0 else -d*2-1
                while n>=32:
                    data.append(chr(63+32+(n&31)))
                    n>>=5
                data.append(chr(n+63))
        return ''.join(data)
    polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    return [[line(r) for r in poly] for poly in polys]

def geography(src,market):
    folder=src/'geo/out'
    last=market['periods'][-1]
    index=read(folder/'index.json')
    index={p:str(k) for p,k in index.items() if p in market['periods'] and k}
    shapes,weights={},{}
    if last not in index: raise ValueError('Manca la geografia aggiornata')
    for r in rows(folder/'crosswalk.csv'):
        if r['period_to']!=last or float(r['share_to'])<0.0001: continue
        d=weights.setdefault(r['period_from'],{}).setdefault(r['zone_to'],[])
        d.append([r['zone_from'],float(r['share_to'])])
    for key,areas in weights.items():
        for z,parts in areas.items():
            if sum(w for _,w in parts)>1.00001: raise ValueError((key,z))
            parts.sort(key=lambda t:-t[1])
    weights[last]={}
    cache={}
    for key in sorted(set(index.values())):
        web=read(folder/'web'/(key+'.geojson'))
        parts={}
        for f in web['features']:
            z=f['properties']['zona']
            g=f['geometry']
            ident=hashlib.sha256(json.dumps(g,sort_keys=True).encode()).hexdigest()[:16]
            cache[ident]=compact(g)
            parts[z]=ident
        weights[key]={z:[[c,w] for c,w in pairs if c in parts] for z,pairs in weights[key].items()}
        shapes[key]=parts
    return dict(index=index,shapes=shapes,weights=weights,geometries=cache)

def build(src,dest):
    dest.mkdir(parents=True,exist_ok=True)
    market=make_market(src)
    geo=geography(src,market)
    for p,key in geo['index'].items():
        if set(market['names'][p])-set(geo['shapes'][key])-{'R1','E6'}: raise ValueError(p)
    for name,obj in [('market',market),('geo',geo)]:
        dump(dest/(name+'.json'),obj)
    for f in ['context','incroci','volumi','annunci']:
        dump(dest/(f+'.json'),read(src/f/(f+'.json')))
    night=read(src/'incroci/notte.json')
    if night['geography']!=market['periods'][-1] or read(src/'incroci/incroci.json')['geography']!=night['geography']:
        raise ValueError('Contesto su una geografia diversa')
    dump(dest/'notte.json',night)
    print(len(market['periods']),'semestri,',len(geo['index']),'con mappa,',len(geo['geometries']),'poligoni unici')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('stage',type=Path)
    parser.add_argument('--dest',type=Path,default=OUTPUT)
    args=parser.parse_args()
    build(args.stage,args.dest)
