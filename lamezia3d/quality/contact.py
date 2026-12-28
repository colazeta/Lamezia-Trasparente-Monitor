from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd
import rasterio
import shapely

o = Path(__file__).resolve().parents[1] / "out"
b = gpd.read_parquet(o / "inventory.parquet")
b = b[b.volume].reset_index(drop=True)
xy, k = shapely.get_coordinates(
    shapely.get_exterior_ring(b.geometry.array), return_index=True
)
with rasterio.open(o / "dtm.tif") as src:
    z = src.read(1, masked=True)[::2, ::2].filled(np.nan)
    u, v = ~src.transform * (xy[:, 0], xy[:, 1])
    u, v = (u - 0.5) / 2, (v - 0.5) / 2
    i, j = np.floor(u).astype(int), np.floor(v).astype(int)
    inside = (i >= 0) & (j >= 0) & (i + 1 < z.shape[1]) & (j + 1 < z.shape[0])
    i, j = np.clip(i, 0, z.shape[1] - 2), np.clip(j, 0, z.shape[0] - 2)
    dx, dy = u - i, v - j
    base = np.where(
        dx + dy <= 1,
        (1 - dx - dy) * z[j, i] + dx * z[j, i + 1] + dy * z[j + 1, i],
        (dx + dy - 1) * z[j + 1, i + 1]
        + (1 - dx) * z[j + 1, i]
        + (1 - dy) * z[j, i + 1],
    )
    delta = b.base.to_numpy()[k] - np.where(inside, base, np.nan)
    d = (
        pd.DataFrame({"offset": delta, "missing": ~np.isfinite(delta)})
        .groupby(k)
        .agg({"offset": ["min", "max"], "missing": "sum"})
    )
    d.columns = [
        "min_base_minus_ground_m",
        "max_base_minus_ground_m",
        "missing_vertices",
    ]
    d.insert(0, "id", b.id)
    d.to_csv(Path(__file__).with_name("contatto.csv"), index=False)
    print(
        len(d),
        sum(d.missing_vertices > 0),
        sum(d.iloc[:, 1] < -1),
        sum(d.iloc[:, 2] > 1),
        sum((d.iloc[:, 1] < -1) | (d.iloc[:, 2] > 1)),
        (b.source.value_counts()),
    )
