"""Drape eligible linework onto terrain triangles, never interpolate across gaps."""

import itertools
import json
from pathlib import Path

import geopandas as gpd
import numpy as np
import rasterio
import shapely

here = Path(__file__).parent
out = here.parent / "out"
lines = gpd.read_file(out / "routes.geojson").to_crs(32633)
eligible = lines[["bridge", "tunnel", "layer", "area"]].isna().all(axis=1)
with rasterio.open(out / "dtm.tif") as src:
    raster = src.read(1, masked=True)[::2, ::2].filled(np.nan)
    affine = src.transform
origin = json.loads((out / "index.json").read_text())["origin"]


def split(xy):
    # Split each input segment on every crossed integer x, y or x+y grid line.
    u, v = ~affine * (xy[:, 0], xy[:, 1])
    points = np.column_stack(((u - 0.5) / 2, (v - 0.5) / 2))
    t = [points[0]]
    for a, b in itertools.pairwise(points):
        stops = set()
        for lo, hi in zip((*a, a.sum()), (*b, b.sum())):
            for n in range(int(np.floor(min(lo, hi))) + 1, int(np.ceil(max(lo, hi)))):
                stops.add((n - lo) / (hi - lo))
        t.extend(a + (b - a) * s for s in sorted(stops))
        t.append(b)
    return np.array(t)


def segments(coords):
    points = split(coords)
    center = (points[1:] + points[:-1]) / 2
    i, j = np.floor(center).astype(int).T
    ok = (i >= 0) & (j >= 0) & (i + 1 < raster.shape[1]) & (j + 1 < raster.shape[0])
    i, j = i.clip(0, raster.shape[1] - 2), j.clip(0, raster.shape[0] - 2)
    left = center.sum(axis=1) <= 1 + i + j

    def vertex(p):
        a, b = p.T
        dx, dy = a - i, b - j
        z = np.where(
            left,
            (1 - dx - dy) * raster[j, i]
            + dx * raster[j, i + 1]
            + dy * raster[j + 1, i],
            (dx + dy - 1) * raster[j + 1, i + 1]
            + (1 - dx) * raster[j + 1, i]
            + (1 - dy) * raster[j, i + 1],
        )
        x, y = affine * (a * 2 + 0.5, b * 2 + 0.5)
        return np.column_stack((x - origin[0], y - origin[1], z))

    s = np.stack([vertex(points[:-1]), vertex(points[1:])], axis=1)
    valid = ok & np.isfinite(s).all(axis=(1, 2))
    return s[valid], int((~valid).sum())


report = {"input": len(lines), "eligible": int(eligible.sum()), "missing_segments": 0}
records = []
for row in lines[eligible].itertuples():
    parts = []
    for line in shapely.get_parts(row.geometry):
        s, m = segments(np.asarray(line.coords))
        report["missing_segments"] += m
        parts.extend(s.round(4).tolist())
    if parts:
        kind = next(
            k
            for k in ("highway", "railway", "waterway")
            if isinstance(getattr(row, k), str)
        )
        records.append([kind, row.osm_id, parts])
report.update(ways=len(records), segments=sum(len(r[2]) for r in records))
(here / "linee.json").write_text(
    json.dumps(records, separators=(",", ":"), allow_nan=False)
)
print(report)
