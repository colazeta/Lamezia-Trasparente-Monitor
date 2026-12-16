"""Associate each verification point with exactly one OMI 2026 S1 zone."""
import argparse
import csv
import hashlib
import json
from collections import Counter
from pathlib import Path
from tempfile import NamedTemporaryFile

from pyproj import Transformer
from shapely.geometry import Point, shape
from shapely import transform

POINTS = Path("artifacts/lamezia-trasparente/public/notte/Punti_di_verifica.csv")


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def build(geometry, points):
    features = json.loads(geometry.read_text(encoding="utf-8"))["features"]
    project = Transformer.from_crs(4326, 32633, always_xy=True).transform
    period = str(features[0]["properties"]["semestre"])
    polygons = {}
    for feature in features:
        p = feature["properties"]
        if p.get("codcom") != "M208" or str(p.get("semestre")) != period:
            raise ValueError("Occorrono le zone integrali M208 dello stesso semestre")
        code = p["zona"]
        polygon = transform(shape(feature["geometry"]), project, interleaved=False)
        if code in polygons or polygon.is_empty or not polygon.is_valid:
            raise ValueError(f"Poligono non valido o duplicato {code}")
        polygons[code] = polygon
    if len(polygons) != 29:
        raise ValueError("Verificare il numero di zone OMI")

    names, seen, near, counts = {}, set(), [], Counter()
    with points.open(encoding="utf-8-sig", newline="") as src:
        for record in csv.DictReader(src):
            rank, detail = int(record["posizione"]), int(record["dettaglio"])
            name = record["strada"].strip()
            if (rank, detail) in seen or not name or names.setdefault(rank, name) != name:
                raise ValueError(f"Punto duplicato o strada incoerente {rank}/{detail}")
            seen.add((rank, detail))
            point = Point(*project(float(record["lon"]), float(record["lat"])))
            hits = [key for key, polygon in polygons.items() if polygon.covers(point)]
            if len(hits) != 1 or not polygons[hits[0]].contains(point):
                raise ValueError(f"Verificare il punto {rank}/{detail} su bordo, esterno o ambiguo")
            code = hits[0]
            counts[code, rank] += 1
            if point.distance(polygons[code].boundary) < 10:
                near.append({"id": rank, "point": detail, "zone": code})
    if seen != {(rank, detail) for rank in range(1, 31) for detail in (1, 2)}:
        raise ValueError("Verificare aggiornamento dell’Atlante notturno")
    zones = {code: [] for code in sorted(polygons)}
    for (code, rank), n in sorted(counts.items()):
        zones[code].append({"id": rank, "name": names[rank], "n": n})
    return {
        "zones": zones,
        "geography": period,
        "source": "/notte/Punti_di_verifica.csv",
        "hash": {"points": sha(points), "geometry": sha(geometry)},
        "audit": {
            "points": len(seen), "priorities": len(names), "coveredZones": len(set(k for k, _ in counts)),
            "sharedPriorities": sorted({rank for (_, rank), n in counts.items() if n == 1}),
            "within10m": near,
        },
        "note": "Punti proposti per sopralluoghi nell’Atlante notturno. Non rappresentano misure di illuminamento.",
    }


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--geometry", type=Path, required=True)
    p.add_argument("--points", type=Path, default=POINTS)
    p.add_argument("--output", type=Path, required=True)
    args = p.parse_args()
    result = build(args.geometry, args.points)
    with NamedTemporaryFile("w", dir=args.output.parent, delete=False, encoding="utf-8") as out:
        out.write(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    Path(out.name).replace(args.output)
    print(result["audit"])
