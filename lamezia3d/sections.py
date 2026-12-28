"""One-to-one links to statistical sections only when spatially unambiguous."""

import json
import sys
from pathlib import Path

import geopandas as gpd

ATLAS = (
    Path(__file__).resolve().parents[1]
    / "data/processed/territorio/istat_sezioni_censimento_lamezia.geojson"
)


def summarize(root):
    features = json.loads(ATLAS.read_text())["features"]
    for f in features:
        props = f["properties"]
        f["properties"] = {
            "section": props["sezione_censimento_id"],
            "loc21": (props.get("istat_location_2021") or {}).get("loc21_id"),
        }
    zones = gpd.GeoDataFrame.from_features(features, crs=4326).to_crs(32633)
    b = gpd.read_parquet(root / "inventory.parquet")
    b.geometry = b.representative_point()
    matched = b.sjoin(zones, how="left", predicate="within")
    unique = matched[~matched.id.duplicated(keep=False) & matched.section.notna()]
    total = unique.groupby("section").agg(
        candidates=("id", "size"), volumes=("volume", "sum")
    )
    summary = zones[["section", "loc21"]].join(total, on="section")
    assert summary.section.is_unique
    summary[["candidates", "volumes"]] = (
        summary[["candidates", "volumes"]].fillna(0).astype(int)
    )
    summary.to_csv(root / "sections.csv", index=False)
    unique[["id", "section", "loc21"]].to_csv(root / "links.csv", index=False)
    print(len(zones), len(unique), len(b) - len(unique))


if __name__ == "__main__":
    summarize(Path(sys.argv[1]))
