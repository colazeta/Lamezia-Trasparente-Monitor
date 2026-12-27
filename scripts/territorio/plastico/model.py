"""OSM inventory for the Atlas. Local metres, EPSG:32633 with y south."""
import collections
import gzip
import hashlib
import json
import re
import sys
from pathlib import Path

import shapely as s
from pyproj import Transformer

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / 'artifacts/lamezia-trasparente/public/plastico'
BOUNDARY = ROOT / 'data/processed/territorio/lamezia_confine_comunale.geojson'
XY = Transformer.from_crs(4326, 32633, always_xy=True).transform
X, Y = 614038.72, 4314616.43


def project(lon, lat):
    x, y = XY(lon, lat)
    return x - X, Y - y


def municipality():
    features = json.loads(BOUNDARY.read_text())['features']
    geom = s.transform(s.geometry.shape(features[0]['geometry']), project, interleaved=False)
    if len(features) != 1 or not geom.is_valid or not 158e6 < geom.area < 164e6:
        raise ValueError('Controllare il confine 079160')
    return geom


def classify(tags, dim):
    if dim == 0:
        if tags.get('natural') == 'tree':
            return 't'
        if tags.get('highway') == 'bus_stop' or tags.get('public_transport') == 'platform':
            return 'stop'
        if tags.get('historic') in ('monument', 'memorial', 'castle', 'ruins'):
            return 'monument'
        return {'bench': 'bench', 'fountain': 'f', 'drinking_water': 'water',
                'shelter': 'shelter', 'bicycle_parking': 'rack'}.get(tags.get('amenity'))
    if dim == 2:
        if tags.get('building','no') != 'no':
            return 'b'
        if tags.get('place') == 'square':
            return 's'
        if (tags.get('leisure') in ('park','garden') or
                tags.get('landuse') in ('grass','forest','recreation_ground','village_green','meadow') or
                tags.get('natural') in ('wood','grassland','scrub')):
            return 'g'
        if tags.get('amenity') == 'parking':
            return 'p'
        if tags.get('natural') == 'water':
            return 'lake'
        return None
    if 'highway' in tags and tags.get('area') != 'yes':
        return 'r'
    if tags.get('railway') == 'rail':
        return 'l'
    if 'waterway' in tags:
        return 'w'


def height(tags):
    for key, factor in [('height', 1), ('building:levels', -3.1)]:
        raw = tags.get(key, '').strip()
        if key == 'height':
            raw = raw.removesuffix('m').strip()
        if re.fullmatch(r'[0-9]+(?:[.,][0-9]+)?', raw):
            value = float(raw.replace(',', '.'))
            if 0 < value * abs(factor) < 300:
                return round(value * factor, 2)
    return 0


def parts(geom, dim):
    if geom.is_empty:
        return
    if hasattr(geom, 'geoms'):
        for child in geom.geoms:
            yield from parts(child, dim)
    elif s.get_dimensions(geom) == dim:
        yield geom


def points(line):
    return [[round(x, 2), round(y, 2)] for x, y in line.coords]


def pack(path, obj):
    raw = json.dumps(obj, ensure_ascii=False, allow_nan=False, separators=(',', ':')).encode()
    with path.open('wb') as stream, gzip.GzipFile(filename='', mode='wb', fileobj=stream, mtime=0) as out:
        out.write(raw)
    return hashlib.sha256(path.read_bytes()).hexdigest()


def inventory(path):
    area = municipality()
    s.prepare(area)
    records, geometries, codes = [], [], []
    ids = collections.defaultdict(set)
    repaired = set()
    with open(path) as src:
        stamp = next(src).strip()
        for row in src:
            oid, tags, wkb = json.loads(row)
            dim = {'01':0, '02':1, '06':2}.get(wkb[2:4])
            if dim is None:
                dim = int(s.get_dimensions(s.from_wkb(wkb)))
            k = classify(tags, dim)
            if not k:
                continue
            geom = s.transform(s.from_wkb(wkb), project, interleaved=False)
            if not geom.is_valid:
                geom = s.make_valid(geom)
                if area.intersects(geom):
                    repaired.add(oid)
            if not area.intersects(geom):
                continue
            clipped = geom if area.covers(geom) else geom.intersection(area)
            typ = tags.get('highway', tags.get('building', ''))
            extra = {key:v for key,v in tags.items() if key.startswith(('sidewalk','cycleway')) or key in ('historic','building:levels','height')}
            if oid == 'w1324351246':
                extra['role'] = 'edicola'
            for part in parts(clipped, dim):
                ring = points(part.exterior if dim == 2 else part)
                holes = [points(h) for h in part.interiors] if dim == 2 else []
                name = tags.get('name','') if k in ('s','r','g','monument','stop') else ''
                records.append([k,oid,ring,name,typ,height(tags) if k == 'b' else 0,holes,extra])
                geometries.append(part)
                codes.append(k)
                ids[k].add(oid)
    tree = s.STRtree(geometries)
    grid = []
    left, top, right, bottom = area.bounds
    for x in range(int(left//1000)*1000,int(right)+1,1000):
        for y in range(int(top//1000)*1000,int(bottom)+1,1000):
            cell = area.intersection(s.box(x,y,x+1000,y+1000))
            if cell.area:
                counts = collections.Counter(codes[i] for i in tree.query(cell,predicate='intersects'))
                grid.append([x,y,round(cell.area),counts['b'],counts['r'],counts['g']])
    if abs(sum(r[2] for r in grid)-area.area)>len(grid) or not {'w262540462','w1324351247','n9710023012'} <= set.union(*ids.values()):
        raise ValueError('Copertura o riferimenti incompleti')
    records.sort()
    report = dict(istat='079160',osm=stamp,area=round(area.area),ids={k:len(v) for k,v in sorted(ids.items())},
                  repaired=sorted(repaired),grid=grid,
                  heights={label:len({r[1] for r in records if r[0]=='b' and (r[5]>0)-(r[5]<0)==sign})
                           for label,sign in [('height',1),('levels',-1),('unknown',0)]})
    OUT.mkdir(exist_ok=True,parents=True)
    report['sha256'] = pack(OUT/'city.json.gz',dict(boundary=points(area.exterior),features=records))
    (OUT/'audit.json').write_text(json.dumps(report,indent=2)+'\n')
    print(report['ids'],report['heights'],len(grid))


if __name__ == '__main__':
    inventory(sys.argv[1])
