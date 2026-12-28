"""Descriptive DSM minus DTM comparison, without vertical datum conversion."""

import json
import sys
from pathlib import Path

import numpy as np
import rasterio
from rasterio.warp import Resampling, reproject


def compare(root, files):
    with rasterio.open(root / "dtm.tif") as dtm:
        terrain = dtm.read(1, masked=True).filled(np.nan)[1::3, 1::3]
        surface = np.full_like(terrain, np.nan)
        for file in files:
            with rasterio.open(file) as src:
                reproject(
                    rasterio.band(src, 1),
                    surface,
                    dst_transform=dtm.transform * dtm.transform.scale(3),
                    dst_crs=dtm.crs,
                    dst_nodata=np.nan,
                    init_dest_nodata=False,
                    resampling=Resampling.bilinear,
                )
        diff = surface - terrain
        good = diff[np.isfinite(diff)]
        print(
            json.dumps(
                {
                    "samples": len(good),
                    "p05_median_p95_m": np.percentile(good, [5, 50, 95]).tolist(),
                }
            )
        )


if __name__ == "__main__":
    compare(Path(sys.argv[1]), sys.argv[2:])
