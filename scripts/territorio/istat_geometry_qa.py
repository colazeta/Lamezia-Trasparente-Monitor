"""Check the ISTAT web layer, or generalise a filtered *unsimplified* candidate.

The census materialiser owns identifiers, statistical joins, areas and metadata.
Run this after filtering to Comune 079160 and excluding fictitious sections,
before writing any processed output. Requires Shapely >= 2.1 / GEOS >= 3.12
and, for generation only, pyproj. Only a repeated ring vertex can be re-noded, with identical boundary and area.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import sys
from pathlib import Path

import shapely as sh
from shapely.geometry import mapping, shape

KEY = "sezione_censimento_id"
COUNT = 317
# Conservative display-only tolerances. Never substitute web areas for the raw ones.
TOLERANCES_M = (2, 1, 0)
MAX_CHANGE = 0.005


def geometries(collection):
    """Check CRS, identifiers, closed rings and coordinate domain before GEOS."""
    if collection.get("type") != "FeatureCollection":
        raise ValueError("Expected a GeoJSON FeatureCollection")
    crs = collection.get("crs")
    if crs is not None and crs.get("properties", {}).get("name") not in (
        "EPSG:4326", "urn:ogc:def:crs:EPSG::4326", "urn:ogc:def:crs:OGC:1.3:CRS84"
    ):
        raise ValueError("Expected WGS84 longitude, latitude")
    records = {}
    for feature in collection["features"]:
        prop, geo = feature["properties"], feature["geometry"]
        key = prop[KEY]
        if (feature.get("type") != "Feature" or prop.get("istat_municipal_code") != "079160"
                or not isinstance(key, str) or not re.fullmatch(r"079160(?!888888|999999)[0-9]{7}", key)
                or key in records):
            raise ValueError(f"Unexpected or duplicate census section {key}")
        if not geo or geo["type"] not in ("Polygon", "MultiPolygon"):
            raise ValueError(f"{key}: expected Polygon or MultiPolygon")
        polygons = [geo["coordinates"]] if geo["type"] == "Polygon" else geo["coordinates"]
        if not polygons or not all(polygons):
            raise ValueError(f"{key}: empty polygon")
        for polygon in polygons:
            for ring in polygon:
                if len(ring) < 4 or ring[0] != ring[-1]:
                    raise ValueError(f"{key}: short or open ring")
                for lon, lat in ring:
                    if not (math.isfinite(lon) and math.isfinite(lat) and 16 < lon < 17 and 38.5 < lat < 39.5):
                        raise ValueError(f"{key}: expected WGS84 coordinates near Lamezia Terme")
        records[key] = shape(geo)
    if len(records) != COUNT:
        raise ValueError(f"Expected {COUNT} ordinary sections, got {len(records)}")
    return records


def audit(records):
    """Measure positive-area overlaps only between individually valid polygons."""
    invalid = {k: sh.is_valid_reason(g) for k, g in records.items() if not g.is_valid}
    valid = [g for k, g in records.items() if k not in invalid]
    keys = [k for k in records if k not in invalid]
    index = sh.STRtree(valid)
    overlaps = []
    for i, g in enumerate(valid):
        for j in index.query(g, predicate="intersects"):
            if i < j and g.intersection(valid[j]).area > 1e-14:
                overlaps.append((keys[i], keys[j]))
    coverage_ok = not invalid and bool(sh.coverage_is_valid(valid))
    return {
        "count": len(records), "invalid": invalid, "coverageValid": coverage_ok,
        "validPairsOverlappingAbove1eMinus14Deg2": len(overlaps),
        "validSectionsInOverlap": len({k for pair in overlaps for k in pair}),
        "overlapExamples": sorted(overlaps)[:5],
    }


def generalise(records):
    """Simplify shared edges once in UTM 33N. Recheck the serialised coordinates."""
    from pyproj import Transformer
    records = dict(records)
    repairs = {}
    for key, polygon in records.items():
        if polygon.is_valid:
            continue
        reason = sh.is_valid_reason(polygon)
        if not reason.startswith("Ring Self-intersection"):
            raise ValueError(f"{key}: {reason}")
        revised = sh.make_valid(polygon, method="linework")
        if (revised.geom_type != polygon.geom_type or not revised.is_valid
                or not math.isclose(revised.area, polygon.area, rel_tol=1e-12)
                or not polygon.boundary.equals(revised.boundary)):
            raise ValueError(f"{key}: repair would change the boundary or area")
        repairs[key] = reason
        records[key] = revised
    if not audit(records)["coverageValid"]:
        raise ValueError("Raw sections do not form a valid coverage. Inspect the source.")
    src = list(records.values())
    forward = Transformer.from_crs(4326, 32633, always_xy=True).transform
    inverse = Transformer.from_crs(32633, 4326, always_xy=True).transform
    projected = sh.transform(src, forward, interleaved=False)
    if not sh.is_valid(projected).all() or not sh.coverage_is_valid(projected):
        raise ValueError("Invalid coverage after projection")
    for tolerance in TOLERANCES_M:
        try:
            if tolerance:
                polygons = sh.coverage_simplify(projected, tolerance, simplify_boundary=False)
                coords = sh.transform(polygons, inverse, interleaved=False)
                # Round only the display geometries. Do not repair collapsed rings.
                candidate = [shape(mapping(g)) for g in sh.set_precision(coords, 1e-7, mode="pointwise")]
            else:
                candidate = src
            if (not sh.is_valid(candidate).all() or sh.is_empty(candidate).any()
                    or not sh.coverage_is_valid(candidate)):
                continue
            if any(a.geom_type != b.geom_type or sh.get_num_geometries(a) != sh.get_num_geometries(b)
                   for a, b in zip(src, candidate)):
                continue
            web = sh.transform(candidate, forward, interleaved=False)
            if not sh.is_valid(web).all() or not sh.coverage_is_valid(web):
                continue
            change = max(a.symmetric_difference(b).area / a.area for a, b in zip(projected, web))
            if change <= MAX_CHANGE:
                return dict(zip(records, candidate)), {
                    "sourceRingRepairsWithSameBoundary": repairs,
                    "projection": "EPSG:32633",
                    "shapely": sh.__version__,
                    "geos": sh.geos_version_string,
                    "coverageValid": True,
                    "method": "coverage_simplify" if tolerance else "original",
                    "toleranceMetres": tolerance, "precisionDecimals": 7 if tolerance else None,
                    "maxRelativeSymmetricDifference": change,
                }
        except sh.errors.GEOSException:
            continue
    raise ValueError("No candidate passed the topology and shape checks")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, help="GeoJSON with 317 ordinary census sections")
    parser.add_argument("--generalise", type=Path, metavar="NEW_FILE",
                        help="Generate display geometries from filtered, original WGS84 data only")
    args = parser.parse_args()
    data = args.input.read_bytes()
    collection = json.loads(data)
    original = geometries(collection)
    report = audit(original)
    report["inputSHA256"] = hashlib.sha256(data).hexdigest()
    if args.generalise:
        if "metadata" in collection:
            raise ValueError("Expected unsimplified staging features before publication metadata")
        candidate, method = generalise(original)
        for feature in collection["features"]:
            feature["geometry"] = mapping(candidate[feature["properties"][KEY]])
        collection["webGeometry"] = method
        payload = json.dumps(collection, allow_nan=False, separators=(",", ":")).encode()
        final = geometries(json.loads(payload))
        if list(final) != list(original) or not audit(final)["coverageValid"]:
            raise ValueError("Candidate failed final validation")
        with args.generalise.open("xb") as file:
            file.write(payload)
        report["candidate"] = method
        report["outputSHA256"] = hashlib.sha256(payload).hexdigest()
    print(json.dumps(report, indent=2))
    return 0 if args.generalise or report["coverageValid"] else 1


if __name__ == "__main__":
    if not hasattr(sh, "coverage_is_valid") or sh.geos_version < (3, 12):
        sys.exit("Shapely >= 2.1 and GEOS >= 3.12 required")
    try:
        sys.exit(main())
    except (ValueError, KeyError, TypeError, OSError, sh.errors.GEOSException) as exc:
        sys.exit(f"ISTAT geometry check failed: {exc}")
