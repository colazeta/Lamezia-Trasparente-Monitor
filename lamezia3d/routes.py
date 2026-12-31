"""Separate ODbL linework, no elevation or routing assumptions."""

import hashlib
import json
import sys
import tempfile
from pathlib import Path
from urllib.parse import quote, urlencode
from urllib.request import urlopen

import geopandas as gpd
from shapely import LineString, MultiLineString

QUERY = (
    '[out:json][timeout:45];way[~"^(highway|waterway|railway)$"~"."]'
    "(38.84,16.20,39.04,16.38);out geom;"
)
URL = "https://overpass.private.coffee/api/interpreter?" + urlencode(
    {"data": QUERY}, quote_via=quote
)
KINDS = ("highway", "railway", "waterway")
FIELDS = KINDS + ("name", "bridge", "tunnel", "layer", "area")


def lines(geom):
    if geom.is_empty:
        return
    if geom.geom_type == "LineString":
        yield geom
    elif hasattr(geom, "geoms"):
        for part in geom.geoms:
            yield from lines(part)


def build(cache, out):
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        if cache.exists():
            raw = cache.read_bytes()
        else:
            with urlopen(URL, timeout=90) as response:
                raw = response.read()
        data = json.loads(raw)
        if "remark" in data or not data["elements"]:
            raise ValueError(data.get("remark", "Empty response"))
        polygon = gpd.read_file(out / "boundary.geojson").to_crs(4326).geometry.item()
        rows = []
        for way in data["elements"]:
            line = LineString([(p["lon"], p["lat"]) for p in way["geometry"]])
            parts = list(lines(line.intersection(polygon)))
            if parts:
                tags = {key: way["tags"].get(key) for key in FIELDS}
                rows.append(
                    dict(
                        osm_id=f"way/{way['id']}",
                        **tags,
                        geometry=parts[0]
                        if len(parts) == 1
                        else MultiLineString(parts),
                    )
                )
        layer = gpd.GeoDataFrame(rows, crs=4326)
        counts = {key: int(layer[key].count()) for key in KINDS}
        if not (
            all(counts.values()) and layer.osm_id.is_unique and layer.is_valid.all()
        ):
            raise ValueError("Check clipped OSM data")
        report = {
            "source": URL,
            "attribution": "© OpenStreetMap contributors",
            "license": "https://www.openstreetmap.org/copyright",
            "sha256": hashlib.sha256(raw).hexdigest(),
            "timestamp": data["osm3s"]["timestamp_osm_base"],
            "received": len(data["elements"]),
            "clipped": len(layer),
            "counts": counts,
        }
        output = Path(tmp) / "routes.geojson"
        layer.to_file(output, driver="GeoJSON")
        qa = Path(tmp) / "routes-qa.json"
        qa.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n")
        if not cache.exists():
            with cache.open("xb") as file:
                file.write(raw)
        output.replace(out / output.name)
        qa.replace(out / qa.name)
        print(report)


if __name__ == "__main__":
    build(*map(Path, sys.argv[1:]))
