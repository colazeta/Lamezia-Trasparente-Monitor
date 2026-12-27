"""Public MIMIT fuel observations. Paths relative to repository root."""

import gzip, json, re, sys, tarfile
from datetime import date, datetime
from pathlib import Path
from statistics import median
from zoneinfo import ZoneInfo
from urllib.request import urlopen

DEST = Path("artifacts/lamezia-trasparente/public/fuel")
REG = "anagrafica_impianti_attivi"
PRICE = "prezzo_alle_8"
REGIONS = {b"CZ", b"RC", b"KR", b"VV", b"CS"}


def parse(raw, name=""):
    header, _, rest = raw.partition(b"\n")
    m = re.search(rb"(20\d\d-\d\d-\d\d)", header)
    if m:
        d = date.fromisoformat(m[1].decode())
        header, _, rest = rest.partition(b"\n")
    else:
        d = datetime.strptime(re.findall(r"20\d{6}", name)[-1], "%Y%m%d").date()
    sep = b"|" if b"|" in header else b";"
    return d, sep, rest


def entries(path):
    with tarfile.open(path, "r:gz") as f:
        for item in f:
            if item.isfile() and item.name.lower().endswith(".csv"):
                yield parse(f.extractfile(item).read(), item.name)


def registry(sep, raw):
    found, area = {}, {}
    for line in raw.splitlines():
        fields = line.rsplit(sep, 4)
        if len(fields) != 5 or fields[2].strip().upper() not in REGIONS:
            continue
        _, town, prov, lat, lng = fields
        i = line.partition(sep)[0].strip()
        area[i] = prov.strip().upper()
        if (
            town.strip().upper() != b"LAMEZIA TERME"
            or area[i] != b"CZ"
            or not i.isdigit()
        ):
            continue
        s = line.decode("utf-8", "replace").split(sep.decode())
        if len(s) != 10:
            continue
        try:
            x, y = (float(v.replace(b",", b".")) for v in (lat, lng))
            if not (38.82 < x < 39.1 and 16.05 < y < 16.45):
                x = y = None
        except ValueError:
            x = y = None
        found[i] = [
            i.decode(),
            s[2].strip() or "Indipendente",
            " ".join(s[5].split()),
            x,
            y,
        ]
    return found, area


def snapshot(d, sep, raw, reg):
    found, area = reg
    prices, groups = {}, {}
    for line in raw.splitlines():
        i = line.partition(sep)[0].strip()
        if i not in area:
            continue
        try:
            _, fuel, value, mode, stamp = line.split(sep)
            if fuel not in (b"Benzina", b"Gasolio", b"GPL") or mode not in (b"1", b"0"):
                continue
            t = stamp.decode().strip()
            dt = (
                date.fromisoformat(t[:10])
                if t[4:5] == "-"
                else date(int(t[6:10]), int(t[3:5]), int(t[:2]))
            )
            if not 0 <= (d - dt).days <= 8:
                continue
            price = float(value.replace(b",", b"."))
            if not 0.1 < price < 5:
                continue
            key = fuel.decode() + (" self" if mode == b"1" else " servito")
            when = dt.isoformat() + "T" + t[11:19]
            if (i, key) not in prices or when > prices[i, key][0]:
                prices[i, key] = (when, price)
        except (ValueError, UnicodeError):
            continue
    for (i, key), (when, price) in prices.items():
        local, cz, cal = groups.setdefault(key, ([], [], []))
        cal.append(price)
        if area[i] == b"CZ":
            cz.append(price)
        if i in found:
            local.append([*found[i], price, when])
    return {
        k: [median(cz), median(cal), sorted(local, key=lambda r: (r[5], r[0]))]
        for k, (local, cz, cal) in groups.items()
        if local
    }


def quarter(a, p, *corrections):
    stations = {d: registry(sep, raw) for d, sep, raw in entries(a)}
    result = {}
    for d, sep, raw in entries(p):
        if d in stations:
            obs = snapshot(d, sep, raw, stations.pop(d))
            if obs:
                result[str(d)] = obs
    from zipfile import ZipFile

    for path in corrections:
        with ZipFile(path) as z:
            for name in z.namelist():
                d, sep, raw = parse(z.read(name), name)
                reg = next(registry(s, r) for day, s, r in entries(a) if day == d)
                obs = snapshot(d, sep, raw, reg)
                if obs:
                    result[str(d)] = obs
    if not result:
        raise ValueError(f"No paired dates for {a}")
    return result


