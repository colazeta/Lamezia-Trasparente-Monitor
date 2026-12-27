"""One map request per cell. Deliberately separate from scheduled refresh."""

import hashlib
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path
import numpy as np
from PIL import Image
import shapely as s
from model import X, Y

URL = "https://wms.cartografia.agenziaentrate.gov.it/inspire/wms/ows01.php"
SIZE = 2000
STEP = 0.65


def origin(cell):
    return (ord(cell[0]) - 74) * 1000 - 150, (int(cell[1:]) - 7) * 1000 - 150


def request(cell):
    left, top = origin(cell)
    x, y = X + left, Y - top
    return (
        URL
        + "?"
        + urllib.parse.urlencode(
            dict(
                SERVICE="WMS",
                VERSION="1.3.0",
                REQUEST="GetMap",
                LAYERS="fabbricati",
                STYLES="",
                CRS="EPSG:25833",
                BBOX=f"{x},{y-1300},{x+1300},{y}",
                WIDTH=SIZE,
                HEIGHT=SIZE,
                FORMAT="image/png",
                TRANSPARENT="TRUE",
            )
        )
    )


def load(directory):
    hashes = json.loads(Path(__file__).with_name("wms-20261227.json").read_text())
    masks = {}
    for code, digest in hashes.items():
        path = Path(directory) / (code + "pl.png")
        if not path.exists():
            time.sleep(2)
            with urllib.request.urlopen(request(code), timeout=50) as resp:
                path.write_bytes(resp.read())
        if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            raise ValueError(f"{code}: WMS modificato, creare una nuova edizione")
        rgba = np.asarray(Image.open(path).convert("RGBA"))
        mask = (rgba[:, :, 0] > 150) & (rgba[:, :, 2] < 80) & (rgba[:, :, 3] >= 128)
        if mask.shape != (SIZE, SIZE) or not mask.any():
            raise ValueError(code)
        masks[code] = mask
    return masks


def overlap(mask, cell, polygon):
    left, top = origin(cell)
    x, y, r, b = polygon.bounds
    if not (left <= x < r <= left + 1300 and top <= y < b <= top + 1300):
        raise ValueError("Sagoma fuori mappa")
    cols = np.arange(int((x - left) / STEP), min(SIZE, int((r - left) / STEP) + 1))
    rows = np.arange(int((y - top) / STEP), min(SIZE, int((b - top) / STEP) + 1))
    inside = s.contains_xy(
        polygon, left + (cols + 0.5) * STEP, top + (rows[:, None] + 0.5) * STEP
    )
    total = int(inside.sum())
    if not total:
        raise ValueError("Nessun pixel utile")
    count = int((mask[np.ix_(rows, cols)] & inside).sum())
    return count, total
