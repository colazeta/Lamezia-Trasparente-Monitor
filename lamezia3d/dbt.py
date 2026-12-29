"""Private regional QA. Never put the output in the viewer or the web build."""

import csv
import hashlib
import json
import shutil
import sys
import tempfile
from pathlib import Path
from urllib.request import urlopen

import geopandas as gpd
import pyogrio
import shapely

REGION = "https://cartografico.regione.calabria.it"
CKAN = "https://dati.regione.calabria.it/opendata/dataset/"
INDEX = REGION + "/server/rest/services/GeoHub/Quadro_unione_DBT5K/MapServer?f=json"
INPUTS = {
    "idr.zip": (
        REGION + "/download/SHP/idrografia_superficiale.zip",
        "7bce312cb72d92f0daca1430451d978c0a32d44dff0888932635f752e4f5d791",
    ),
    "dbt5k.csv": (
        CKAN + "23a51913-c5ad-4612-9b9b-45a77f56bc8c/resource/"
        "db3a63b2-0b28-4226-b5bc-9c8556655ded/download/all_4_metadati_dbt5k.csv",
        "2b329e71ea5c0cab27766c382fc399603e0a640384709840103bc54c7f3c8299",
    ),
    "strategic.csv": (
        CKAN + "69c4ffc2-dff5-40cd-9f6f-f98521d138f5/resource/"
        "b2eb27f4-ba5f-4015-b6fb-5defb0903d5f/download/edifici_strategici.csv",
        "2998c636f1ca94c1bfd2634c11b3f6d24c23a4dc085e04b8d147e7d33c47a9a9",
    ),
}


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def acquire(folder, name):
    url, expected = INPUTS[name]
    target = folder / name
    if not target.exists():
        with tempfile.TemporaryDirectory(dir=folder) as temp:
            path = Path(temp) / name
            with urlopen(url, timeout=180) as src, path.open("wb") as dst:
                shutil.copyfileobj(src, dst)
            if digest(path) != expected:
                raise ValueError(
                    f"{name}: regional release changed, review before import"
                )
            path.replace(target)
    if digest(target) != expected:
        raise ValueError(f"{name}: invalid cache")
    return target


def check_index():
    """An ArcGIS error can also arrive as HTTP 200."""
    with urlopen(INDEX, timeout=30) as response:
        payload = json.load(response)
    if payload.get("status") == "error" or "error" in payload:
        raise ValueError(payload.get("messages") or payload["error"])
    if not payload.get("layers"):
        raise ValueError("No map layers")
    return payload["layers"]


def read_table(path):
    with path.open(encoding="cp1252", newline="") as stream:
        return list(csv.reader(stream, delimiter=";"))[1:]


def audit(base, folder):
    folder.mkdir(exist_ok=True, parents=True)
    if folder.resolve().is_relative_to(base.resolve()):
        raise ValueError("Keep regional files outside the public directory")
    archive = acquire(folder, "idr.zip")
    city = gpd.read_file(base / "boundary.geojson").to_crs(32633).geometry.item()
    source = gpd.read_file(archive, bbox=city.bounds, fid_as_index=True)
    if source.crs.to_epsg() != 32633 or source.has_z.any():
        raise ValueError("Check regional CRS and dimensions")
    local = source.clip(city).sort_index()
    if local.empty or not local.is_valid.all() or not (local.length > 0).all():
        raise ValueError("Check clipped lines")
    local.index.name = "source_fid"
    regional = shapely.union_all(local.geometry)
    routes = gpd.read_file(base / "routes.geojson").to_crs(32633)
    lines = routes[routes.waterway.notna()]
    osm = shapely.union_all(lines.geometry)
    if osm.is_empty or not osm.length:
        raise ValueError("Missing OSM waterways")
    summary = {
        "inputs": {
            name: {"url": url, "sha256": sha} for name, (url, sha) in INPUTS.items()
        },
        "boundary_sha256": digest(base / "boundary.geojson"),
        "osm_sha256": digest(base / "routes.geojson"),
        "regional_rows": pyogrio.read_info(archive)["features"],
        "clipped_rows": len(local),
        "named_rows": int(local.NOME.notna().sum()),
        "clipped_sum_m": round(local.length.sum(), 2),
        "regional_union_m": round(regional.length, 2),
        "osm_rows": len(lines),
        "osm_union_m": round(osm.length, 2),
        "proximity_only_m": {},
    }
    for distance in (5, 10, 20):
        summary["proximity_only_m"][distance] = {
            "region_inside_osm_buffer": round(
                regional.intersection(osm.buffer(distance)).length, 2
            ),
            "osm_inside_region_buffer": round(
                osm.intersection(regional.buffer(distance)).length, 2
            ),
        }
    provinces = read_table(acquire(folder, "dbt5k.csv"))
    sites = read_table(acquire(folder, "strategic.csv"))
    refs = [row for row in sites if row[1].strip().upper() == "LAMEZIA TERME"]
    summary.update(
        province_rows=len(provinces),
        strategic_rows=len(sites),
        city_reference_rows=len(refs),
        city_reference_fields=sum(bool(v.strip()) for row in refs for v in row[2:]),
    )
    with tempfile.TemporaryDirectory(dir=folder) as temp:
        out = Path(temp) / "hydro.parquet"
        report = Path(temp) / "dbt-qa.json"
        local.to_parquet(out, index=True)
        report.write_text(json.dumps(summary, indent=2) + "\n")
        out.replace(folder / out.name)
        report.replace(folder / report.name)
    return summary


if __name__ == "__main__":
    if sys.argv[1:] == ["--check-index"]:
        print(check_index())
    else:
        print(audit(*map(Path, sys.argv[1:])))