def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(
        gzip.compress(
            json.dumps(
                data,
                ensure_ascii=False,
                sort_keys=True,
                separators=(",", ":"),
                allow_nan=False,
            ).encode(),
            mtime=0,
        )
    )


def daily():
    def get(n):
        with urlopen(
            "https://www.mimit.gov.it/images/exportCSV/" + n + ".csv", timeout=90
        ) as f:
            return parse(f.read())

    d, s, reg = get(REG)
    day, sep, raw = get(PRICE)
    if (
        d != day
        or not 0 <= (datetime.now(ZoneInfo("Europe/Rome")).date() - d).days <= 2
    ):
        raise ValueError("MIMIT dates")
    obs = snapshot(d, sep, raw, registry(s, reg))
    if any(len(obs[k][2]) < 20 for k in ("Benzina self", "Gasolio self")):
        raise ValueError("Insufficient coverage")
    path = DEST / f"{d.year}_daily.bin"
    data = json.loads(gzip.decompress(path.read_bytes())) if path.exists() else {}
    if data and str(d) < max(data):
        raise ValueError("Older snapshot")
    if data.get(str(d)) != obs:
        data[str(d)] = obs
        write(path, data)
    print(d, sum(len(v[2]) for v in obs.values()))


def refresh_index():
    names = sorted(p.stem for p in DEST.glob("*.bin"))
    (DEST / "index.json").write_text(json.dumps(names) + "\n")


def backfill():
    from tempfile import TemporaryDirectory
    from shutil import copyfileobj

    with urlopen(
        "https://www.mimit.gov.it/it/open-data/elenco-dataset/carburanti-archivio-prezzi",
        timeout=60,
    ) as f:
        html = f.read().decode("utf-8", "replace")
    names = set(re.findall(r"/(20\d\d_[1-4])_tr\.tar\.gz", html))
    if not names:
        raise ValueError("Missing MIMIT archive links")
    for key in sorted(names):
        out = DEST / (key + ".bin")
        if out.exists():
            continue
        with TemporaryDirectory() as tmp:
            paths = []
            for category in (REG, PRICE):
                url = f"https://opendatacarburanti.mise.gov.it/categorized/{category}/{key[:4]}/{key}_tr.tar.gz"
                if url not in html:
                    raise ValueError("Incomplete pair " + key)
                path = Path(tmp) / category
                with urlopen(url, timeout=240) as f, path.open("wb") as target:
                    copyfileobj(f, target)
                paths.append(path)
            days = quarter(*paths)
            if len(days) < 75:
                raise ValueError("Incomplete quarter " + key)
            write(out, days)
            break


def validate():
    names = sorted(p.stem for p in DEST.glob("*.bin"))
    assert names and names == json.loads((DEST / "index.json").read_text())
    ids = set()
    totals = {}
    for name in names:
        days = json.loads(gzip.decompress((DEST / (name + ".bin")).read_bytes()))
        assert days
        for stamp, groups in days.items():
            day = date.fromisoformat(stamp)
            if name in ("2026_0", "2026_0api"):
                assert "2026-10-01" <= stamp <= "2026-12-25"
                assert (name == "2026_0api") == (
                    "2026-10-26" <= stamp <= "2026-12-01" and stamp != "2026-11-26"
                )
            else:
                assert name in (f"{day.year}_daily", f"{day.year}_{(day.month-1)//3+1}")
            count = 0
            for key, (cz, cal, rows) in groups.items():
                assert rows and 0.1 < cz < 5 and 0.1 < cal < 5
                assert len(rows) == len(set(r[0] for r in rows))
                assert rows == sorted(rows, key=lambda r: (r[5], r[0]))
                for i, brand, address, lat, lon, p, t in rows:
                    assert (
                        i.isdigit()
                        and 0.1 < p < 5
                        and 0 <= (day - date.fromisoformat(t[:10])).days <= 8
                    )
                    ids.add(i)
                count += len(rows)
            assert count
            totals[stamp] = count
    print(min(totals), max(totals), len(totals), sum(totals.values()), len(ids))


if __name__ == "__main__":
    if len(sys.argv) == 1:
        daily()
        refresh_index()
    elif sys.argv[1] == "check":
        validate()
    elif sys.argv[1] == "backfill":
        backfill()
        refresh_index()
    else:
        write(Path(sys.argv[3]), quarter(*sys.argv[1:3], *sys.argv[4:]))
