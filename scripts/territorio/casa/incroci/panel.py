"""Profilo delle zone OMI semestrali al medesimo accesso ANNCSU, in forma aggregata."""
import argparse
from collections import Counter
import json
from pathlib import Path
import sys

import geopandas as gpd
import pandas as pd

from incroci import CRS, census, digest, require, unique_join
from micro import suspects

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "geo"))
from fogli import checked, label, read_source


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def geometry(path, period):
    z = gpd.read_file(path).to_crs(CRS)
    require(set(z.semestre.astype(str)) == {period} and set(z.codcom) == {"M208"}
            and z.zona.is_unique and z.geometry.is_valid.all() and not z.geometry.is_empty.any()
            and z.critica.notna().all(), "Geografia OMI da verificare " + period)
    return z


def baseline(repo, cache, zones, micro):
    """Ripete il filtro micro.locate e confronta ogni combinazione con lo stradario."""
    for name, attr in (("anncsu_full.json", "anncsu"), ("R18_21.zip", "territory")):
        require(digest(cache / name) == micro["sources"][attr + "Sha256"], "Estratto cambiato " + name)
    flags = suspects(repo)
    data = read(cache / "anncsu_full.json")
    rows = [(p["odo"], p["lon"], p["lat"]) for p in data["punti"]
            if (p["odo"], p["civ"], p["esp"], round(p["lon"], 6), round(p["lat"], 6)) not in flags]
    df = pd.DataFrame(rows, columns=["road", "x", "y"])
    pts = gpd.GeoDataFrame(df[["road"]], geometry=gpd.points_from_xy(df.x, df.y),
                           crs=4326).to_crs(CRS)
    pts = unique_join(unique_join(pts, zones, "zona"), census(repo, cache), "id")
    expected = {(r, sid, z): n for r, parts in micro["roads"].items() for sid, z, n in parts}
    require(pts.groupby(["road", "id", "zona"]).size().to_dict() == expected,
            "Base civica diversa dallo stradario")
    return pts.sort_index()


def classify(pts, polygons, key, excluded=()):
    """L'assenza o l'ambiguità in un semestre non elimina gli altri semestri."""
    pairs = pts[["geometry"]].sjoin(polygons[[key, "geometry"]], predicate="within", how="inner")
    shared = pairs.index.duplicated(keep=False)
    assignments = pairs.loc[~shared, key]
    # Filtrare dopo la ricerca di sovrapposizioni evita di assegnare d'ufficio la zona contigua.
    invalid = assignments.isin(excluded)
    valid = assignments[~invalid].reindex(pts.index)
    audit = dict(unique=len(assignments) - int(invalid.sum()),
                 multiple=pairs.index[shared].nunique(), outside=len(pts) - pairs.index.nunique(),
                 critical=int(invalid.sum()))
    require(sum(audit.values()) == len(pts), "Conteggio delle corrispondenze spaziali")
    return valid, audit


def counts(names, keys, indices):
    by_area = {name: Counter() for name in sorted(names)}
    for key, index in zip(keys, indices):
        if pd.notna(key):
            by_area[key][index] += 1
    return {key: sorted(bins.items()) for key, bins in by_area.items()}


def build(repo, geo, cache, folder):
    micro = read(folder / "micro.json")
    sheets = read(folder / "fogli.json")
    index = read(geo / "index.json")
    periods = sorted(p for p, k in index.items() if k)
    last = periods[-1]
    require(last == micro["period"] == sheets["audit"]["period"], "Semestri finali discordi")
    paths = {p: geo / (index[p] + ".geojson") for p in periods}
    hashes = {p: digest(path) for p, path in paths.items()}
    require(hashes[last] == micro["sources"]["geometrySha256"] == sheets["sources"]["geometrySha256"],
            "Perimetri di riferimento discordi")
    pts = baseline(repo, cache, geometry(paths[last], last), micro)
    assignments = {}
    report = {}
    for period in periods:
        z = geometry(paths[period], period)
        assignments[period], report[period] = classify(pts, z, "zona", z.loc[z.critica, "zona"])
    require((assignments[last] == pts.zona).fillna(False).all(), "Assegnazione OMI finale")
    source, sheet_hash = read_source(cache)
    require(sheet_hash == sheets["sources"]["sheetsSha256"], "Estratto catastale diverso")
    shapes = [(label(f["properties"]), checked(f)) for f in source["features"]]
    require(len(shapes) == len(sheets["sheets"]) and {x[0] for x in shapes} == set(sheets["sheets"]),
            "Fogli discordi")
    polygons = gpd.GeoDataFrame(shapes, columns=["foglio", "geometry"], crs=CRS)
    sheet_ids, sheet_stats = classify(pts, polygons, "foglio")
    codes = pd.DataFrame(assignments).fillna("")
    rows = list(codes.itertuples(index=False, name=None))
    sequences = sorted(set(rows))
    positions = {row: i for i, row in enumerate(sequences)}
    indices = [positions[row] for row in rows]
    return dict(
        periods=periods, profiles=[[z or None for z in seq] for seq in sequences],
        vie=counts(micro["roads"], pts.road, indices),
        sezioni=counts(micro["sections"], pts.id, indices),
        fogli=counts(sheets["sheets"], sheet_ids, indices),
        audit=dict(civicsJoined=len(pts), civicsDate=micro["audit"]["civicsDate"],
                   matches=report, sheets=sheet_stats, geometrySha256=hashes,
                   sheetsSha256=sheet_hash, anncsuSha256=micro["sources"]["anncsuSha256"],
                   territorySha256=micro["sources"]["territorySha256"],
                   flagsSha256=micro["sources"]["flagsSha256"]))


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--geo", type=Path, required=True)
    cli.add_argument("--cache", type=Path, required=True)
    cli.add_argument("--output", type=Path, required=True, help="Nella cartella di micro.json e fogli.json")
    args = cli.parse_args()
    result = build(Path(__file__).resolve().parents[4], args.geo, args.cache, args.output.parent)
    tmp = args.output.with_suffix(".tmp")
    tmp.write_text(json.dumps(result, ensure_ascii=False, allow_nan=False, separators=(",", ":")) + "\n",
                   encoding="utf-8")
    tmp.replace(args.output)
    print("Profili OMI", len(result["profiles"]), result["audit"]["sheets"])
