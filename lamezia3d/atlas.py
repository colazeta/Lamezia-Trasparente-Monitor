"""Read-only reconciliation with ’a Lumera's existing municipal plastico (#2606)."""

import gzip
import hashlib
import json
import sys
from pathlib import Path

import geopandas as gpd
import pandas as pd
import shapely

from buildings import compare

ROOT = Path(__file__).resolve().parents[1]
ATLAS = ROOT / "artifacts/lamezia-trasparente/public/plastico"
X, Y = 614038.72, 4314616.43


def ring(coords):
    return [(X + east, Y - south) for east, south in coords]


def polygon(coords, holes=()):
    return shapely.Polygon(ring(coords), [ring(h) for h in holes])


def reconcile(out):
    audit = json.loads((ATLAS / "audit.json").read_text())
    raw = (ATLAS / "city.json.gz").read_bytes()
    if hashlib.sha256(raw).hexdigest() != audit["sha256"]:
        raise ValueError("Run scripts/territorio/plastico/check.py before comparison")
    city = json.loads(gzip.decompress(raw))
    features = [f for f in city["features"] if f[0] == "b"]
    osm = gpd.GeoDataFrame(
        [
            {"id": f[1], "signed_height": f[5], "geometry": polygon(f[2], f[6])}
            for f in features
        ],
        crs=32633,
    )
    candidates = json.loads(
        gzip.decompress((ATLAS / "candidates.json.gz").read_bytes())
    )
    if candidates["city"] != audit["sha256"]:
        raise ValueError("Inconsistent comparison edition")
    ms = gpd.GeoDataFrame(
        [
            {"id": str(f[0]), "geometry": polygon(f[1])}
            for f in candidates["candidates"]
        ],
        crs=32633,
    )
    eu = gpd.read_parquet(out / "inventory.parquet")
    boundary = gpd.read_file(out / "boundary.geojson").to_crs(32633).geometry.item()
    previous = polygon(city["boundary"])
    report = {
        "osm": audit["osm"],
        "sha256": audit["sha256"],
        "difference_m2": previous.symmetric_difference(boundary).area,
        "osm_height": int((osm.signed_height > 0).sum()),
        "osm_conventional": int((osm.signed_height < 0).sum()),
    }
    for key, source in [("osm", osm), ("ms_row", ms)]:
        if not source.is_valid.all():
            raise ValueError("Check original polygons")
        # Preserve multipart IDs by dissolving only parts with the same source ID.
        parts = source[["id", "geometry"]].dissolve(by="id", as_index=False)
        pairs = compare(eu, parts).rename(
            columns={"microsoft": key, "degree_microsoft": "degree_" + key}
        )
        pairs.to_csv(out / f"atlas-{key}.csv", index=False)
        report["comparison_" + key] = {
            "objects": len(parts),
            "matched": pairs[key].nunique(),
            "pairs": len(pairs),
            "proposals": int(pairs.proposal.sum()),
        }
    # Map point assignments to both grids without equating their cells.
    points = eu.representative_point()
    cells = {
        (x, y): f"{chr(74 + x // 1000)}{7 + y // 1000:02}" for x, y, *_ in audit["grid"]
    }
    eu["atlas"] = [
        cells.get((int((x - X) // 1000) * 1000, int((Y - y) // 1000) * 1000))
        if previous.covers(p)
        else None
        for x, y, p in zip(points.x, points.y, points)
    ]
    eu[["id", "tile", "atlas"]].to_csv(out / "atlas-grid.csv", index=False)
    report["grid_links"] = int(eu.atlas.notna().sum())
    registry = (ROOT / "lib/civic-atlas/src/geo-data.generated.ts").read_text()
    table = (
        registry.split("export const locations:", 1)[1]
        .split("= {", 1)[1]
        .split("};", 1)[0]
    )
    names = {
        k: v[0] for k, v in json.loads("{" + table.rstrip().rstrip(",") + "}").items()
    }
    sections = pd.read_csv(out / "sections.csv", dtype={"loc21": str, "section": str})
    totals = (
        sections.groupby("loc21", dropna=False)[["candidates", "volumes"]]
        .sum()
        .reset_index()
    )
    totals["name"] = totals.loc21.map(names)
    report["unnamed_codes"] = totals.loc[totals.name.isna(), "loc21"].tolist()
    totals.to_csv(out / "locations.csv", index=False)
    (out / "atlas-qa.json").write_text(json.dumps(report, indent=2))
    print(report)


if __name__ == "__main__":
    reconcile(Path(sys.argv[1]))
