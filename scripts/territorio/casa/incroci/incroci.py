"""Cross-tabulate Lamezia census and services on an explicitly dated OMI geography."""
import argparse
import csv
import io
import zipfile
import hashlib
import json
import re
import shutil
import tempfile
import urllib.request
from collections import Counter
from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd
import pyogrio

ROOT = "https://cruscotto-italia.dati.gov.it"
FILES = {
    "R18_21.zip": "https://www.istat.it/storage/cartografia/basi_territoriali/2021/R18_21.zip",
    "census.json": f"{ROOT}/data/censimento_full/079160.geojson",
    "anncsu_full.json": f"{ROOT}/data/anncsu_full/079160.json",
    "dashboard.json": f"{ROOT}/data/dashboard/079160.json",
}
BOOK_URL = "https://esploradati.istat.it/databrowser/DWL/PERMPOP/SUBCOM/Dati_regionali_2021.zip"
BOOK_SHA = "5d001b25656ce9a284b76567171cf2cb37abe2936c4e4963751f8c3563574233"
EXTRACT = Path(__file__).with_name("sezioni2021.csv")
GEODIGEST = "7247e32a7ebe691db1cca82091fc04871be5b42f4a53f01b0ec1ea6ce6b3a2b1"
CRS = 32633
# Airport reference point (ENAC) and Lamezia Terme Centrale (Wikidata P625).
LANDMARKS = {
    "airportKm": (16 + 14/60 + 30/3600, 38 + 54/60 + 30/3600,
                  "https://sacal.it/wp-content/uploads/2022/11/Certificato-Lamezia.pdf#page=2"),
    "stationKm": (16.25555556, 38.92111111, "https://www.wikidata.org/wiki/Q3969913"),
}
FIELDS = ["P1", "PF1", "A8", "A2", "A3", "P27", "P28", "P29"]


def require(ok, detail):
    if not ok:
        raise ValueError(detail)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def acquire(cache):
    cache.mkdir(parents=True, exist_ok=True)
    for name, url in FILES.items():
        path = cache / name
        if not path.exists():
            with tempfile.NamedTemporaryFile(dir=cache, delete=False) as t:
                with urllib.request.urlopen(url, timeout=180) as src:
                    shutil.copyfileobj(src, t)
            Path(t.name).replace(path)
    require(digest(cache / "R18_21.zip") == GEODIGEST, "Nuova edizione ISTAT da verificare")


def extract2021(path):
    """Regenerate the small 2021 input from the national ZIP or Calabria workbook."""
    import openpyxl
    if path.suffix.lower() == ".zip":
        with zipfile.ZipFile(path) as z:
            content = z.read("R18_indicatori_2021_sezioni.xlsx")
    else:
        content = path.read_bytes()
    require(hashlib.sha256(content).hexdigest() == BOOK_SHA, "Nuova edizione 2021 da esaminare")
    wb = openpyxl.load_workbook(io.BytesIO(content), read_only=True, data_only=True)
    data = iter(wb.active.values)
    headers = next(data)
    cols = [headers.index(k) for k in FIELDS]
    rows = []
    for r in data:
        if str(r[headers.index("PROCOM")]).zfill(6) != "079160":
            continue
        sid = str(r[headers.index("SEZ21_ID")]).zfill(13)
        if not sid[6:].startswith(("888888", "999999")):
            rows.append([sid, *[r[i] for i in cols]])
    wb.close()
    require(len(rows) == 249, "Copertura ISTAT 2021 variata")
    with tempfile.NamedTemporaryFile("w", dir=EXTRACT.parent, delete=False, newline="") as out:
        writer = csv.writer(out, lineterminator="\n")
        writer.writerow(["section", *FIELDS])
        writer.writerows(sorted(rows))
    Path(out.name).replace(EXTRACT)


