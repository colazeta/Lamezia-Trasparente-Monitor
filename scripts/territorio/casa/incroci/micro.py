"""Indice tra strade, sezioni ISTAT e zone OMI. Nessun prezzo viene trasferito alle sezioni."""
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path
import subprocess
import tempfile

import geopandas as gpd
import pandas as pd
import shapely
from pyproj import Transformer

from incroci import (CRS, EXTRACT, FILES, acquire, census, digest, require, unique_join)

PERIOD = "20261"
WEB = Path("data/processed/territorio/istat_sezioni_censimento_lamezia.geojson")
MIN_PCT = 1.0
QA = "data/interim/qa/anncsu_coordinate_suspect_points_2025.csv"
QA_SHA = "185b2e98cbe8b0135130bba92bb4c2d2cfdc1002ff2f71522194af364017a008"


def suspects(repo):
    # The December extract has no national access identifier. Only exclude unchanged matches.
    path = repo / QA
    raw = (path.read_bytes() if path.is_file() else
           subprocess.check_output(["git", "show", "HEAD:" + QA], cwd=repo))
    require(hashlib.sha256(raw.replace(b"\r\n", b"\n")).hexdigest() == QA_SHA,
            "Registro QA ANNCSU cambiato, controllare le coordinate")
    records = csv.DictReader(io.StringIO(raw.decode("utf-8-sig")))
    return {(r["odonimo_raw"], r["civico"], r["esponente"],
             round(float(r["coord_x"].replace(",", ".")), 6),
             round(float(r["coord_y"].replace(",", ".")), 6)) for r in records}


