"""Public thermal observations. No attribution of ignition, cause or responsibility."""
import csv
import hashlib
import io
import json
import math
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[2]
WEB = ROOT / "artifacts/lamezia-trasparente/src/components/atlas/environment"
BORDER = ROOT / "data/processed/territorio/lamezia_confine_comunale.geojson"
RINGS = json.loads(BORDER.read_text())["features"][0]["geometry"]["coordinates"]
FIRMS = "https://firms.modaps.eosdis.nasa.gov/data/"
UTC = timezone.utc


def stamp(t):
    return t.astimezone(UTC).isoformat(timespec="seconds").replace("+00:00", "Z")


def download(url, limit=8_000_000):
    for attempt in range(2):
        try:
            with urlopen(Request(url, headers={"User-Agent": "LameziaTrasparente/1 (civic atlas)"}), timeout=18) as res:
                data = res.read(limit + 1)
                if not data or len(data) > limit:
                    raise ValueError("Invalid response size")
                return data
        except OSError:
            if attempt:
                raise
            time.sleep(1)


def inside(x, y):
    """Even/odd point in polygon, including holes. Only centres are counted."""
    if not (16.19 < x < 16.42 and 38.82 < y < 39.05):
        return False
    result = False
    for ring in RINGS:
        a, b = ring[-1]
        for c, d in ring:
            if (b > y) != (d > y) and x < a + (c - a) * (y - b) / (d - b):
                result = not result
            a, b = c, d
    return result


def viirs(data, source, *, year=None, now=None):
    rows = csv.DictReader(io.StringIO(data.decode("utf-8-sig")))
    required = {"longitude", "latitude", "acq_date", "acq_time", "frp", "confidence",
                "satellite", "scan", "track"}
    if year:
        required.add("type")
    if not required.issubset(rows.fieldnames or []):
        raise ValueError("Unexpected FIRMS columns")
    stats = dict(rows=0, outside=0, low=0, other=0, accepted=0)
    out = []
    latest = None
    for r in rows:
        stats["rows"] += 1
        day = r["acq_date"]
        if latest is None or day > latest:
            latest = day
        x, y = float(r["longitude"]), float(r["latitude"])
        if not (abs(x) <= 180 and abs(y) <= 90):
            raise ValueError("Invalid FIRMS coordinates")
        if not inside(x, y):
            stats["outside"] += 1
            continue
        if r.get("type", "0") != "0":
            stats["other"] += 1
            continue
        confidence = {"n": "nominal", "l": "low", "h": "high"}.get(r["confidence"], r["confidence"])
        if confidence == "low":
            stats["low"] += 1
            continue
        t = datetime.strptime(day + " " + r["acq_time"].zfill(4), "%Y-%m-%d %H%M").replace(tzinfo=UTC)
        if year and t.year != year or now and t > now + timedelta(minutes=5):
            raise ValueError("Inconsistent FIRMS time")
        if confidence not in {"nominal", "high"} or r["satellite"] != source:
            raise ValueError("Unknown confidence or instrument")
        mw, scan, track = (float(r[k]) for k in ("frp", "scan", "track"))
        if not (0 <= mw < 1e6 and 0 < scan < 5 and 0 < track < 5):
            raise ValueError("Invalid VIIRS measurement")
        out.append(dict(t=stamp(t), x=x, y=y, s=source, mw=mw, q=confidence,
                        size=round(500 * math.hypot(scan, track))))
        stats["accepted"] += 1
    if not latest or (now and not (now.date() - timedelta(days=1) <= datetime.fromisoformat(latest).date() <= now.date())):
        raise ValueError("Empty or stale FIRMS file")
    return out, stats


def archive(cache):
    cache.mkdir(parents=True, exist_ok=True)
    sources, rows = [], []
    for family, sensor, start in [("viirs-snpp", "N", 2012), ("viirs-jpss1", "N20", 2018)]:
        for year in range(start, 2026):
            name = f"{family}_{year}_Italy.csv"
            url = f"{FIRMS}country/{family}/{year}/{name}"
            path = cache / name
            data = path.read_bytes() if path.exists() else download(url)
            points, stats = viirs(data, sensor, year=year)
            if not path.exists():
                path.write_bytes(data)
            sources.append(dict(url=url, sha256=hashlib.sha256(data).hexdigest(), **stats))
            rows.extend(points)
    rows.sort(key=lambda r: (r["t"], r["s"], r["x"], r["y"]))
    payload = dict(sources=sources, points=rows, border=RINGS[0])
    (WEB / "history.json").write_text(json.dumps(payload, separators=(",", ":"), allow_nan=False) + "\n")
    print("Italy archives", len(sources), "municipal detections retained", len(rows))


if __name__ == "__main__":
    archive(Path(sys.argv[1]))
