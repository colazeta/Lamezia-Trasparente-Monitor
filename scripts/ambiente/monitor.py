"""Incremental, read-only collection. Persist new detections, outages and hourly checkpoints."""
import argparse
import json
import math
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path
from statistics import median
from zoneinfo import ZoneInfo

import meteosat
from observations import FIRMS, UTC, download, stamp, viirs

WIND = "https://aviationweather.gov/api/data/metar?ids=LICA&format=json&hours=3"
EEA = "https://eeadmz1batchservice02.blob.core.windows.net/airquality-p/IT/SPO.IT2087A_"
GASES = {"NO2": "8_chemi", "CO": "10_IR-GFC", "O3": "7_UV-P", "PM10": "5_BETA", "PM2.5": "6001_BETA"}
NRT = {f"N{number}": f"{FIRMS}active_fire/noaa-{number}-viirs-c2/csv/J{number-19}_VIIRS_C2_Europe_7d.csv"
       for number in [20, 21]}
STEP = timedelta(minutes=10)


def air(name, code, now):
    import pyarrow.parquet as pq
    import pyarrow as pa
    url = EEA + code + "_2014-10-14_00_00_00.parquet"
    table = pq.ParquetFile(pa.BufferReader(download(url))).read(use_threads=False, columns=[
        "Start", "Value", "Samplingpoint", "Validity", "AggType", "Pollutant", "Unit"])
    daily = name.startswith("PM")
    unit = "mg.m-3" if name == "CO" else "ug.m-3"
    valid = {}
    for r in table.to_pylist():
        if (not r["Samplingpoint"].startswith("IT/SPO.IT2087A_") or r["Unit"] != unit
                or str(r["Pollutant"]) != code.split("_")[0] or r["AggType"] != ("day" if daily else "hour")):
            raise ValueError("Air series mismatch")
        if r["Validity"] is None or r["Validity"] <= 0 or r["Value"] is None:
            continue
        v = float(r["Value"])
        if math.isfinite(v) and v > -999:
            # EEA hourly timestamps use fixed UTC+1 throughout the year.
            t = r["Start"].replace(tzinfo=timezone(timedelta(hours=1)))
            if t <= now:
                valid[t] = v
    last = max(valid)
    local = ZoneInfo("Europe/Rome")
    sample = sorted(v for t, v in valid.items() if last - timedelta(days=28) <= t < last
                    and (daily or t.astimezone(local).hour == last.astimezone(local).hour))
    return dict(name=name, t=last.date().isoformat() if daily else stamp(last),
                v=round(valid[last], 3), n=len(sample),
                median=round(median(sample), 3) if len(sample) >= 10 else None)


def wind(now):
    rows = json.loads(download(WIND, 150_000))
    row = max((r for r in rows if r["icaoId"] == "LICA"), key=lambda r: r["obsTime"])
    t = datetime.fromtimestamp(row["obsTime"], UTC)
    speed = round(float(row["wspd"])*1.852, 1)
    direction = row.get("wdir")
    if not (now-timedelta(hours=3) <= t <= now+timedelta(minutes=5) and 0 <= speed < 500):
        raise ValueError("Invalid METAR")
    return dict(t=stamp(t), km=speed, deg=direction if isinstance(direction, int) and 0 <= direction <= 360 else None)


def key(p):
    return p["t"], p["s"], p["x"], p["y"]


def read_epoch(state, name):
    return datetime.fromisoformat(state[name]) if state.get(name) else None


def due(previous, now, hours):
    return previous is None or now-previous >= timedelta(hours=hours)


