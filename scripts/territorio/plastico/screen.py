"""Reproduce the fixed #2606 batch using the 26 Dec baseline and two ESA tiles."""

import csv
import gzip
import hashlib
import json
import sys
from pathlib import Path

import rasterio
import shapely as s
from pyproj import Transformer
from rasterio.windows import Window

from model import X, Y, OUT

SHA = {
    36: "fb9838d3687891252dd941ac14af7118a1f09eb5b5e64dabf8a379fc8c78a803",
    39: "5f5adf574916d94891b32a0237dca0493d354ba898840c87daf915499b14a16d",
}
FIRST = "L08 J10 K07 F05 J11 H11 B07 I10 H06 G06".split()


def run(directory, *paths):
    import cadastre

    masks = cadastre.load(directory)
    for lat, path in zip(SHA, paths, strict=True):
        if hashlib.sha256(Path(path).read_bytes()).hexdigest() != SHA[lat]:
            raise ValueError("WorldCover digest")
    tiles = [rasterio.open(p) for p in paths]
    ll = Transformer.from_crs(32633, 4326, always_xy=True).transform
    candidates = json.loads(gzip.decompress((OUT / "candidates.json.gz").read_bytes()))
    if (
        candidates["city"]
        != "2edc279ddbc93d224e76b0ea2c4cf708c42dd5aab605daf82a8e4e214ceb5357"
    ):
        raise ValueError("Use #2609 baseline")
    features = json.loads(gzip.decompress((OUT / "city.json.gz").read_bytes()))[
        "features"
    ]
    roads = s.STRtree([s.LineString(f[2]) for f in features if f[0] == "r"])
    shapes = [s.Polygon(c[1]) for c in candidates["candidates"]]
    tree = s.STRtree(shapes)
    rows = []
    for i, ((rid, ring, h, conf), poly) in enumerate(
        zip(candidates["candidates"], shapes)
    ):
        p = poly.representative_point()
        code = chr(74 + int(p.x // 1000)) + str(7 + int(p.y // 1000)).zfill(2)
        if code not in FIRST:
            continue
        lon, lat = ll(X + p.x, Y - p.y)
        ds = tiles[int(lat >= 39)]
        y, x = ds.index(lon, lat)
        a = ds.read(1, window=Window(x - 1, y - 1, 3, 3))
        if a.shape != (3, 3) or not a.all():
            raise ValueError("WorldCover nodata")
        overlap = any(
            i != j and poly.intersection(shapes[j]).area > 1 for j in tree.query(poly)
        )
        crossed = any(
            poly.intersection(roads.geometries[j]).length > 1 for j in roads.query(poly)
        )
        rows.append(
            [
                code,
                rid,
                round(lat, 6),
                round(lon, 6),
                round(poly.area, 1),
                conf,
                int(a[1, 1]),
                int((a == 50).sum()),
                int(overlap),
                int(crossed),
                *cadastre.overlap(masks[code], code, poly),
            ]
        )
    if len(rows) != 1280 or len({r[1] for r in rows}) != 1280:
        raise ValueError("Batch drift")
    with (OUT / "lotto-01.csv").open("w") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(
            "cella,riga_ms,lat,lon,m2,score_ms,classe_esa,pixel_50_su_9,sovrapposizione,asse_osm,pixel_catasto,pixel_interni".split(
                ","
            )
        )
        writer.writerows(sorted(rows))


if __name__ == "__main__":
    run(*sys.argv[1:])
