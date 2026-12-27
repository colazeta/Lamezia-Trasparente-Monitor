"""GeoPackage analitico del mercato residenziale. Python 3.10+, geopandas, pyogrio."""
import argparse
import csv
import hashlib
import json
import sqlite3
from pathlib import Path
from tempfile import TemporaryDirectory

import geopandas as gpd
import pyogrio


def read(path):
    return json.loads(path.read_bytes())


def rows(path):
    with path.open(encoding="utf-8-sig", newline="") as src:
        for row in csv.DictReader(src):
            yield {k: (v or None) for k, v in row.items()}


def register(db, key, desc):
    db.execute("""INSERT INTO gpkg_contents(table_name,data_type,identifier,description)
                  VALUES(?, 'attributes', ?, ?)""", (key, key, desc))


def table(db, key, desc, records, unique, real="", integer=""):
    import re
    records = list(records)
    columns = list(records[0])
    if not all(re.fullmatch(r"[a-zA-Z_][a-zA-Z_0-9]*", c) for c in columns):
        raise ValueError(f"Nomi colonna non validi in {key}")
    def dtype(c):
        return "REAL" if c in real.split() else "INTEGER" if c in integer.split() else "TEXT"
    fields = ", ".join(f'"{c}" {dtype(c)}' for c in columns)
    db.execute(f'CREATE TABLE {key}(fid INTEGER PRIMARY KEY, {fields}, UNIQUE({unique}))')
    db.executemany(f'INSERT INTO {key} VALUES (NULL,{",".join("?" for _ in columns)})',
                   ([row[c] for c in columns] for row in records))
    register(db, key, desc)


def enrich(db, args, meta):
    if args.context:
        data = read(args.context)
        table(db, "prezzi_credito", "Istat FOI semestrale base 2025, TAEG BCE e Banca d’Italia di giugno/dicembre",
              (dict(period=s.replace("-S", ""), foi=v, taeg_pct=data["taeg"].get(s))
               for s, v in data["foi"].items()), "period", "foi taeg_pct")
        table(db, "redditi", "MEF, imponibile medio per contribuente con imponibile",
              (dict(area=n, year=y, income=v) for n, serie in data["income"].items() for y, v in serie.items()),
              "area, year", "income", "year")
        table(db, "ipab", "Istat IPAB annuo base 2025", (dict(year=y, it=v, sud_isole=data["ipabSud"].get(y))
              for y, v in data["ipab"].items()), "year", "it sud_isole", "year")
        if data.get("ipabSem"):
            table(db, "ipab_semestrale", "Istat IPAB semestrale base 2025",
                  (dict(period=s.replace("-S", ""), it=v, sud_isole=data["ipabSudSem"].get(s),
                        provisional=int(s in data["ipabProvisional"])) for s, v in data["ipabSem"].items()),
                  "period", "it sud_isole", "provisional")
        meta["contesto"] = {k: data[k] for k in ("sources", "notes")}
    if args.volumi:
        data = read(args.volumi)
        def ntn():
            for code, values in data["ntn"].items():
                for year, val, sizes in zip(data["years"], values, data["sizes"][code], strict=True):
                    yield dict(area_code=code, year=year, ntn=val,
                               imi_pct=data["imi"].get(code, {}).get(str(year)),
                               **{f"size_{i}": v for i, v in enumerate(sizes, 1)})
        table(db, "scambi", "Agenzia delle Entrate - OMI. NTN residenziali per classe e IMI pubblicato separatamente",
              ntn(), "area_code, year", "ntn imi_pct size_1 size_2 size_3 size_4 size_5", "year")
        table(db, "eventi", "Eventi documentati, senza attribuzione causale", data["events"], "date,title")
        if data.get("stock"):
            meta["patrimonio_istat"] = data["stock"].get("sources", {})
            table(db, "patrimonio_istat", "Censimenti Istat. Definizioni variabili, vedere metadati",
                  (dict(cadastre=code, year=year, **v) for code, series in data["stock"].items() if code != "sources" for year, v in series.items()),
                  "cadastre,year", "", "year total occupied unoccupied population")
        if data.get("imiArchive"):
            table(db, "imi_archivio", "IMI precedenti al ricalcolo delle NTN, non utilizzare per stimare lo stock",
                  (dict(cadastre=code, year=year, imi_pct=v) for code, series in data["imiArchive"].items()
                   for year, v in series.items()), "cadastre,year", "imi_pct", "year")
        meta["scambi"] = {k: data[k] for k in ("sources", "notes", "bands")}
        meta["scambi"]["areas"] = dict(CAL="Calabria", SUD="Sud", MEZ="Mezzogiorno", ITA="Italia")
    if args.incroci:
        data = read(args.incroci)
        s = str(data["geography"])
        if hashlib.sha256((args.geo / f"{s}.geojson").read_bytes()).hexdigest() != data["sources"]["geometrySha256"]:
            raise ValueError("Perimetri diversi da quelli impiegati per il riparto")
        table(db, "contesto_stimato", "Stime di riparto su zone OMI. Le sezioni Istat non coincidono con le zone",
              (dict(period=s, zone=k, **v) for k, v in data["zones"].items()), "period,zone",
              "unoccupiedPct over65Pct popChangePct homesChangePct unoccupiedDeltaPp over65DeltaPp areaCoveragePct splitPct sensitivityPct airportKm stationKm",
              "population households homes unoccupied schools pharmacies civics")
        meta["riparto"] = {k: data[k] for k in ("sources", "audit", "municipal")}


