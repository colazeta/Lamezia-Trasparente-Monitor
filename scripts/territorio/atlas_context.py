"""Generate the lightweight ISTAT backdrop around Lamezia. No network access."""
import argparse
import csv
import hashlib
import io
import json
import tempfile
import zipfile
from itertools import combinations
from pathlib import Path

import numpy as np
import shapely as sh
from shapely.geometry import mapping, shape

from atlas_places import DIGEST, SOURCE, TOWN

TARGET = Path(__file__).resolve().parents[2] / "artifacts/lamezia-trasparente/src/data/atlas-context.json"
LOCAL_RADIUS = 10_000


def load(path):
    if hashlib.sha256(path.read_bytes()).hexdigest() != DIGEST:
        raise ValueError("Unverified ISTAT edition")
    import pyogrio
    meta, _, wkb, fields = pyogrio.raw.read(
        f"/vsizip/{path.resolve()}/SHP/R18_21_WGS84.shp",
        columns=["PRO_COM", "SEZ21", "LOC21_ID"],
    )
    if meta["crs"] != "EPSG:32632" or len(wkb) != 29_875:
        raise ValueError("Unexpected coverage or coordinate system")
    records = dict(zip(meta["fields"], fields))
    sections = sh.from_wkb(wkb)
    # Pinched rings may be re-noded only where the boundary remains identical.
    invalid = ~sh.is_valid(sections)
    repaired = sh.make_valid(sections[invalid])
    if not (sh.equals(sh.boundary(repaired), sh.boundary(sections[invalid])).all()
            and np.allclose(sh.area(repaired), sh.area(sections[invalid]), rtol=1e-12)):
        raise ValueError("Repair would alter an ISTAT section")
    sections[invalid] = repaired
    # Keep every footprint, including the small 8888888 polygons, to avoid
    # artificial holes in the dissolved land. Never use them for place anchors.
    com = records["PRO_COM"]
    towns = {code: sh.coverage_union_all(sections[code == com]) for code in np.unique(com)}
    if (len(towns) != 404 or not sh.is_valid(list(towns.values())).all()
            or not sh.coverage_is_valid(list(towns.values()))):
        raise ValueError("Unexpected municipal coverage")
    return towns, records, sections


def land_shape(towns):
    """Retain the complete coast near the municipality, generalise at distance."""
    region = sh.coverage_union_all(list(towns.values()))
    town = towns[int(TOWN)]
    _, south, _, north = town.bounds
    polygons = []
    for polygon in sh.get_parts(region):
        if not polygon.intersects(town):
            polygons.append(polygon.simplify(50))
            continue
        coords = sh.get_coordinates(polygon.exterior)[:-1]
        x, y = coords.T
        local = (x < town.centroid.x) & (y > south - LOCAL_RADIUS) & (y < north + LOCAL_RADIUS)
        starts = np.flatnonzero(local & ~np.roll(local, 1))
        if len(starts) != 1 or polygon.interiors:
            raise ValueError("Unexpected coastline topology")
        ring = np.roll(coords, -starts[0], axis=0)
        split = local.sum()
        distant = sh.LineString(np.vstack([ring[split - 1:], ring[0]])).simplify(50)
        polygons.append(sh.Polygon(np.vstack([ring[:split - 1], sh.get_coordinates(distant)])))
    land = sh.MultiPolygon(polygons)
    if not land.is_valid or land.symmetric_difference(region).area / region.area > 0.002:
        raise ValueError("Excessive change in the regional outline")
    return land


def borders(nearby):
    # Draw only lines shared by two other municipalities. The app already
    # has its own layer for Lamezia, and a coastline is not a shared border.
    segments = []
    for left, right in combinations(nearby.values(), 2):
        if left.envelope.intersects(right.envelope):
            segments.extend(g for g in sh.get_parts(left.intersection(right))
                            if g.geom_type == "LineString")
    return sh.line_merge(sh.MultiLineString(segments)).simplify(45)


def place_labels(path, nearby, town, records, sections, project):
    with zipfile.ZipFile(path) as archive:
        text = archive.read("TAB/LOC_R18_21.csv").decode("utf-16")
    points = {}
    for row in csv.DictReader(io.StringIO(text), delimiter="\t"):
        code = int(row["PRO_COM"])
        if code not in nearby or row["CENTRO_CL"] != "1":
            continue
        if code in points or not row["NOME"].strip():
            raise ValueError(f"Duplicated or missing settlement name for {code}")
        selected = ((records["PRO_COM"] == code) & (records["SEZ21"] < 8_888_880)
                    & (records["LOC21_ID"] == int(row["LOC21_ID"])))
        area = sh.coverage_union_all(sections[selected])
        anchor = max(sh.get_parts(area), key=lambda g: g.area).representative_point()
        point = project(anchor)
        if not project(area).contains(point):
            raise ValueError(f"Anchor outside settlement {code}")
        points[code] = (anchor.distance(town.centroid), {
            "name": row["NOME"].strip(), "lon": point.x, "lat": point.y,
        })
    if points.keys() != nearby.keys():
        raise ValueError("A nearby municipality is missing its label")
    return [label for _, label in sorted(points.values(), key=lambda x: x[0])]


def validate(data):
    land, lines = shape(data["land"]), shape(data["borders"])
    if (land.geom_type != "MultiPolygon" or len(land.geoms) != 5 or not land.is_valid
            or not land.contains(sh.Point(16.3, 38.96)) or land.covers(sh.Point(16.15, 38.90))
            or lines.geom_type != "MultiLineString" or lines.is_empty or not lines.is_simple
            or not lines.is_valid or not land.covers(lines)):
        raise ValueError("Invalid map backdrop")
    names = {p["name"] for p in data["labels"]}
    if (len(data["labels"]) != 41 or len(names) != 41 or "Nicastro-Sambiase" in names
            or not all(land.contains(sh.Point(p["lon"], p["lat"])) for p in data["labels"])):
        raise ValueError("Invalid external labels")


def build(path):
    towns, records, sections = load(path)
    from pyproj import Transformer
    transform = Transformer.from_crs(32632, 4326, always_xy=True).transform

    def project(geom):
        return sh.set_precision(sh.transform(geom, transform, interleaved=False),
                                1e-6, mode="pointwise")

    town = towns[int(TOWN)]
    nearby = {k: g for k, g in towns.items() if k != int(TOWN) and sh.dwithin(g, town, LOCAL_RADIUS)}
    data = {
        "source": "ISTAT · Basi territoriali 2021, Calabria",
        "sourceUrl": SOURCE, "archiveSha256": DIGEST,
        "licence": "CC BY 4.0", "licenceUrl": "https://creativecommons.org/licenses/by/4.0/",
        "land": mapping(sh.orient_polygons(project(land_shape(towns)))),
        "borders": mapping(project(borders(nearby))),
        "labels": place_labels(path, nearby, town, records, sections, project),
    }
    output = (json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n").encode()
    validate(json.loads(output))
    if len(output) > 100_000:
        raise ValueError("Backdrop exceeds 100 kB")
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    output = build(args.archive)
    if args.write:
        with tempfile.NamedTemporaryFile(dir=TARGET.parent, delete=False) as tmp:
            tmp.write(output)
        Path(tmp.name).chmod(0o644)
        Path(tmp.name).replace(TARGET)
    elif not TARGET.exists() or TARGET.read_bytes() != output:
        raise SystemExit("Local backdrop differs from the verified edition")
    print(f"Calabria · 41 località esterne · {len(output)} byte")


if __name__ == "__main__":
    main()
