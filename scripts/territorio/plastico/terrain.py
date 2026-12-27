"""TINITALY 1.1, e43010_s10, CC BY 4.0. Local regular grid sampled at 100 m."""
import hashlib
import sys
import json
from pathlib import Path

import numpy as np
import rasterio
import shapely as s
from pyproj import Transformer
from model import X, Y, OUT, municipality, pack

DIGEST = '90826e7e184657a955e57b5efe2470569fb8023c62d5260a7ed5653611d4320e'


def terrain(path):
    if hashlib.sha256(Path(path).read_bytes()).hexdigest() != DIGEST:
        raise ValueError('Tessera TINITALY inattesa')
    area = municipality()
    a,b,c,d = area.bounds
    xs = np.arange(np.floor(a/100)*100,c+101,100)
    ys = np.arange(np.floor(b/100)*100,d+101,100)
    x,y = np.meshgrid(xs,ys)
    inside = s.contains_xy(area,x,y)
    east,north = Transformer.from_crs(32633,32632,always_xy=True).transform(X+x,Y-y)
    with rasterio.open(path) as src:
        if src.crs.to_epsg()!=32632 or src.res != (10,10):
            raise ValueError('Risoluzione non prevista')
        rows,cols = rasterio.transform.rowcol(src.transform,east.ravel(),north.ravel())
        z = src.read(1,masked=True)[rows,cols].reshape(x.shape)
        valid = inside & ~np.ma.getmaskarray(z) & np.isfinite(z.data)
        values = np.where(valid,np.rint(z.data),-9999).astype(int)
    print(inside.sum(),valid.sum(),values[valid].min(),values.max())
    if valid.sum()<inside.sum()*.98:
        raise ValueError('DEM incompleto')
    pack(OUT/'terrain.json.gz',dict(x=int(xs[0]),y=int(ys[0]),step=100,z=values.tolist(),nodata=-9999))


if __name__ == '__main__':
    terrain(sys.argv[1])
