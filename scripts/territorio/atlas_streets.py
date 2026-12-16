"""Generate coarse search viewports, never street geometries or point addresses."""
import argparse
import csv
import hashlib
import io
import json
import math
import tempfile
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "artifacts/lamezia-trasparente/src/data/atlas-streets.json"
REGISTER = "data/raw/geo/anncsu_lamezia_stradario_20260602.csv"
ADDRESSES = "data/raw/geo/anncsu_lamezia_indirizzario_20260602.csv"
FLAGS = "data/interim/qa/anncsu_coordinate_suspect_points_2025.csv"
HASHES = {
    REGISTER: "90761af2032c1d1139517bb8f7f6f07da793a5d009c9d8ec2b0745509889d6e5",
    ADDRESSES: "fb2941b1442c494402cb9e23653ee16ef0772d409353bfb3a57af4984522947e",
    FLAGS: "185b2e98cbe8b0135130bba92bb4c2d2cfdc1002ff2f71522194af364017a008",
}


def rows(path):
    text = (ROOT / path).read_text(encoding="utf-8")
    if hashlib.sha256(text.encode()).hexdigest() != HASHES[path]:
        raise ValueError(f"Unverified source edition: {path}")
    for row in csv.DictReader(io.StringIO(text), delimiter="," if path == FLAGS else ";"):
        if path != FLAGS and row["CODICE_ISTAT"] != "079160":
            raise ValueError("Wrong municipality")
        yield row


def distance(p, q):
    # Local approximation in metres around 39°N, only for the dispersion filter.
    return math.hypot((p[0] - q[0]) * 111000, (p[1] - q[1]) * 86500)


def viewport(all_points, eligible):
    """Keep a single dominant connected component per national street ID."""
    unseen = set(eligible)
    while len(unseen) >= 5:
        stack = [unseen.pop()]
        group = set(stack)
        while stack:
            here = stack.pop()
            nearby = {p for p in unseen if distance(here, p) <= 200}
            unseen -= nearby
            stack.extend(nearby)
            group.update(nearby)
        if len(group) < 5 or 4 * len(group) < 3 * len(all_points):
            continue
        lat, lon = zip(*group)
        lower = min(lat), min(lon)
        upper = max(lat), max(lon)
        if distance(lower, upper) > 3000:
            return None
        # Expand by one grid cell each way, even on an exact grid line.
        return [
            [(math.floor(x * 1000) - 1) / 1000 for x in lower],
            [(math.ceil(x * 1000) + 1) / 1000 for x in upper],
        ]
    return None


def build():
    register = {r["PROGRESSIVO_NAZIONALE"]: r for r in rows(REGISTER)}
    flagged = {r["access_id"] for r in rows(FLAGS)}
    seen, counts = set(), Counter()
    all_points, eligible = defaultdict(set), defaultdict(set)
    for row in rows(ADDRESSES):
        sid, access = row["PROGRESSIVO_NAZIONALE"], row["PROGRESSIVO_ACCESSO"]
        if access in seen or row["ODONIMO"] != register[sid]["ODONIMO"]:
            raise ValueError("Duplicate access or inconsistent street identity")
        seen.add(access)
        counts[sid] += 1
        point = tuple(float(row[k].replace(",", ".")) for k in ("COORD_Y_COMUNE", "COORD_X_COMUNE"))
        all_points[sid].add(point)
        if access not in flagged and 38.84 <= point[0] <= 39.03 and 16.20 <= point[1] <= 16.38:
            eligible[sid].add(point)

    if not flagged <= seen or any(counts[s] != int(r["TOTALE_ACCESSI"]) for s, r in register.items()):
        raise ValueError("Incomplete register or mismatched quality report")
    streets = []
    for sid, points in all_points.items():
        bounds = viewport(points, eligible[sid])
        if bounds:
            streets.append({"name": register[sid]["ODONIMO"], "bounds": bounds})
    if not streets or len(streets) != len({s["name"] for s in streets}):
        raise ValueError("Empty index or ambiguous street names")
    return {
        "id": "anncsu-079160-20260602-v1",
        "source": "ANNCSU · Agenzia delle Entrate / ISTAT",
        "url": "https://www.dati.gov.it/node/view-dataset/dataset?id=c069fc68-1d79-4eb4-a01f-c78da6bd053f",
        "license": "CC BY 4.0",
        "date": "2026-06-02",
        "total": len(register),
        "withAddresses": len(all_points),
        "excludedSuspects": len(flagged),
        "limitations": "Inquadrature indicative derivate da Lamezia Trasparente. Copertura parziale. Nessuna attribuzione alle sezioni.",
        "streets": sorted(streets, key=lambda s: s["name"]),
    }


def serialize(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    result = build()
    payload = serialize(result)
    if args.check:
        if OUTPUT.read_text(encoding="utf-8") != payload:
            raise SystemExit("Street index differs from validated inputs")
    else:
        with tempfile.TemporaryDirectory(dir=OUTPUT.parent) as stage:
            candidate = Path(stage) / OUTPUT.name
            candidate.write_text(payload, encoding="utf-8")
            candidate.replace(OUTPUT)
    print(f"{len(result['streets'])} / {result['total']} ANNCSU")
