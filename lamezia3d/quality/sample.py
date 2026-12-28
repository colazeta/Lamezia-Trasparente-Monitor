"""Diagnostic sampling, not a population-wide accuracy estimator."""

import hashlib
from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd

root = Path(__file__).resolve().parent
b = gpd.read_parquet(root.parent / "out/inventory.parquet")
q = pd.read_csv(root / "contatto.csv").set_index("id")
b = b.join(q, on="id")
b["zone"] = np.select(
    [b.ground.isna(), b.ground < 20, b.ground < 200],
    ["quota assente", "<20 m", "20–200 m"],
    default="≥200 m",
)
b["contact"] = np.select(
    [
        ~b.volume,
        b.missing_vertices > 0,
        (b.min_base_minus_ground_m < -1) | (b.max_base_minus_ground_m > 1),
    ],
    ["solo sagoma", "bordo incompleto", "scarto >1 m"],
    default="scarto ≤1 m",
)
b["rank"] = b.id.map(lambda i: hashlib.sha256(("LT-2026-" + i).encode()).hexdigest())
b["subtype"] = b.subtype.fillna("ignoto")
by = ["zone", "subtype", "contact"]
b["population"] = b.groupby(by).id.transform("size")
sample = b.sort_values(by + ["rank"]).groupby(by).head(3).copy()
points = sample.representative_point().to_crs(4326)
sample["lon"] = points.x
sample["lat"] = points.y
sample[
    ["id", *by, "population", "lon", "lat", "source", "height", "reason", "tile"]
].to_csv(root / "campione.csv", index=False)
print(len(sample), sample.groupby(by).ngroups, sample.contact.value_counts())
