"""Draw src/assets/lamezia-sezioni.svg from the ISTAT 2021 census sections.

Decorative outline for the home page. Points are snapped to a coarse grid, so
the drawing must not be used for measurements. Run from the repository root.
"""
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SOURCE = ROOT / "data/processed/territorio/istat_sezioni_censimento_lamezia.geojson"
TARGET = ROOT / "artifacts/lamezia-trasparente/src/assets/lamezia-sezioni.svg"
WIDTH = 600

rings = []
for feature in json.loads(SOURCE.read_text())["features"]:
    geometry = feature["geometry"]
    polygons = geometry["coordinates"]
    if geometry["type"] == "Polygon":
        polygons = [polygons]
    rings += [ring for polygon in polygons for ring in polygon]
lon = [p[0] for ring in rings for p in ring]
lat = [p[1] for ring in rings for p in ring]
left, top = min(lon), max(lat)
shrink = math.cos(math.radians((min(lat) + top) / 2))
scale = WIDTH / ((max(lon) - left) * shrink)
height = round((top - min(lat)) * scale)

path = ""
for ring in rings:
    points = []
    for x, y, *_ in ring:
        point = (round((x - left) * shrink * scale), round((top - y) * scale))
        if not points or points[-1] != point:
            points.append(point)
    kept = points[:1]
    for (cx, cy), (nx, ny) in zip(points[1:], points[2:]):
        px, py = kept[-1]
        if (cx - px) * (ny - cy) != (cy - py) * (nx - cx):
            kept.append((cx, cy))
    if len(kept) < 3:
        continue
    path += f"M{kept[0][0]} {kept[0][1]}"
    path += "".join(f"l{b[0] - a[0]} {b[1] - a[1]}" for a, b in zip(kept, kept[1:]))
    path += "z"

TARGET.write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 {WIDTH + 8} {height + 8}">'
    f'<path d="{path}" fill="#8ec5ff" fill-opacity=".07" stroke="#9fcfff" '
    'stroke-width=".9" stroke-linejoin="round"/></svg>\n'
)