def build(args, dst):
    data = read(args.geo / "audit.json")
    features = []
    for item in data["periods"]:
        s = item["period"]
        payload = (args.geo / f"{s}.geojson").read_bytes()
        if hashlib.sha256(payload).hexdigest() != item["full_sha256"]:
            raise ValueError(f"Hash GIS non coerente {s}")
        features.extend(json.loads(payload)["features"])
    zones = gpd.GeoDataFrame.from_features(features, crs="EPSG:4326").rename(
        columns={"codcom": "cadastre", "zona": "zone", "semestre": "period"})
    if not zones.is_valid.all() or zones.duplicated(["cadastre", "period", "zone"]).any():
        raise ValueError("Geometrie non valide o chiavi duplicate")
    pyogrio.write_dataframe(zones, dst, layer="zone_omi", driver="GPKG", promote_to_multi=True,
                            layer_options={"DESCRIPTION": "Agenzia delle Entrate - OMI. Perimetri validati. Verificare il campo critica."})
    db = sqlite3.connect(dst)
    try:
        db.execute("PRAGMA foreign_keys=ON")
        db.execute("CREATE UNIQUE INDEX chiave_zona ON zone_omi(cadastre, period, zone)")
        table(db, "quotazioni", "Agenzia delle Entrate - OMI. Intervalli in €/m² e €/m² al mese. L lorda, N netta.",
              (dict(**r, source_file=file) for file in ("history.csv", "quotes.csv") for r in rows(args.omi / file)),
              "cadastre, period, zone, type, condition", "sale_min sale_max rent_min rent_max")
        table(db, "raccordi", "Intersezioni non ambigue di almeno un metro quadro. Quote fra 0 e 1 delle superfici intere",
              rows(args.geo / "crosswalk.csv"), "period_from,zone_from,period_to,zone_to", "area_m2 share_from share_to iou")
        table(db, "benchmark", "Mediana dei valori comunali, ogni comune vale uno", rows(args.omi / "benchmarks.csv"),
              "period, area, type, condition, measure, basis", "median", "municipalities zones")
        meta = {"cartografia": data, "quotazioni": read(args.omi / "omi.lock.json"),
                "storico": read(args.omi / "history_sources.json"),
                "istruzioni": "Agenzia delle Entrate - OMI. CC BY 4.0 secondo AgID. Elaborazione Lamezia Trasparente. "
                 "Select da quotazioni anche per i semestri senza geometrie. La vista abitazioni_lamezia esclude "
                 "i poligoni critici. Nessuna valutazione puntuale. Non sommare aree dopo il join di più tipologie."}
        if (args.geo / "controlli.json").exists():
            meta["confronti"] = read(args.geo / "controlli.json")
        enrich(db, args, meta)
        table(db, "metadati", "Provenienza, licenze, verifiche e dizionario delle classi",
              (dict(layer=k, details=json.dumps(v, ensure_ascii=False)) for k, v in meta.items()), "layer")
        db.execute("""CREATE VIEW abitazioni_lamezia AS
             SELECT q.*, (q.sale_min+q.sale_max)/2.0 AS sale_mid, (q.rent_min+q.rent_max)/2.0 AS rent_mid,
                    z.area_m2, z.ambigua_m2, z.riparata, z.geom FROM quotazioni q JOIN zone_omi z
              ON z.cadastre=q.cadastre AND z.period=q.period AND z.zone=q.zone
             WHERE q.cadastre='M208' AND z.critica=0""")
        db.execute("""INSERT INTO gpkg_contents(table_name,data_type,identifier,description,min_x,min_y,max_x,max_y,srs_id)
          SELECT 'abitazioni_lamezia', 'features','abitazioni_lamezia',
          'Intervalli e punti medi, un record per tipologia, stato, zona e semestre con perimetro ammesso.',
          min_x,min_y,max_x,max_y,srs_id FROM gpkg_contents WHERE table_name='zone_omi'""")
        db.execute("""INSERT INTO gpkg_geometry_columns
          SELECT 'abitazioni_lamezia',column_name,geometry_type_name,srs_id,z,m FROM gpkg_geometry_columns WHERE table_name='zone_omi'""")
        db.commit()
        counts = {name: db.execute(f"SELECT count(*) FROM {name}").fetchone()[0] for name, in db.execute("SELECT table_name FROM gpkg_contents")}
        if (db.execute("PRAGMA integrity_check").fetchone() != ("ok",) or db.execute("PRAGMA foreign_key_check").fetchall()
                or db.execute("SELECT count(DISTINCT cadastre) FROM quotazioni").fetchone()[0] != 10
                or counts["zone_omi"] != len(features) or not counts["abitazioni_lamezia"]):
            raise ValueError("Integrità GeoPackage non confermata")
    finally:
        db.close()
    view = pyogrio.read_dataframe(dst, layer="abitazioni_lamezia", columns=["period", "zone"], max_features=5)
    if view.empty or not view.is_valid.all() or view.crs.to_epsg() != 4326:
        raise ValueError("Vista GIS non leggibile")
    print(counts)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--geo", type=Path, default=Path("out"))
    cli.add_argument("--omi", type=Path, default=Path("../omi"))
    cli.add_argument("--out", type=Path, default=Path("Lamezia_OMI.gpkg"))
    for name in ("context", "volumi", "incroci"):
        cli.add_argument("--" + name, type=Path)
    args = cli.parse_args()
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=args.out.parent) as temp:
        file = Path(temp) / "market.gpkg"
        build(args, file)
        file.replace(args.out)
