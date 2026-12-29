"""Public catalog inventory only. Granule envelopes are not LiDAR returns."""

import hashlib
import itertools
import json
import sys
import tempfile
from pathlib import Path
from urllib.request import urlopen

import geopandas as gpd
from pyproj import Geod
from shapely import Polygon, box

CATALOG = (
    "https://www.dati.gov.it/opendata/api/3/action/package_search?q=lidar%20calabria"
)
CMR = "https://cmr.earthdata.nasa.gov/search/granules.json"
BBOX = "16.21382,38.84823,16.36796,39.02426"
GEO = Geod(ellps="sphere")


def acquire(cache, name, url, logs):
    path = cache / name
    if path.exists():
        raw = path.read_bytes()
    else:
        with urlopen(url, timeout=60) as response:
            raw = response.read()
            if response.headers.get("CMR-Timed-Out", "").lower() == "true":
                raise ValueError("Partial CMR response")
            if "CMR-Hits" in response.headers and int(
                response.headers["CMR-Hits"]
            ) != len(json.loads(raw)["feed"]["entry"]):
                raise ValueError("Multiple CMR pages, add pagination")
        json.loads(raw)
        with path.open("xb") as stream:
            stream.write(raw)
    logs[name] = {"url": url, "sha256": hashlib.sha256(raw).hexdigest()}
    return json.loads(raw)


def envelope(ring):
    coords = list(map(float, ring.split()))
    points = list(zip(coords[1::2], coords[::2]))
    if points[0] != points[-1]:
        points.append(points[0])
    dense = []
    for a, b in itertools.pairwise(points):
        dense.append(a)
        steps = int(GEO.inv(*a, *b)[2] / 5000)
        if steps:
            dense.extend(GEO.npts(*a, *b, steps))
    return Polygon(dense)


def inventory(boundary, cache):
    cache.mkdir(parents=True, exist_ok=True)
    city = gpd.read_file(boundary).to_crs(4326).geometry.item()
    if not box(*map(float, BBOX.split(","))).covers(city):
        raise ValueError("Adjust bounding box and use fresh cache")
    logs = {}
    national = acquire(cache, "opendata", CATALOG, logs)["result"]
    if len(national["results"]) != national["count"]:
        raise ValueError("Paginate national catalog")
    records = []
    for item in national["results"]:
        extra = {entry["key"]: entry["value"] for entry in item["extras"]}
        records.append(
            {
                "title": item["title"],
                "license": item["license_title"],
                "coverage": item["notes"],
                "period": json.loads(extra["temporal_coverage"]),
                "publisher": item.get("holder_name"),
                "spatial_uri": extra["spatial_uri"],
                "resources": [link["url"] for link in item["resources"]],
            }
        )
    summary = {}
    candidates = []
    for product in ("GEDI02_A", "GEDI02_B", "ATL08"):
        url = f"{CMR}?short_name={product}&bounding_box={BBOX}&page_size=2000"
        feed = acquire(cache, product + ".all", url, logs)["feed"]
        for item in feed["entry"]:
            collection = item["collection_concept_id"]
            counts = summary.setdefault(
                collection,
                {"product": product, "bbox": 0, "intersects": 0, "review": 0},
            )
            counts["bbox"] += 1
            shape = None
            if len(item["polygons"]) == 1 and len(item["polygons"][0]) == 1:
                shape = envelope(item["polygons"][0][0])
            hit = (
                None if shape is None or not shape.is_valid else shape.intersects(city)
            )
            counts["review"] += hit is None
            counts["intersects"] += hit is True
            candidates.append(
                {
                    "collection": collection,
                    "id": item["id"],
                    "title": item["title"],
                    "start": item["time_start"],
                    "end": item["time_end"],
                    "nominal_intersection": hit,
                }
            )
    if len({c["id"] for c in candidates}) != len(candidates):
        raise ValueError("Duplicate granule ID")
    report = {
        "sources": logs,
        "collections": summary,
        "national": records,
        "candidates": candidates,
        "verified_returns": None,
    }
    with tempfile.TemporaryDirectory(dir=cache) as tmp:
        result = Path(tmp) / "lidar-index.json"
        result.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
        result.replace(cache / result.name)
    print(summary)


if __name__ == "__main__":
    inventory(*map(Path, sys.argv[1:]))