def aggregate_centres(valid):
    # Every road is counted independently within the same 50 m UTM lattice.
    # Publish cell centres only, never individual coordinates or the mean of point locations.
    cells = valid[["road"]].copy()
    cells["i"] = (valid.geometry.x // 50).astype(int)
    cells["j"] = (valid.geometry.y // 50).astype(int)
    inverse = Transformer.from_crs(CRS, 4326, always_xy=True)
    dots = {}
    for (name, i, j), n in cells.groupby(["road", "i", "j"]).size().items():
        if n >= 3:
            lon, lat = inverse.transform(i * 50 + 25, j * 50 + 25)
            dots.setdefault(name, []).append([round(lon, 6), round(lat, 6), int(n)])
    return dots


def locate(src, flags, sections, zones):
    points = src["punti"]
    require(len(points) == src["kpi"]["n_civici"], "Estratto ANNCSU incompleto")
    good = []
    for row in points:
        key = (row["odo"], row["civ"], row["esp"], round(row["lon"], 6), round(row["lat"], 6))
        if key not in flags:
            good.append((row["odo"], row["lon"], row["lat"]))
    df = pd.DataFrame(good, columns=["road", "x", "y"])
    require(df.road.str.strip().ne("").all() and df.road.notna().all(), "Odonimo mancante")
    a = gpd.GeoDataFrame(df[["road"]], geometry=gpd.points_from_xy(df.x, df.y),
                         crs=4326).to_crs(CRS)
    valid = unique_join(unique_join(a, zones, "zona"), sections, "id")
    roads = {}
    groups = valid.groupby(["road", "id", "zona"]).size()
    for (road, sid, code), n in groups.items():
        roads.setdefault(road, []).append([sid, code, int(n)])
    for parts in roads.values():
        parts.sort(key=lambda t: (-t[2], t[0], t[1]))
    counts = valid.groupby(["id", "zona"]).size().to_dict()
    require(sum(counts.values()) == int(groups.sum()) == len(valid), "Doppio conteggio dei civici")
    audit = {
        "civics": len(points), "excludedSuspects": len(points) - len(good),
        "excludedSpatial": len(good) - len(valid), "civicsJoined": len(valid),
        "roadsInSource": len({r["odo"] for r in points}), "roads": len(roads),
        "roadsMultipleZones": sum(len({v[1] for v in rows}) > 1 for rows in roads.values()),
        "roadsMultipleSections": sum(len({v[0] for v in rows}) > 1 for rows in roads.values()),
    }
    return roads, counts, audit, aggregate_centres(valid)


def intersections(sections, zones, counts):
    parts = {sid: [] for sid in sorted(sections.id)}
    cells = sections[["id", "geometry"]].overlay(
        zones[["zona", "geometry"]], how="intersection", keep_geom_type=False
    )
    sizes = sections.set_index("id").area.to_dict()
    seen = set()
    residual = 0
    for sid, code, geom in cells[["id", "zona", "geometry"]].itertuples(index=False, name=None):
        if geom.area <= 0:
            continue
        key = sid, code
        require(key not in seen, "Sovrapposizione duplicata")
        seen.add(key)
        pct = 100 * geom.area / sizes[sid]
        n = int(counts.get(key, 0))
        if pct < MIN_PCT and n == 0:
            residual += 1
            continue
        parts[sid].append({"zone": code, "area": round(pct, 3), "n": n})
    require(set(counts) <= seen, "Civici senza intersezione")
    for rows in parts.values():
        require(bool(rows), "Sezione senza intersezione significativa")
        rows.sort(key=lambda r: (-r["area"], -r["n"], r["zone"]))
    return parts, residual


def display_shapes(repo, sections):
    # Reuse the canonical mosaic, retaining its original seven decimal places.
    path = repo / WEB
    meta = json.loads(path.with_suffix(".metadata.json").read_text(encoding="utf-8"))
    require(meta["sha256"]["geoJson"] == digest(path), "Impronta delle sezioni web")
    info = meta["webGeometry"]
    require(info["coverageValid"] and info["toleranceMetres"] <= 2, "Semplificazione da verificare")
    rows = json.loads(path.read_text(encoding="utf-8"))["features"]
    shapes = {r["properties"]["sezione_censimento_id"]: r["geometry"] for r in rows}
    require(len(rows) == len(shapes) and set(shapes) == set(sections.id), "Abbinamento geometrie web")
    web = gpd.GeoSeries([shapely.geometry.shape(shapes[key]) for key in sections.id], crs=4326)
    require(web.is_valid.all() and not web.is_empty.any() and shapely.coverage_is_valid(web),
            "Mosaico ISTAT non valido")
    projected = web.to_crs(CRS)
    require(shapely.coverage_is_valid(projected), "Copertura ISTAT non valida in UTM")
    error = max(a.symmetric_difference(b).area / a.area for a, b in zip(sections.geometry, projected))
    require(error <= 0.005, "Scarto eccessivo rispetto alle geometrie originali")
    return shapes, {"crs": "EPSG:4326", "toleranceMetres": info["toleranceMetres"],
                    "precisionDecimals": info["precisionDecimals"],
                    "maxRelativeSymmetricDifference": round(float(error), 8)}


def build(repo, geom, cache):
    s = census(repo, cache)
    shapes, web_qa = display_shapes(repo, s)
    z = gpd.read_file(geom).to_crs(CRS)
    require(set(z.semestre.astype(str)) == {PERIOD} and set(z.codcom) == {"M208"}
            and len(z) == 29 and z.zona.is_unique and z.geometry.is_valid.all(),
            "Occorre il reticolo OMI integrale di Lamezia del 2026 S1")
    src = json.loads((cache / "anncsu_full.json").read_text(encoding="utf-8"))
    require(src["_full"] and src["kpi"]["n_civici"] > 0, "Civici assenti")
    roads, counts, audit, dots = locate(src, suspects(repo), s, z)
    parts, residual = intersections(s, z, counts)
    with EXTRACT.open(encoding="utf-8") as f:
        previous = {r["section"]: r for r in csv.DictReader(f)}
    sections = {}
    for row in s.sort_values("id").itertuples():
        sid = row.id
        # Both years refer to complete ISTAT sections, including those available in just one year.
        q = previous.get(sid)
        sections[sid] = {
            "parts": parts[sid], "geometry": shapes[sid],
            "homes": None if pd.isna(row.A8) else int(row.A8),
            "unoccupied": None if pd.isna(row.A3) else int(row.A3),
            "pop": None if pd.isna(row.P1) else int(row.P1),
            "homes21": int(q["A8"]) if q else None,
            "unoccupied21": int(q["A3"]) if q else None,
            "pop21": int(q["P1"]) if q else None,
        }
    audit.update({
        "geometry": web_qa,
        "sections": len(sections), "sectionsWithCivics": len({k[0] for k in counts}),
        "sectionsMultipleZones": sum(len(v) > 1 for v in parts.values()),
        "sectionsMultipleCivicZones": sum(sum(p["n"] > 0 for p in v) > 1 for v in parts.values()),
        "parts": sum(map(len, parts.values())), "zones": len(z), "thresholdPct": MIN_PCT,
        "partsExcluded": residual, "matched2021": len(previous), "matched2023": int(s.P1.count()),
        "paired": int(s.pop21.count()), "civicsDate": src["_snapshot_date"],
    })
    sources = {
        "anncsu": FILES["anncsu_full.json"], "anncsuSha256": digest(cache / "anncsu_full.json"),
        "flags": QA, "flagsSha256": QA_SHA,
        "display": str(WEB), "displaySha256": digest(repo / WEB),
        "territory": FILES["R18_21.zip"], "territorySha256": digest(cache / "R18_21.zip"),
        "census": "https://www.istat.it/notizia/dati-per-sezioni-di-censimento/",
        "census2021Sha256": digest(EXTRACT), "census2023Sha256": digest(cache / "census.json"),
        "census2023": FILES["census.json"],
        "omi": json.loads(geom.read_text(encoding="utf-8"))["source"],
        "geometrySha256": digest(geom),
        "credit": "Lamezia Trasparente su ISTAT, ANNCSU (Agenzia delle Entrate e ISTAT), AgID e Agenzia delle Entrate – OMI",
        "licence": "https://creativecommons.org/licenses/by/4.0/deed.it",
        "censusMirrorLicence": "https://creativecommons.org/licenses/by/3.0/it/",
    }
    return dict(period=PERIOD, sections=sections, roads=roads, sources=sources, audit=audit, dots=dots)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--geometry", type=Path, required=True)
    parser.add_argument("--cache", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--repo", type=Path, default=Path("."))
    args = parser.parse_args()
    acquire(args.cache)
    result = build(args.repo, args.geometry, args.cache)
    with tempfile.NamedTemporaryFile("w", dir=args.output.parent, delete=False, encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        f.write("\n")
    require(Path(f.name).stat().st_size <= 1_000_000, "Dimensione micro.json oltre 1 MB")
    Path(f.name).replace(args.output)
    print(result["audit"])