def census(repo, cache):
    # Reuse the repository's validated tabular census join, without its simplified shapes.
    source = repo / "data/processed/territorio/istat_sezioni_censimento_lamezia.geojson"
    p = {f["properties"]["sezione_censimento_id"]: f["properties"]
         for f in json.loads(source.read_text())["features"]}
    a = {str(f["properties"]["id"]).zfill(13): f["properties"].get("vars")
         for f in json.loads((cache / "census.json").read_text())["features"]}
    raw = pyogrio.read_dataframe(
        f"/vsizip/{(cache / 'R18_21.zip').resolve()}/SHP/R18_21_WGS84.shp",
        where="PRO_COM = 79160"
    )
    s = raw[~raw.SEZ21.astype(str).str.startswith(("888888", "999999"))].copy()
    s["id"] = s.SEZ21_ID.astype("int64").astype(str).str.zfill(13)
    require(len(s) == 317 and set(s.id) == set(p) and set(p) <= set(a), "Copertura ISTAT variata")
    s = s.to_crs(CRS)
    s.geometry = s.geometry.make_valid()
    with EXTRACT.open() as f:
        year21 = {r["section"]: {k: int(r[k]) for k in FIELDS} for r in csv.DictReader(f)}
    require(set(year21) == {key for key, c in p.items() if c["matched_istat_2021_variables"]},
            "Abbinamento 2021")
    rows = []
    for sid, pop21 in zip(s.id, s.POP21):
        c = p[sid]
        v = a[sid]
        both = c["matched_istat_2021_variables"] and c["matched_istat_2023_variables"]
        require(bool(v) == c["matched_istat_2023_variables"], f"Abbinamento 2023 {sid}")
        if v:
            require(v["A8"] == v["A2"] + v["A3"], f"Abitazioni {sid}")
            for k in FIELDS:
                require(isinstance(v[k], int) and v[k] >= 0, f"Conteggio {sid} {k}")
                if k not in ("A2", "A3"):
                    require(v[k] == c["indicators_istat_2023"][k.lower()], f"Confronto 2023 {sid} {k}")
        previous = year21.get(sid)
        if previous:
            check = c["indicators_istat_2021"]
            require(check["pop21"] == previous["P1"] == pop21 and
                    check["abi21"] == previous["A8"] == previous["A2"] + previous["A3"] and
                    check["fam21"] == previous["PF1"], f"Confronto 2021 {sid} non valido")
        rows.append({**{k: v[k] if v else None for k in FIELDS},
                     "pop21": pop21 if both else None, "pop23pair": v["P1"] if both else None,
                     "old21": sum(previous[k] for k in ("P27","P28","P29")) if both else None,
                     "old23pair": sum(v[k] for k in ("P27","P28","P29")) if both else None,
                     "homes21": previous["A8"] if both else None, "homes23pair": v["A8"] if both else None,
                     "vac21": previous["A3"] if both else None, "vac23pair": v["A3"] if both else None})
    s = s[["id", "geometry"]].reset_index(drop=True).join(pd.DataFrame(rows))
    require(s.P1.count() == 246 and s.pop21.count() == 242, "Copertura abbinamenti ISTAT")
    require(s[FIELDS].sum().tolist() == [67240, 27591, 36890, 26950, 9940, 4267, 3585, 6778],
            "Revisione ISTAT da esaminare")
    return s


def unique_join(points, polygons, key):
    joined = points.sjoin(polygons[[key, "geometry"]], how="inner", predicate="within")
    return joined[~joined.index.duplicated(keep=False)].drop(columns="index_right")


def crosswalk(s, z, addresses):
    # Count only unambiguous addresses. Avoid expanding the same civic into multiple zones.
    a = pd.DataFrame(addresses["punti"])
    require(len(a) == addresses["kpi"]["n_civici"], "Archivio ANNCSU incompleto")
    a = gpd.GeoDataFrame(a, geometry=gpd.points_from_xy(a.lon, a.lat), crs=4326).to_crs(CRS)
    az = unique_join(a, z, "zona")
    azs = unique_join(az, s, "id")
    counts = azs.groupby(["id", "zona"]).size().rename("n").reset_index()
    x = s.overlay(z[["zona", "geometry"]], how="intersection", keep_geom_type=False)
    x["surface"] = x.geometry.area
    x = x[x.surface > 0].drop(columns="geometry").merge(
        counts, on=["id", "zona"], how="left", validate="1:1"
    )
    require(set(s.id) == set(x.id), "Sezione priva di zona")
    x["n"] = x.n.fillna(0)
    require(x.n.sum() == len(azs), "Indirizzi non conservati")
    g = x.groupby("id")
    x["areaWeight"] = x.surface / g.surface.transform("sum")
    n = g.n.transform("sum")
    x["weight"] = np.where(n >= 3, x.n / n.where(n > 0), x.areaWeight)
    x["split"] = g.areaWeight.transform("max") < 0.95
    x["fallback"] = n < 3
    for key in ["areaWeight", "weight"]:
        require(np.allclose(g[key].sum(), 1), f"Pesi {key}")
        for f in s.columns.difference(["geometry", "id"]):
            require(np.isclose((x[key] * x[f]).sum(), s[f].sum()), f"Bilancio {f}")
    audit = {
        "sections": len(s), "matched2023": int(s.P1.count()), "paired": int(s.pop21.count()),
        "civics": len(a), "civicsJoined": len(azs), "civicsDate": addresses["_snapshot_date"],
        "fallbackSections2023": int(x.loc[x.fallback & x.P1.notna(), "id"].nunique()),
        "population2023": int(s.P1.sum()), "homes2023": int(s.A8.sum()),
        "unoccupied2023": int(s.A3.sum()), "households2023": int(s.PF1.sum()),
        "population2023AreaOnly": int(s.loc[s.id.isin(x.loc[x.fallback, "id"]), "P1"].sum()),
        "sharedAreaKm2": round((z.area.sum() - z.union_all().area) / 1e6, 4)
    }
    for key, (lon, lat, _) in LANDMARKS.items():
        p = gpd.GeoSeries(gpd.points_from_xy([lon], [lat]), crs=4326).to_crs(CRS).iloc[0]
        azs[key] = azs.distance(p) / 1000
    return x, az, audit, azs.groupby("zona")[list(LANDMARKS)].median().round(1)