def poll(old, now):
    if old and old.get("schema") != 1:
        raise ValueError("Unexpected checkpoint")
    problems = set(old.get("problems", []))
    all_points = {key(p):p for p in old.get("points", [])}
    out = {**old, "schema": 1, "checked":stamp(now)}
    gaps = list(old.get("gaps", []))
    missing = set(old.get("missing", []))

    def capture(name, fn):
        try:
            result = fn()
            problems.discard(name)
            return result
        except Exception as exc:
            print(name, "unavailable", type(exc).__name__, str(exc)[:110])
            problems.add(name)
            return None

    def read_mtg():
        end = meteosat.latest()
        if end.tzinfo is None or end > now or end.minute % 10 or end.second or end < now-timedelta(hours=3):
            raise ValueError("Stale MTG catalogue")
        last = read_epoch(old, "cycle")
        if last and end < last:
            raise ValueError("MTG catalogue moved backwards")
        first = last+STEP if last else end-5*STEP
        if first < end-35*STEP:
            gaps.append([stamp(first), stamp(end-36*STEP)])
            first = end-35*STEP
        out.setdefault("since", stamp(first))
        cycles = {first + i*STEP for i in range((end-first)//STEP+1)}
        cycles.update(datetime.fromisoformat(s) for s in missing)
        for t in sorted(cycles):
            if t < end-35*STEP:
                gaps.append([stamp(t), stamp(t)])
                missing.discard(stamp(t))
                continue
            try:
                for p in meteosat.scan(t):
                    all_points[key(p)] = p
                missing.discard(stamp(t))
            except Exception as exc:
                print(stamp(t), "missing", type(exc).__name__)
                missing.add(stamp(t))
        out["cycle"] = stamp(end)

    capture("FCI", read_mtg)
    out.update(gaps=gaps, missing=sorted(missing))
    for sensor, url in NRT.items():
        if due(read_epoch(old, sensor), now, 1):
            values = capture(sensor, lambda: viirs(download(url, 20_000_000), sensor, now=now)[0])
            if values is not None:
                for p in values:
                    all_points[key(p)] = p
                out[sensor] = stamp(now)

    points = [all_points[k] for k in sorted(all_points)]
    # When no event has changed, checkpoint only once an hour. Uncommitted
    # cycles are safely re-read on the next run. This branch never deploys the site.
    out["points"] = points
    update_air = due(read_epoch(old, "airChecked"), now, 6)
    if update_air:
        previous = {v["name"]: v for v in old.get("air", [])}
        with ThreadPoolExecutor(3) as pool:
            jobs = {k:pool.submit(air, k, v, now) for k,v in GASES.items()}
            for name, result in jobs.items():
                sample = capture(name, result.result)
                if sample is not None:
                    # An upstream cache can temporarily serve an older edition.
                    # Retain the latest observation, not merely the latest check.
                    if name in previous and sample["t"] < previous[name]["t"]:
                        problems.add(name)
                    else:
                        previous[name] = sample
        out.update(air=list(previous.values()), airChecked=stamp(now))
    if (points == old.get("points") and not due(read_epoch(old, "checked"), now, 1)
            and not update_air and problems == set(old["problems"])
            and out["missing"] == old["missing"] and out["gaps"] == old["gaps"]):
        return old
    metar = capture("LICA", lambda: wind(now))
    if metar:
        if old.get("wind") and metar["t"] < old["wind"]["t"]:
            problems.add("LICA")
        else:
            out["wind"] = metar
    out["problems"] = sorted(problems)
    return out


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("checkpoint", type=Path)
    cli.add_argument("--air-due", action="store_true")
    args = cli.parse_args()
    state = json.loads(args.checkpoint.read_bytes()) if args.checkpoint.exists() else {}
    when = datetime.now(UTC)
    if args.air_due:
        # A small buffer for dependency installation across the six-hour mark.
        print("yes" if due(read_epoch(state, "airChecked"), when+timedelta(minutes=8), 6) else "no")
    else:
        new = poll(state, when)
        args.checkpoint.write_text(json.dumps(new, ensure_ascii=False, allow_nan=False, separators=(",", ":"))+"\n")
        print(new["checked"], "observations",len(new["points"]), "missing",len(new["missing"]),new["problems"])
