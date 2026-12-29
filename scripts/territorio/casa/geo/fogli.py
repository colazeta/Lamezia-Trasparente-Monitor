"""Intersezioni territoriali fra cartografia catastale e perimetri OMI di Lamezia."""
import argparse
import collections
import datetime
import gzip
import hashlib
import json
import re
import urllib.request
from itertools import combinations
from pathlib import Path

import pyproj
import shapely as sh
from shapely.geometry import shape, mapping


CATALOG = "https://www.dati.gov.it/node/view-dataset/dataset?id=71aeb3d2-499d-4fa8-b4ef-91ff7e5d66e4"
URL = "https://cruscotto-italia.dati.gov.it/data/catasto_full/079160_map.geojson.gz"
SITE = json.loads((Path(__file__).resolve().parents[4] / "artifacts/lamezia-trasparente/src/config/production.json").read_text(encoding="utf-8"))["origin"]
TO_UTM = pyproj.Transformer.from_crs(4326, 32633, always_xy=True).transform
TO_WGS = pyproj.Transformer.from_crs(32633, 4326, always_xy=True).transform


def sha(b):
    return hashlib.sha256(b).hexdigest()


def read_source(cache):
    cache.mkdir(parents=True, exist_ok=True)
    path = cache / URL.split("/")[-1]
    if not path.exists():
        req = urllib.request.Request(URL, headers={"User-Agent": f"LameziaTrasparente/1.0 (+{SITE})"})
        with urllib.request.urlopen(req, timeout=90) as response:
            payload = response.read()
        if not payload.startswith(b"\x1f\x8b"):
            raise ValueError("Formato della cartografia AgID da verificare")
        parsed = json.loads(gzip.decompress(payload))
        if not parsed.get("features") or parsed.get("name") != "CadastralZoning":
            raise ValueError("Risposta AgID senza fogli")
        tmp = path.with_suffix(".tmp")
        tmp.write_bytes(payload)
        tmp.replace(path)
    blob = path.read_bytes()
    return json.loads(gzip.decompress(blob)), sha(blob)


def metric(g):
    return sh.transform(g, TO_UTM, interleaved=False)


def checked(feature):
    g = shape(feature["geometry"])
    if g.geom_type not in {"Polygon", "MultiPolygon"} or g.is_empty or not g.is_valid:
        raise ValueError("Geometria sorgente non valida")
    a, b, c, d = g.bounds
    if not (16 < a < c < 16.6 and 38.7 < b < d < 39.3):
        raise ValueError("Geometria fuori dal territorio atteso")
    return metric(g)


def independent(zones):
    # Le aree attribuite a due o più zone OMI non concorrono a nessuna quota.
    shared = {code: [] for code in zones}
    for (a, left), (b, right) in combinations(zones.items(), 2):
        if left.intersects(right):
            common = left.intersection(right)
            if common.area > 0:
                shared[a].append(common)
                shared[b].append(common)
    return {k: g.difference(sh.union_all(shared[k])) if shared[k] else g for k, g in zones.items()}


def label(props):
    ref = props["NATIONALCADASTRALZONINGREFERENCE"]
    match = re.fullmatch(r"M208([ABC])([0-9]{4})([0A-Z])([0A-Z])", ref)
    if not match or props["ADMINISTRATIVEUNIT"] != "M208" or props["INSPIREID_LOCALID"] != "IT.AGE.MAP." + ref:
        raise ValueError(f"Identificatore inatteso {ref}")
    section, digits, a, b = match.groups()
    suffix = (a if a != "0" else "_" if b != "0" else "") + (b if b != "0" else "")
    if props["LABEL"] != str(int(digits)) + suffix:
        raise ValueError(f"Etichetta incoerente {ref}")
    return section + "-" + props["LABEL"]


def simplify(g):
    for tolerance in (3, 2, 1):
        reduced = g.simplify(tolerance, preserve_topology=True)
        wgs = sh.transform(reduced, TO_WGS, interleaved=False)
        final = sh.orient_polygons(sh.set_precision(wgs, 1e-6))
        err = abs(metric(final).area / g.area - 1)
        if final.geom_type in {"Polygon", "MultiPolygon"} and final.is_valid and not final.is_empty and err <= 0.005:
            return mapping(final), err
    raise ValueError("Semplificazione catastale da verificare")


def portions(g, zones):
    shares = [(k, 100 * g.intersection(v).area / g.area) for k, v in zones.items() if v.intersects(g)]
    return [{"zone": k, "area": round(p, 2)} for k, p in sorted(shares, key=lambda x: (-x[1], x[0]))
            if round(p, 2) > 0]


