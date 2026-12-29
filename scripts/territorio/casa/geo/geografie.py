"""Perimetri OMI di Lamezia Terme. Python 3.10+, shapely>=2.1, pyproj>=3.6."""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import time
from concurrent.futures import ThreadPoolExecutor
from itertools import combinations
from pathlib import Path
from urllib.request import Request, urlopen

import pyproj
import shapely as sh
from shapely.geometry import mapping, shape

BASE = "https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/zoneomi.php?richiesta="
CREDIT = "Agenzia delle Entrate - OMI"
LICENCE = "https://creativecommons.org/licenses/by/4.0/"
SITE = json.loads((Path(__file__).resolve().parents[4] / "artifacts/lamezia-trasparente/src/config/production.json").read_text(encoding="utf-8"))["origin"]
TO_METRES = pyproj.Transformer.from_crs(4326, 32633, always_xy=True).transform
TO_WGS = pyproj.Transformer.from_crs(32633, 4326, always_xy=True).transform


def encoded(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode()


def digest(payload):
    return hashlib.sha256(payload).hexdigest()


def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_bytes(data)
    tmp.replace(path)


def url(s):
    return f"{BASE}6&codcom=M208&semestre={s}"


def download(address):
    request = Request(address, headers={"User-Agent": f"LameziaTrasparente/1.0 (+{SITE})"})
    with urlopen(request, timeout=90) as f:
        return f.read()


def source(data, s):
    if not re.fullmatch(r"20\d\d[12]", s):
        raise ValueError(f"Semestre inatteso {s}")
    obj = json.loads(data)
    if obj["cod"] != 0 or obj["dat"]["type"] != "FeatureCollection":
        raise ValueError(f"Risposta GeoPOI non valida {s}")
    geoms = {}
    for feature in obj["dat"]["features"]:
        props = feature["properties"]
        k = props["zona"]
        desc = f"LAMEZIA TERME Zona: {k} Semestre: {s[:4]}/{s[-1]}"
        if (props["codCom"] != ("0011" if s <= "20132" else "M208") or props["descZona"].strip() != desc
                or k in geoms or not re.fullmatch(r"[BCDERT][0-9]+", k)):
            raise ValueError(f"Comune, periodo o codice inatteso/duplicato {s} {k}")
        geom = shape(feature["geometry"])
        if geom.geom_type not in {"Polygon", "MultiPolygon"} or geom.is_empty:
            raise ValueError(f"Geometria non poligonale {s} {k}")
        geoms[k] = geom
    if not geoms:
        raise ValueError(f"Nessun perimetro nel semestre {s}")
    return geoms


def identity(geoms):
    # Gli id grafici delle risposte GeoPOI cambiano anche a parità di coordinate.
    return digest(encoded({k: g.normalize().wkb_hex for k, g in sorted(geoms.items())}))


def acquire(cache, periods, refresh, offline):
    for s in periods:
        path = cache / f"{s}.json"
        cached = path.is_file() and path.stat().st_size
        if offline or cached and s not in refresh:
            if not cached and s != "20141":
                raise ValueError(f"Semestre mancante nella cache {s}")
            continue
        data = download(url(s))
        time.sleep(1.5)
        if not data and s == "20141" and not cached:
            continue
        new_hash = identity(source(data, s))
        if cached:
            old = path.read_bytes()
            old_hash = identity(source(old, s))
            if old_hash == new_hash:
                continue
            write(cache / "revisioni" / f"{s}-{old_hash}.json", old)
        write(path, data)


def polygonal(g):
    if g.geom_type == "Polygon":
        yield g
    elif hasattr(g, "geoms"):
        for member in g.geoms:
            yield from polygonal(member)


def clean(g):
    valid = g if g.is_valid else sh.make_valid(g)
    parts = list(polygonal(valid))
    if not parts:
        raise ValueError("Riparazione senza componenti poligonali")
    result = parts[0] if len(parts) == 1 else sh.union_all(parts)
    a, b, c, d = result.bounds
    if not result.is_valid or not (16 < a < c < 16.6 and 38.7 < b < d < 39.3):
        raise ValueError("Geometria non valida o fuori area")
    return sh.orient_polygons(result)


def metric(g):
    return sh.transform(g, TO_METRES, interleaved=False)


def small(g):
    # La geometria di consultazione non entra mai nei calcoli.
    for tolerance in (14, 8, 4, 0):
        projected = g.simplify(tolerance) if tolerance else g
        wgs = sh.transform(projected, TO_WGS, interleaved=False)
        result = sh.set_precision(wgs, 1e-5 if tolerance else 1e-6)
        ratio = metric(result).area / g.area
        if result.is_valid and not result.is_empty and abs(1 - ratio) <= 0.02:
            return sh.orient_polygons(result), abs(1 - ratio)
    raise ValueError("Errore di semplificazione eccessivo")


def unambiguous(geoms):
    # Esclude le intersezioni fra zone diverse da entrambe le zone.
    overlaps = {k: [] for k in geoms}
    for (a, left), (b, right) in combinations(geoms.items(), 2):
        if left.intersects(right):
            overlap = left.intersection(right)
            if overlap.area > 0:
                overlaps[a].append(overlap)
                overlaps[b].append(overlap)
    return {k: g.difference(sh.union_all(overlaps[k])) if overlaps[k] else g for k, g in geoms.items()}


def build_period(s, cache, out):
    payload = (cache / f"{s}.json").read_bytes()
    original = source(payload, s)
    polygons = {k: clean(g) for k, g in original.items()}
    projected = {k: metric(g) for k, g in polygons.items()}
    unique = unambiguous(projected)
    whole = sh.union_all(list(projected.values()))
    if not 150e6 < whole.area < 170e6 and s != "20182":
        raise ValueError(f"Copertura anomala da verificare {s}")
    areas = {k: g.area for k, g in projected.items()}
    blocked = {k for k, a in areas.items() if a < 1000 or (s == "20182" and k == "R1" and a < 10e6)}
    if any((k != "E6" or not "20142" <= s <= "20161") and (s, k) != ("20182", "R1") for k in blocked):
        raise ValueError(f"Area anomala da verificare {s} {blocked}")
    if any(g.area < areas[k] / 2 and k not in blocked and (s, k) != ("20242", "E8") for k, g in unique.items()):
        raise ValueError(f"Perimetri sovrapposti da verificare {s}")
    full, web, errors = [], [], []
    for k in sorted(areas, key=lambda x: (-areas[x], x)):
        props = {"codcom": "M208", "codcom_src": "0011" if s <= "20132" else "M208", "zona": k, "semestre": s, "critica": k in blocked,
                 "area_m2": round(areas[k], 2), "ambigua_m2": round(max(0, areas[k] - unique[k].area), 2),
                 "riparata": not original[k].is_valid}
        full.append({"type": "Feature", "properties": props, "geometry": mapping(polygons[k])})
        if k not in blocked:
            reduced, err = small(projected[k])
            errors.append(err)
            web.append({"type": "Feature", "properties": props, "geometry": mapping(reduced)})
    head = {"type": "FeatureCollection", "attribution": CREDIT, "source": url(s), "license": LICENCE}
    full_data = encoded(dict(head, features=full, elaborazione="Validazione e riparazione degli anelli"))
    web_data = encoded(dict(head, features=web, elaborazione="Perimetri semplificati per la sola visualizzazione"))
    write(out / f"{s}.geojson", full_data)
    write(out / "web" / f"{s}.geojson", web_data)
    meta = {"period": s, "source": url(s), "source_sha256": digest(payload),
            "geometry_sha256": identity(original), "full_sha256": digest(full_data), "web_sha256": digest(web_data),
            "n": len(areas), "repaired": sorted(k for k, v in original.items() if not v.is_valid),
            "blocked": sorted(blocked), "union_km2": round(whole.area / 1e6, 6),
            "overlap_excess_km2": round((sum(areas.values()) - whole.area) / 1e6, 6),
            "max_web_area_error": round(max(errors), 6)}
    return meta, areas, {k: g for k, g in unique.items() if k not in blocked and g.area > 0.1}


def matches(pair, data):
    start, end = pair
    _, source_area, left = data[start]
    _, target_area, right = data[end]
    rows = []
    for a, g in sorted(left.items()):
        for b, h in sorted(right.items()):
            if not g.intersects(h):
                continue
            area = g.intersection(h).area
            if area < 1:
                continue
            rows.append([start, a, end, b, round(area, 2), round(area / source_area[a], 9),
                         round(area / target_area[b], 9), round(area / (source_area[a] + target_area[b] - area), 9)])
    return rows


def run(cache, out, periods, workers=1):
    available = [p for p in periods if (cache / f"{p}.json").exists() and (cache / f"{p}.json").stat().st_size]
    if not available or available[-1] != periods[-1]:
        raise ValueError("Ultimo semestre non disponibile")
    with ThreadPoolExecutor(max_workers=workers) as pool:
        data = dict(zip(available, pool.map(lambda s: build_period(s, cache, out), available)))
        pairs = sorted(set(zip(available, available[1:])) | {(s, available[-1]) for s in available[:-1]})
        links = list(pool.map(lambda p: matches(p, data), pairs))
    import io
    buf = io.StringIO()
    writer = csv.writer(buf, lineterminator="\n")
    writer.writerow("period_from zone_from period_to zone_to area_m2 share_from share_to iou".split())
    writer.writerows(row for group in links for row in group)
    write(out / "crosswalk.csv", buf.getvalue().encode())
    write(out / "audit.json", encoded({"attribution": CREDIT, "license": LICENCE,
          "missing": sorted(set(periods) - set(available)), "periods": [data[s][0] for s in available]}))
    write(out / "index.json", encoded({s: s for s in available}))
    print(f"{len(available)} semestri, {sum(x[0]['n'] for x in data.values())} perimetri, {sum(map(len, links))} raccordi geografici")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--cache", type=Path, default=Path("raw"))
    cli.add_argument("--out", type=Path, default=Path("out"))
    cli.add_argument("--end", help="Ultimo semestre AAAAS. Se omesso interroga il catalogo GeoPOI.")
    cli.add_argument("--refresh", type=int, default=0, help="Ricontrolla gli ultimi N semestri in cache")
    cli.add_argument("--offline", action="store_true")
    cli.add_argument("--workers", type=int, default=1)
    args = cli.parse_args()
    if args.offline and not args.end:
        cli.error("--offline richiede --end")
    end = args.end or max(x["SEMESTRE"] for x in json.loads(download(BASE + "5")))
    if not re.fullmatch(r"20\d\d[12]", end) or end < "20121" or args.refresh < 0:
        cli.error("Controllare --end e --refresh")
    periods = [f"{year}{h}" for year in range(2012, int(end[:4])+1) for h in (1, 2) if f"{year}{h}" <= end]
    acquire(args.cache, periods, set(periods[-args.refresh:]) if args.refresh else set(), args.offline)
    run(args.cache, args.out, periods, args.workers)
