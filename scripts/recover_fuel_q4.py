"""Rebuild temporary Q4 layers from immutable public MIMIT mirrors."""

import gzip
from datetime import date, timedelta
from pathlib import Path
from urllib.request import urlopen
from fuel_archive import (
    DEST,
    REG,
    PRICE,
    parse,
    registry,
    snapshot,
    write,
    refresh_index,
)

BASE = "https://raw.githubusercontent.com/"
COPY = "LucaDDDD/benzina-data/01d907d265bfb97d4f466833acbe3fa64be699c4/data/"
API = (
    "francesco-cerulli/pieno-giusto/ad595b42b96da7e55267f8fb36c7654eddbf1473/data/raw/"
)


def fetch(day, category):
    if category == "api":
        folder = "pg"
        file = f"prezzi-{day}.csv.gz"
        prefix = API
    else:
        folder = "mirror"
        file = f"{category}-{day:%Y%m%d}.csv.gz"
        prefix = COPY
    cache = Path(folder) / file
    if not cache.exists():
        cache.parent.mkdir(exist_ok=True)
        with urlopen(f"{BASE}{prefix}{day:%Y/%m}/{file}", timeout=90) as response:
            payload = response.read()
        gzip.decompress(payload)
        cache.write_bytes(payload)
    d, s, raw = parse(gzip.decompress(cache.read_bytes()))
    if d != day:
        raise ValueError(file)
    return s, raw


def stable(before, after):
    return tuple(
        {i: r for i, r in a.items() if b.get(i) == r} for a, b in zip(before, after)
    )


def run():
    copy, api, regs = {}, {}, {}
    for n in range(86):
        day = date(2026, 10, 1) + timedelta(days=n)
        if (
            day <= date(2026, 10, 15)
            or day == date(2026, 11, 26)
            or day >= date(2026, 12, 2)
        ):
            reg = registry(*fetch(day, REG))
            regs[day] = reg
            copy[str(day)] = snapshot(day, *fetch(day, PRICE), reg)
    for left, right in [
        (date(2026, 10, 15), date(2026, 11, 26)),
        (date(2026, 11, 26), date(2026, 12, 2)),
    ]:
        reg = stable(regs[left], regs[right])
        for offset in range(1, (right - left).days):
            day = left + timedelta(days=offset)
            if day >= date(2026, 10, 26):
                api[str(day)] = snapshot(day, *fetch(day, "api"), reg)
    for name, data, count in [("2026_0", copy, 5195), ("2026_0api", api, 4752)]:
        assert sum(len(v[2]) for g in data.values() for v in g.values()) == count
        assert all(
            len(g["Gasolio self"][2]) >= 20 and len(g["Benzina self"][2]) >= 20
            for g in data.values()
        )
        write(DEST / (name + ".bin"), data)
    refresh_index()


if __name__ == "__main__":
    run()
