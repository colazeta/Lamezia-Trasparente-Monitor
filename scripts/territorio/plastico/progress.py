"""Generate municipal indicators without reclassifying estimated geometry."""

import csv
import gzip
import json
import hashlib
import sys
from collections import Counter
from pathlib import Path
import shapely as s
from pyproj import Transformer
from model import X, Y, OUT, municipality, points

FIRST = "L08 J10 K07 F05 J11 H11 B07 I10 H06 G06".split()
BATCH = "3411cd83a267dcb1008437702bed94ac2297fc89b3b0ca105df68886c7257db6"


def code(x, y):
    return chr(74 + int(x // 1000)) + str(7 + int(y // 1000)).zfill(2)


def score(n, d):
    if not 0 <= n <= d or d <= 0:
        raise ValueError("Pixel non validi")
    return "high" if 10 * n >= 7 * d else "partial" if 5 * n >= d else "low"


def compute(report, ms):
    path = OUT / "lotto-01.csv"
    if hashlib.sha256(path.read_bytes()).hexdigest() != BATCH:
        raise ValueError("Lotto storico alterato")
    groups = {k: Counter() for k in FIRST}
    ids = set()
    with path.open() as f:
        for r in csv.DictReader(f):
            rid = int(r["riga_ms"])
            if rid in ids:
                raise ValueError("ID ripetuto")
            ids.add(rid)
            g = groups[r["cella"]]
            g["total"] += 1
            g[score(int(r["pixel_catasto"]), int(r["pixel_interni"]))] += 1
            g["flags"] += int(r["asse_osm"] == "1" or r["sovrapposizione"] == "1")
    if len(ids) != 1280:
        raise ValueError("Lotto incompleto")
    counts = Counter()
    active = set()
    for rid, ring, _, _ in ms["candidates"]:
        p = s.Polygon(ring).representative_point()
        counts[code(p.x, p.y)] += 1
        if rid in ids:
            active.add(rid)
    ll = Transformer.from_crs(32633, 4326, always_xy=True).transform
    cells = {}
    area = municipality()
    for x, y, a, b, r, v in report["grid"]:
        key = code(x, y)
        geom = area.intersection(s.box(x, y, x + 1000, y + 1000))
        if geom.is_empty or abs(geom.area - a) > 1 or key in cells:
            raise ValueError(key)
        pt = geom.representative_point()
        lon, lat = ll(X + pt.x, Y - pt.y)
        cells[key] = [
            round(pt.x),
            round(pt.y),
            counts[key],
            round(lat, 5),
            round(lon, 5),
        ]
    if len(cells) != 202 or not counts.keys() <= cells.keys():
        raise ValueError("Celle incoerenti")
    stats = dict(
        osm=report["osm"],
        digest=report["sha256"],
        buildings=report["ids"]["b"],
        candidates=len(ms["candidates"]),
        active=len(active),
        height=report["heights"]["height"],
        levels=report["heights"]["levels"],
        estimates=len(ms["heights"]),
        emptyWithCandidates=sum(
            not b and counts[code(x, y)] > 0 for x, y, _, b, r, v in report["grid"]
        ),
        emptyCandidates=sum(
            counts[code(x, y)] for x, y, _, b, r, v in report["grid"] if not b
        ),
    )
    return dict(cells=cells, batch=groups, stats=stats, outline=points(area.exterior))


def verify(report, ms, previous=None):
    info = report["progress"]
    if info != compute(report, ms):
        raise ValueError("Indicatori 3D non allineati")
    hist = report["history"]
    if (
        not hist
        or hist[-1] != info["stats"]
        or any(a["osm"] >= b["osm"] for a, b in zip(hist, hist[1:]))
    ):
        raise ValueError("Cronologia non valida")
    if previous:
        old = previous.get("history", [])
        if hist != old and hist != old + [info["stats"]]:
            raise ValueError("Storico modificato")


def write(old):
    path = OUT / "audit.json"
    previous = json.loads(Path(old).read_text())
    report = json.loads(path.read_text())
    ms = json.loads(gzip.decompress((OUT / "candidates.json.gz").read_bytes()))
    report["progress"] = compute(report, ms)
    hist = previous.get("history", []).copy()
    if not hist or hist[-1] != report["progress"]["stats"]:
        hist.append(report["progress"]["stats"])
    report["history"] = hist
    verify(report, ms, previous)
    path.write_text(json.dumps(report, indent=2, sort_keys=False) + "\n")


if __name__ == "__main__":
    write(sys.argv[1])