def build(geometry, cache):
    cat, digest = read_source(cache)
    if cat["name"] != "CadastralZoning" or not cat["crs"]["properties"]["name"].endswith("CRS84"):
        raise ValueError("Controllare la fonte o le coordinate")
    payload = geometry.read_bytes()
    omi = json.loads(payload)
    zones, periods = {}, set()
    for f in omi["features"]:
        p = f["properties"]
        if p["codcom"] != "M208" or p["zona"] in zones or p["critica"]:
            raise ValueError("Comune inatteso, zona doppia o da verificare")
        g = checked(f)
        if abs(g.area - p["area_m2"]) > 1:
            raise ValueError("Usare la geometria OMI integrale")
        zones[p["zona"]] = g
        periods.add(p["semestre"])
    period, = periods
    parts = independent(zones)
    all_omi = sh.union_all(list(zones.values()))
    sheets, dates, source_geoms, errors = {}, [], {}, []
    for f in cat["features"]:
        p = f["properties"]
        key = label(p)
        if key in sheets:
            raise ValueError(f"Foglio duplicato {key}")
        dates.append(datetime.datetime.strptime(p["BEGINLIFESPANVERSION"], "%d/%m/%Y").date())
        g = source_geoms[key] = checked(f)
        web_shape, err = simplify(g)
        errors.append(err)
        zones_here = portions(g, parts)
        covered = 100 * g.intersection(all_omi).area / g.area
        if not zones_here or covered < 95 or sum(x["area"] for x in zones_here) > 100.05:
            raise ValueError(f"Raccordo da verificare per {key}")
        sheets[key] = dict(nationalId=p["NATIONALCADASTRALZONINGREFERENCE"], geometry=web_shape,
                           parts=zones_here, coveredPct=round(covered, 3))
    union = sh.union_all(list(source_geoms.values()))
    covered_pct = 100 * union.intersection(all_omi).area / all_omi.area
    if covered_pct < 95:
        raise ValueError("Copertura dei fogli da verificare")
    overlap_pairs = []
    for (a, g), (b, h) in combinations(source_geoms.items(), 2):
        if g.intersects(h):
            overlap = 100 * g.intersection(h).area / min(g.area, h.area)
            if overlap >= 2:
                overlap_pairs.append([a, b, round(overlap, 2)])
    audit = dict(period=period, count=len(sheets), sections=dict(collections.Counter(k[0] for k in sheets)),
                 minVersion=str(min(dates)), maxVersion=str(max(dates)),
                 unionKm2=round(union.area / 1e6, 6), omiKm2=round(all_omi.area / 1e6, 6),
                 omiCoveredPct=round(covered_pct, 4), omiUncoveredKm2=round(all_omi.difference(union).area / 1e6, 6),
                 outsideOmiKm2=round(union.difference(all_omi).area / 1e6, 6),
                 sheetOverlapExcessKm2=round((sum(g.area for g in source_geoms.values()) - union.area) / 1e6, 6),
                 overlapsAtLeast2Pct=overlap_pairs, minSheetCoveredPct=min(x["coveredPct"] for x in sheets.values()),
                 maxWebAreaErrorPct=round(100 * max(errors), 4),
                 multipleZones=sum(len(s["parts"]) > 1 for s in sheets.values()),
                 multipleZonesAtLeast5Pct=sum(sum(p["area"] >= 5 for p in s["parts"]) >= 2 for s in sheets.values()))
    sources = dict(catalog=CATALOG, sheets=URL, sheetsSha256=digest, geometrySha256=sha(payload),
                   geometry=omi["source"], license="https://creativecommons.org/licenses/by/4.0/",
                   attribution="Agenzia delle Entrate, cartografia catastale tramite AgID. Agenzia delle Entrate - OMI. Intersezioni e semplificazione di Lamezia Trasparente.")
    return dict(audit=audit, sources=sources, sheets=sheets)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    for name in ("geometry", "cache", "output"):
        cli.add_argument("--" + name, type=Path, required=True)
    args = cli.parse_args()
    obj = build(args.geometry, args.cache)
    args.output.parent.mkdir(exist_ok=True, parents=True)
    temp = args.output.with_suffix(".tmp")
    temp.write_text(json.dumps(obj, ensure_ascii=False, allow_nan=False, separators=(",", ":")) + "\n", encoding="utf8")
    temp.replace(args.output)
    print(obj["audit"])
