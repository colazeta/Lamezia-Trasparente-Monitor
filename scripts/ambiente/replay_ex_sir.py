"""Recheck the June case against the public services, never using the site as a spatial filter."""
import io
import json
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta

import h5py

from meteosat import scan
from observations import WEB, download, inside


def noaa(name, url):
    rows = []
    sensor = name.split("_")[1].upper()
    with h5py.File(io.BytesIO(download(url)), "r") as scene:
        fields = ["FP_Line", "FP_Sample", "FP_Longitude", "FP_Latitude",
                  "FP_FireMask", "FP_FireRadiativePower"]
        for i, j, x, y, flag, power in zip(*(scene[k][:] for k in fields), strict=True):
            if not inside(float(x), float(y)) or flag not in (8, 9):
                continue
            if int(scene["fire_mask"][int(i), int(j)]) != flag:
                raise ValueError("Inconsistent VIIRS fire mask")
            # 400 m approximates half the local pixel diagonal, rounded up.
            rows.append(dict(t=scene.attrs["time_coverage_start"].decode(),
                             end=scene.attrs["time_coverage_end"].decode(),
                             available=scene.attrs["date_created"].decode(),
                             x=round(float(x), 6), y=round(float(y), 6), s=sensor,
                             mw=round(float(power), 3), q="high" if flag == 9 else "nominal", size=400))
    print(name, len(rows))
    return rows


def order(row):
    return row["t"], row["s"], row["x"], row["y"]


if __name__ == "__main__":
    case = json.loads((WEB / "sir.json").read_bytes())
    start = datetime.fromisoformat("2026-06-28T12:00:00Z")
    cycles = [start + timedelta(minutes=10 * step) for step in range(12)]
    with ThreadPoolExecutor(3) as pool:
        found = [p for rows in pool.map(scan, cycles) for p in rows]
    print("FCI", len(found), "in", len(cycles), "cycles")
    for name, url in case["sources"].items():
        if name.endswith(".nc"):
            found.extend(noaa(name, url))
    if sorted(found, key=order) != sorted(case["points"], key=order):
        raise SystemExit("Sources differ from the reviewed record. Inspect before updating.")
    print("Verified", len(found), "thermal readings in the municipal boundary")
