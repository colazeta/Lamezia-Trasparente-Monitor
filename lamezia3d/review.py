"""Cross-reference terrain exceptions, OSM alternatives and Microsoft components."""

import sys
from pathlib import Path

import geopandas as gpd
import pandas as pd
from pyproj import Transformer
from shapely import Point


def summarize(previous, current, reconciliation):
    b = gpd.read_parquet(current / "inventory.parquet")
    original = gpd.read_parquet(previous / "inventory.parquet")
    if not b[["id", "base", "height", "geometry"]].equals(
        original[["id", "base", "height", "geometry"]]
    ):
        raise ValueError("Changed original inventory or height")
    points = b.representative_point()
    crs = Transformer.from_crs(4326, 32633, always_xy=True)
    b["adapted"] = b.foundation == "adapted"
    b["review"] = ~b.foundation.isin(["within", "adapted", "footprint"])
    b = b.merge(
        pd.read_csv(current / "contact.csv")[
            ["id", "priority", "before_vertices_m", "after_sample_m"]
        ],
        on="id",
        how="left",
        validate="1:1",
    )
    b["priority"] = b.priority.eq(True)
    b["solved"] = b.adapted & b.priority
    b = b.merge(
        pd.read_csv(reconciliation / "eubucco.csv")[
            ["id", "component", "decision", "relation"]
        ],
        validate="1:1",
        on="id",
        how="left",
    )
    if b.component.isna().any():
        raise ValueError("Incomplete reconciliation")
    osm = pd.read_csv(previous / "atlas-osm.csv")
    osm = osm[osm.proposal].set_index("eubucco").osm
    b["osm_proposal"] = b.id.map(osm)
    b["high_ms"] = b.decision.str.startswith("high_")
    b["both"] = b.high_ms & b.osm_proposal.notna()
    fields = ["volume", "priority", "solved", "adapted", "review", "high_ms", "both"]

    def counts(group):
        return {"candidates": len(group), **group[fields].sum().astype(int).to_dict()}

    lab = pd.read_json(current / "index.json", typ="series")["labs"]
    pd.DataFrame(
        [
            {
                "name": item["name"],
                **counts(
                    b[
                        points.distance(Point(*crs.transform(item["lon"], item["lat"])))
                        <= item["radius"]
                    ]
                ),
            }
            for item in lab
        ]
    ).to_csv(current / "labs.csv", index=False)
    grid = pd.read_json(current / "index.json", typ="series")["tiles"]
    pd.DataFrame(
        [{"tile": t["id"], **counts(b[b.tile == t["id"]])} for t in grid]
    ).to_csv(current / "tiles.csv", index=False)
    b = b.merge(
        pd.read_csv(previous / "links.csv", dtype=str),
        how="left",
        on="id",
        validate="1:1",
    )
    names = pd.read_csv(previous / "locations.csv", dtype=str).set_index("loc21").name
    b["locality"] = b.loc21.map(names)
    areas = b.groupby(["loc21", "locality"], dropna=False)
    totals = areas[fields].sum()
    totals.insert(0, "candidates", areas.size())
    totals.to_csv(current / "locations.csv")
    cols = [
        "id",
        "tile",
        "foundation",
        "priority",
        "before_vertices_m",
        "after_sample_m",
        "component",
        "relation",
        "decision",
        "osm_proposal",
        "section",
        "loc21",
        "locality",
    ]
    b[cols].to_csv(current / "review.csv", index=False)
    b[b.review][cols + ["geometry"]].to_crs(4326).to_file(
        current / "exceptions.geojson"
    )
    print(counts(b))


if __name__ == "__main__":
    summarize(*map(Path, sys.argv[1:]))
