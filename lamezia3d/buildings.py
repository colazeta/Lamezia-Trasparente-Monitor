"""Reproducible municipal extraction and comparison, without automatic geometry fusion."""

import gzip
import hashlib
import json
import sys
import urllib.request
from pathlib import Path
from tempfile import NamedTemporaryFile, TemporaryDirectory

import geopandas as gpd
import pandas as pd
import shapely as sh

MS_ROOT = (
    "https://minedbuildings.z5.web.core.windows.net/global-buildings/"
    "2026-02-03/global-buildings.geojsonl/RegionName=Italy/"
)
SOURCES = {
    "calabria.parquet": (
        "https://s3.eubucco.com/eubucco/v0.2/buildings/parquet/nuts_id=ITF6/ITF6.parquet",
        "038b334fd699ff33b47031aad0fb7f843ed23a5d0d434d90757712fc9772675e",
    ),
    "122010132.gz": (
        MS_ROOT
        + "quadkey=122010132/part-00177-4feead82-d499-422b-94cb-c036c212127a.c000.csv.gz",
        "6c0818c55a1d9b309da0dc6511acc1a0a12ed9569b2294d2f902c81d10104be1",
    ),
    "122010133.gz": (
        MS_ROOT
        + "quadkey=122010133/part-00186-4feead82-d499-422b-94cb-c036c212127a.c000.csv.gz",
        "d68e07558ac8229164c381ab5b2390977b2613b78565ed154674e4798f6699ac",
    ),
}


def verify(path, expected):
    with path.open("rb") as stream:
        if hashlib.file_digest(stream, "sha256").hexdigest() != expected:
            raise ValueError(f"Unverified edition: {path}")


def acquire(directory):
    directory.mkdir(exist_ok=True, parents=True)
    for name, (url, expected) in SOURCES.items():
        target = directory / name
        if target.exists():
            verify(target, expected)
            continue
        with NamedTemporaryFile(dir=directory) as temp:
            with urllib.request.urlopen(url, timeout=120) as response:
                while block := response.read(1024 * 1024):
                    temp.write(block)
            temp.flush()
            verify(Path(temp.name), expected)
            # Atomic publication without replacing a concurrent download.
            target.hardlink_to(temp.name)


def extract(regional, boundary):
    city = boundary.to_crs(3035).union_all()
    raw = gpd.read_parquet(regional, bbox=city.bounds)
    if raw.crs.to_epsg() != 3035:
        raise ValueError("Expected EUBUCCO in EPSG:3035")
    frame = raw[raw.representative_point().intersects(city)].copy()
    if frame.empty or not frame.is_valid.all() or not frame.id.is_unique:
        raise ValueError("Check area, geometry validity and identifiers")
    frame["source"] = frame.height_source.astype(str)
    frame["height_raw"] = frame.height
    heights = frame.height.astype(float)
    frame["height"] = heights.where(heights > 0)
    return frame.to_crs(32633).sort_values("id").reset_index(drop=True)


def microsoft(paths, boundary):
    city = boundary.to_crs(4326).union_all()
    sh.prepare(city)
    rows = []
    for path in paths:
        with gzip.open(path) as stream:
            for n, line in enumerate(stream, start=1):
                obj = json.loads(line)
                polygon = sh.from_geojson(json.dumps(obj["geometry"]))
                if city.intersects(polygon.representative_point()):
                    rows.append(
                        {
                            "id": hashlib.sha256(line.strip()).hexdigest(),
                            "tile": Path(path).stem,
                            "line": n,
                            "geometry": polygon,
                            **obj["properties"],
                        }
                    )
    data = gpd.GeoDataFrame(rows, crs=4326).to_crs(32633)
    if not data.id.is_unique or not data.is_valid.all():
        raise ValueError("Check Microsoft records before comparison")
    return data


def compare(eu, ms):
    if eu.crs.to_epsg() != 32633 or eu.crs != ms.crs:
        raise ValueError("Expected EPSG:32633")
    left, right = ms.sindex.query(eu.geometry, predicate="intersects")
    a, b = eu.geometry.array[left], ms.geometry.array[right]
    area = sh.area(sh.intersection(a, b))
    pairs = pd.DataFrame(
        {
            "eubucco": eu.id.to_numpy()[left],
            "microsoft": ms.id.to_numpy()[right],
            "iou": area / (sh.area(a) + sh.area(b) - area),
            "fraction_eu": area / sh.area(a),
            "fraction_ms": area / sh.area(b),
            "area_delta_m2": sh.area(a) - sh.area(b),
            "centroid_m": sh.distance(sh.centroid(a), sh.centroid(b)),
            "hausdorff_m": sh.hausdorff_distance(sh.boundary(a), sh.boundary(b)),
        }
    )
    significant = (pairs.fraction_eu >= 0.1) | (pairs.fraction_ms >= 0.1)
    for key in ["eubucco", "microsoft"]:
        pairs["degree_" + key] = significant.groupby(pairs[key]).transform("sum")
    pairs["proposal"] = (
        (pairs.degree_eubucco == 1)
        & (pairs.degree_microsoft == 1)
        & (pairs.iou >= 0.8)
        & (pairs.centroid_m <= 3)
    )
    return pairs.sort_values(["eubucco", "microsoft"])


def main(regional, output, *tiles):
    output = Path(output)
    boundary = gpd.read_file(output / "boundary.geojson")
    frame = extract(regional, boundary)
    print(
        frame.source.value_counts(),
        frame.height.describe(),
        frame.geometry_source.value_counts().head(3),
    )
    with TemporaryDirectory(dir=output) as temp:
        stage = Path(temp)
        frame.to_parquet(stage / "buildings.parquet")
        if tiles:
            ms = microsoft(tiles, boundary)
            pairs = compare(frame, ms)
            print(len(ms), len(pairs), pairs.proposal.sum(), pairs.eubucco.nunique())
            ms.to_parquet(stage / "microsoft.parquet")
            pairs.to_csv(stage / "comparison.csv", index=False)
        for file in stage.iterdir():
            file.replace(output / file.name)


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--fetch":
        acquire(Path(sys.argv[2]))
    else:
        main(*sys.argv[1:])