# Reviewed normalisations over the local 2026 register. Leave ambiguous names unmatched.
ALIASES = {
    "VIA G AMENDOLA ANG VIA DEI BIZANTINI": "VIA GIORGIO AMENDOLA",
    "VIA F FILZI": "VIA FABIO FILZI", "VIA LEOPARDI": "VIA GIACOMO LEOPARDI",
    "VIA GUIDO D ORSO": "VIA GUIDO DORSO", "VIA TOMMASO FUSCO": "VIA TOMMASO MARIA FUSCO",
    "VIA BUONARROTI": "VIA MICHELANGELO BUONARROTI", "VIA P MASCAGNI": "VIA PIETRO MASCAGNI",
    "VIA S FODERARO": "VIA SALVATORE FODERARO", "CORSO G NICOTERA": "CORSO GIOVANNI NICOTERA",
    "CORSO NICOTERA": "CORSO GIOVANNI NICOTERA", "VIA L DA VINCI": "VIA LEONARDO DA VINCI",
    "VIA F FERLAINO": "VIA FRANCESCO FERLAINO", "VIALE I MAGGIO": "VIALE PRIMO MAGGIO",
    "VIA S MICELI": "VIA SALVATORE MICELI", "VIA BACHELET": "VIA VITTORIO BACHELET",
    "VIA G LA PIRA": "VIA GIORGIO LA PIRA", "VIA FIORENTINO": "VIA FRANCESCO FIORENTINO",
    "VIA CAP MANFREDI": "VIA CAPITANO MANFREDI", "VIA R SCOTELLARO": "VIA ROCCO SCOTELLARO",
    "VIA MICELI": "VIA SALVATORE MICELI"
}


def service_zone(value, gazetteer):
    value = re.split(r" FRAZ\.| VILLAGGIO ", value.upper())[0]
    value = re.sub(r"(?:SNC| SN)$", "", value.strip())
    m = re.search(r"(?:,? +(?:N\. *)?)(\d+(?:/\d+)?)$", value)
    name = " ".join(re.sub("[^A-Z0-9]", " ", value[:m.start()] if m else value).split())
    street = gazetteer[gazetteer.odo == ALIASES.get(name, name)]
    if not len(street):
        return None
    if m:
        numbers = m[1].split("/")
        matches = street[street.civ.isin(numbers)]
        if set(matches.civ) == set(numbers) and matches.zona.nunique() == 1:
            return matches.zona.iloc[0]
    if len(street) >= 3 and street.zona.nunique() == 1:
        return street.zona.iloc[0]
    return None


def services(d, az):
    sc, ph = d["scuole"], d["sanita_mds"]["farmacie"]
    require(len(sc["scuole"]) == sc["kpi"]["n_scuole"] and
            len(ph["punti"]) == ph["kpi"]["n_totale"], "Servizi parziali alla fonte")
    schools = Counter(service_zone(i["indirizzo"], az) for i in sc["scuole"])
    pharmacies = Counter(service_zone(i["indirizzo"], az) for i in ph["punti"])
    return schools, pharmacies, {
        "schoolsTotal": len(sc["scuole"]), "schoolsJoined": len(sc["scuole"]) - schools[None],
        "schoolsYear": sc["anno_scolastico"], "pharmaciesTotal": len(ph["punti"]),
        "pharmaciesJoined": len(ph["punti"]) - pharmacies[None],
        "pharmaciesDate": d["sanita_mds"]["_fonti"]["farmacie"]["data_riferimento"]
    }


def pct(n, d):
    return round(float(n / d * 100), 1) if d > 0 else None


