"""Reconcile Microsoft candidates against OSM, preserving separate provenance."""

import gzip
import json
import hashlib
import sys
import collections
from pathlib import Path
import shapely as s
from model import OUT, municipality, project, parts, points, pack

TILE = "d68e07558ac8229164c381ab5b2390977b2613b78565ed154674e4798f6699ac"


def reconcile(path):
    if hashlib.sha256(Path(path).read_bytes()).hexdigest() != TILE:
        raise ValueError("Nuova edizione da riesaminare")
    data = json.loads(gzip.decompress((OUT / "city.json.gz").read_bytes()))
    area = municipality()
    s.prepare(area)
    osm = [
        (i, s.Polygon(p, r), h)
        for k, i, p, _, _, h, r, _ in data["features"]
        if k == "b"
    ]
    idx = s.STRtree([g for i, g, h in osm])
    candidates = []
    matches = collections.defaultdict(list)
    counts = collections.Counter()
    with gzip.open(path) as src:
        for i, row in enumerate(src, 1):
            item = json.loads(row)
            conf = item["properties"].get("confidence") or 0
            h = item["properties"].get("height") or 0
            geom = s.from_geojson(json.dumps(item["geometry"]))
            x, y, a, b = geom.bounds
            if a < 16.21 or x > 16.37 or b < 38.84 or y > 39.03:
                continue
            geom = s.transform(geom, project, interleaved=False)
            if not geom.is_valid or not area.intersects(geom):
                continue
            counts["inside"] += 1
            if conf < 0.80 or geom.area < 25:
                counts["filtered"] += 1
                continue
            h = round(h, 1) if 1 < h < 120 else 0
            accepted = False
            near = idx.query(geom, predicate="dwithin", distance=1.5)
            if not len(near):
                for part in parts(geom.intersection(area), 2):
                    if part.area >= 25 and not part.interiors:
                        candidates.append([i, points(part.exterior), h, round(conf, 3)])
                        accepted = True
            elif len(near) == 1 and h:
                oid, other, known = osm[near[0]]
                if (
                    not known
                    and other.intersection(geom).area / other.union(geom).area >= 0.7
                ):
                    matches[oid].append([i, h])
            if not accepted:
                counts["excluded"] += 1
    heights = {i: v[0] for i, v in matches.items() if len(v) == 1}
    pack(
        OUT / "candidates.json.gz",
        dict(
            candidates=candidates,
            heights=heights,
            city=hashlib.sha256((OUT / "city.json.gz").read_bytes()).hexdigest(),
        ),
    )
    print(counts, len(candidates), len(heights), sum(r[2] > 0 for r in candidates))


if __name__ == "__main__":
    reconcile(sys.argv[1])
