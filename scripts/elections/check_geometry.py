"""Audit the published 2025 edition against ISTAT, independently of the research package."""

import argparse
import hashlib
import json
from pathlib import Path

import geopandas as gpd
import shapely as sh

from export_atlas import AREAS, AREA_FIELDS, PUBLIC, VERSION, check_shape, check_votes, require

ISTAT_SHA = "c3b31ba662ba7ff761c650affe208e681c7bf72e096b8112b1c7feb361793730"
CRS = 32633
TOLERANCE_M2 = 0.01


def audit(archive):
    with archive.open("rb") as stream:
        require(hashlib.file_digest(stream, "sha256").hexdigest() == ISTAT_SHA, "Versione ISTAT diversa")
    city, = gpd.read_file(
        f"zip://{archive.resolve()}!Com01012025/Com01012025_WGS84.shp",
        engine="pyogrio", where="PRO_COM=79160"
    ).to_crs(CRS).geometry
    manifest = json.loads((PUBLIC / "manifesto.json").read_bytes())
    require(manifest["versione"] == VERSION, "Edizione errata")
    files = {name: (PUBLIC / name).read_bytes() for name in manifest["sha256"]}
    for name, data in files.items():
        require(hashlib.sha256(data).hexdigest() == manifest["sha256"][name], name)
    results = check_votes(files)
    check_shape(files, set(results[1]) | AREA_FIELDS)
    geometries = []
    for ext in ("zip", "geojson"):
        path = PUBLIC / ("sezioni_2025." + ext)
        gdf = gpd.read_file(("zip://" if ext == "zip" else "") + str(path)).to_crs(CRS)
        require(len(gdf) == 77 and set(gdf.sezione) == AREAS, "Numero o identità delle sezioni")
        require(gdf.stato.eq("stimato").all() and gdf.versione.eq(VERSION).all(), "Stato o edizione")
        for _, row in gdf.iterrows():
            for field, raw in results[row.sezione].items():
                expected = raw if field in ("primo1", "primo2") else float(raw)
                require(row[field] == expected, f"{ext} sezione {row.sezione}, errore {field}")
        area = gdf.sort_values("sezione").geometry.to_numpy()
        require(sh.is_valid(area).all() and (sh.area(area) > 0).all(), "Geometrie non valide")
        require(sh.coverage_is_valid(area), "Copertura non valida")
        union = sh.union_all(area)
        diff = union.symmetric_difference(city).area
        require(diff < TOLERANCE_M2, "Scarto dal limite comunale")
        geometries.append(area)
        print(f"{ext} · 77 sezioni · {union.area/1e6:.6f} km² · differenza simmetrica {diff:.6f} m²")
    deltas = sh.area(sh.symmetric_difference(*geometries))
    require(deltas.max() < TOLERANCE_M2, "Scostamento fra GeoJSON e Shapefile")
    far, = gpd.read_file(PUBLIC / "fuori_150m.geojson").to_crs(CRS).geometry
    require(far.is_valid and far.difference(city).area < TOLERANCE_M2, "Maschera non valida")
    close = 100 * (city.area - far.area) / city.area
    require(round(close, 2) == 25.99, "Maschera non coerente")
    print(f"Superficie entro 150 m · {close:.2f}%")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, help="Limiti01012025.zip di ISTAT, confini non generalizzati")
    audit(parser.parse_args().archive)
