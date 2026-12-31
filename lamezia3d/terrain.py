"""Reproject a pinned TINITALY WCS response, retaining gaps."""

import hashlib
import json
import shutil
import sys
import tempfile
import urllib.request
from pathlib import Path

import geopandas as gpd
import numpy as np
import rasterio
from rasterio.features import geometry_mask
from rasterio.warp import Resampling, reproject

URL = (
    "https://tinitaly.pi.ingv.it/TINItaly_1_1/wcs?service=WCS&version=1.0.0"
    "&request=GetCoverage&coverage=tinitaly_dem&crs=EPSG:32632"
    "&bbox=1115000,4320000,1145000,4355000&resx=10&resy=10&format=GeoTIFF"
)
SHA = "623f8acf8efebdddcd57a58c40330a51a43ff797c296205a6c82b0144ffe6aeb"
NODATA = -9999


def check(path):
    if hashlib.sha256(path.read_bytes()).hexdigest() != SHA:
        raise ValueError(
            "TINITALY response changed. Review before updating the checksum."
        )


def acquire(path):
    if path.exists():
        check(path)
        return
    with tempfile.TemporaryDirectory(dir=path.parent) as tmp:
        download = Path(tmp) / "source.tif"
        with (
            urllib.request.urlopen(URL, timeout=120) as stream,
            download.open("wb") as target,
        ):
            shutil.copyfileobj(stream, target)
        check(download)
        download.replace(path)


def coverage(data, inside):
    valid = inside & (data != NODATA)
    heights = data[valid]
    if not heights.size or not np.isfinite(heights).all():
        raise ValueError("No terrain or nonfinite samples")
    return {
        "inside": int(inside.sum()),
        "valid": int(valid.sum()),
        "missing": int(inside.sum() - valid.sum()),
        "min_m": float(heights.min()),
        "max_m": float(heights.max()),
    }


def build(source, out):
    acquire(source)
    city = gpd.read_file(out / "boundary.geojson")
    if len(city) != 1 or city.PRO_COM.item() != 79160 or not city.is_valid.all():
        raise ValueError("Unexpected boundary")
    area = city.to_crs(32633)
    left, bottom, right, top = area.total_bounds / 10
    left, bottom = int(np.floor(left)), int(np.floor(bottom))
    right, top = int(np.ceil(right)), int(np.ceil(top))
    shape = top - bottom, right - left
    transform = rasterio.transform.from_origin(left * 10, top * 10, 10, 10)
    inside = geometry_mask(area.geometry, shape, transform, invert=True)
    data = np.empty(shape, dtype="float32")
    with rasterio.open(source) as src:
        native = geometry_mask(
            city.to_crs(src.crs).geometry, src.shape, src.transform, invert=True
        )
        stats = coverage(src.read(1), native)
        reproject(
            rasterio.band(src, 1),
            data,
            dst_transform=transform,
            dst_crs="EPSG:32633",
            dst_nodata=NODATA,
            resampling=Resampling.bilinear,
        )
    data[~inside] = NODATA
    report = {
        "source": URL,
        "sha256": SHA,
        "native_32632": stats,
        "rendered_32633": coverage(data, inside),
    }
    valid = data != NODATA
    for axis, name in enumerate(("NS", "EW")):
        real = np.take(valid, range(shape[axis] - 1), axis=axis)
        real &= np.take(valid, range(1, shape[axis]), axis=axis)
        jumps = np.abs(np.diff(data, axis=axis)[real])
        report[name] = {
            "pairs": jumps.size,
            "p99_step_m": float(np.percentile(jumps, 99)),
            "max_step_m": float(jumps.max()),
        }
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        tif = Path(tmp) / "dtm.tif"
        with rasterio.open(
            tif,
            "w",
            driver="GTiff",
            width=shape[1],
            height=shape[0],
            count=1,
            dtype="float32",
            crs="EPSG:32633",
            transform=transform,
            nodata=NODATA,
            tiled=True,
            compress="deflate",
            predictor=3,
        ) as dst:
            dst.write(data, 1)
            dst.update_tags(
                source="Tarquini et al. (2023), INGV, doi:10.13127/tinitaly/1.1",
                license="CC BY 4.0",
                changes="WCS, bilinear reprojection, municipal mask",
            )
        with rasterio.open(tif) as test:
            if not np.array_equal(test.read(1), data):
                raise ValueError("DTM round trip failed")
        qa = Path(tmp) / "dtm-qa.json"
        qa.write_text(json.dumps(report, indent=2) + "\n")
        tif.replace(out / tif.name)
        qa.replace(out / qa.name)
    print(report)


if __name__ == "__main__":
    build(*map(Path, sys.argv[1:]))