def describe(g, area, school, pharmacy):
    def total(k, weight="weight"):
        return (g[k] * g[weight]).sum()
    pop, homes, before = total("P1"), total("A8"), total("pop21")
    old = sum(total(k) for k in ["P27", "P28", "P29"])
    homes_before, homes_after = total("homes21"), total("homes23pair")
    pop_after = total("pop23pair")
    comparable_pop = min(before, pop_after) >= 30
    comparable_homes = min(homes_before, homes_after) >= 30
    by_area = total("P1", "areaWeight")
    split = (g.P1 * g.weight * g.split).sum()
    records = g[g.P1.notna() & (g.weight > 0)]
    section = None
    if not records.empty:
        section = records.loc[(records.P1 * records.weight).idxmax(), "id"]
    # Small denominators are unstable when a section straddles a boundary.
    return {
        "population": round(pop) if pop >= 10 else None,
        "households": round(total("PF1")) if total("PF1") >= 10 else None,
        "homes": round(homes) if homes >= 10 else None,
        "unoccupied": round(total("A3")) if homes >= 10 else None,
        "unoccupiedPct": pct(total("A3"), homes) if homes >= 30 else None,
        "over65Pct": pct(old, pop) if pop >= 30 else None,
        "popChangePct": pct(pop_after - before, before) if comparable_pop else None,
        "homesChangePct": pct(homes_after - homes_before, homes_before) if comparable_homes else None,
        "unoccupiedDeltaPp": round(float(100 * (total("vac23pair") / homes_after -
                                                 total("vac21") / homes_before)), 1) if comparable_homes else None,
        "over65DeltaPp": round(float(100 * (total("old23pair") / pop_after -
                                             total("old21") / before)), 1) if comparable_pop else None,
        "areaCoveragePct": pct(g.loc[g.P1.notna(), "surface"].sum(), area),
        "splitPct": pct(split, pop) if pop >= 10 else None,
        "sensitivityPct": pct(abs(pop - by_area), pop) if pop >= 10 else None,
        "schools": school or None, "pharmacies": pharmacy or None, "section": section,
        "civics": int(g.n.sum()),
    }


def build(repo, geom, cache):
    s = census(repo, cache)
    z = gpd.read_file(geom).to_crs(CRS)
    period = str(z.semestre.iloc[0])
    require(z.semestre.astype(str).eq(period).all() and re.fullmatch("20[0-9]{2}[12]",period), "Semestre incoerente")
    require(z.geometry.is_valid.all() and z.zona.is_unique and len(z) == 29,
            "Verificare il cambiamento della zonizzazione")
    x, az, audit, distances = crosswalk(s, z, json.loads((cache / "anncsu_full.json").read_text()))
    d = json.loads((cache / "dashboard.json").read_text())
    schools, pharmacies, health = services(d, az)
    t = d["territorio"]
    risks = t["rischio_idrogeologico"]
    soil = json.loads((repo / "artifacts/lamezia-trasparente/src/data/suolo-snpa.json").read_text())
    areas = z.set_index("zona").area
    zones = {key: describe(g, areas[key], schools[key], pharmacies[key]) for key, g in x.groupby("zona")}
    require(set(zones) == set(z.zona), "Aree mancanti")
    for zone, record in zones.items():
        if record["civics"] == 0:
            for field in list(record):
                if field not in ("areaCoveragePct", "civics", "schools", "pharmacies"):
                    record[field] = None
        for key in LANDMARKS:
            record[key] = float(distances.loc[zone, key]) if record["civics"] >= 3 else None
    require(all(v["areaCoveragePct"] <= 100 for v in zones.values()), "Copertura areale")
    return {
        "geography": period, "zones": zones,
        "municipal": {"soilPct": soil["percent"], "soilYear": soil["year"],
                      "seismicZone": t["classificazione_sismica"]["zona_sismica"],
                      "floodP3AreaPct": risks["alluvioni"]["ar_p3_pct"],
                      "landslideP3P4AreaPct": risks["frane"]["ar_p3p4_pct"]},
        "audit": {**audit, **health},
        "sources": {**FILES, **{k: p[2] for k, p in LANDMARKS.items()},
                    "soil": soil["url"], "risks": "https://idrogeo.isprambiente.it/",
                    "workbook2021": BOOK_URL, "workbook2021Sha256": BOOK_SHA,
                    "extract2021Sha256": digest(EXTRACT), "geometrySha256": digest(geom),
                    "sha256": {name: digest(cache / name) for name in FILES}},
    }


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--repo", type=Path, default=Path("."))
    p.add_argument("--geometry", type=Path, required=True)
    p.add_argument("--cache", type=Path, required=True)
    p.add_argument("--output", type=Path, required=True)
    p.add_argument("--extract-2021", type=Path, help="Rebuild sezioni2021.csv from the regional workbook or ZIP")
    opt = p.parse_args()
    if opt.extract_2021:
        extract2021(opt.extract_2021)
    acquire(opt.cache)
    result = build(opt.repo, opt.geometry, opt.cache)
    raw = json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
    with tempfile.NamedTemporaryFile("w", dir=opt.output.parent, delete=False, encoding="utf-8") as temp:
        temp.write(raw)
    Path(temp.name).replace(opt.output)
    print(result["audit"])
