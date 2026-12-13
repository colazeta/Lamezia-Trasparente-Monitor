"""Audit the archived MEF extracts or prepare a local release for review."""
from argparse import ArgumentParser
import csv
from hashlib import sha1, sha256
import io
from pathlib import Path
import re
from urllib.request import urlopen
from urllib.parse import urljoin
from zipfile import ZipFile

from build_context import SOURCES, rows

CITIES = {r["belfiore"]: r["geo"] for r in rows("irpef.csv") if r["belfiore"]}
ARCHIVE = {int(r["year"]): r for r in rows("mef-files.csv")}

def parse(raw, year):
    try:
        table = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        table = raw.decode("cp1252")
    records = csv.reader(io.StringIO(table), delimiter=";")
    header = [re.sub(r"\s+", " ", label.strip()).lower() for label in next(records)]
    def field(pattern):
        found = [i for i, label in enumerate(header) if re.fullmatch(pattern, label)]
        if len(found) != 1:
            raise ValueError(f"Unknown schema for {year}: {pattern}")
        return found[0]
    freq = field(r"reddito imponibile *- *frequenza")
    total = field(r"reddito imponibile *- *ammontare( in euro)?")
    stats = {"Italia": [0,0,0,0], "Calabria": [0,0,0,0]}
    subset = {}
    for r in records:
        if not r or not any(c.strip() for c in r):
            continue
        if int(r[0]) != year:
            raise ValueError("Inconsistent tax year")
        code = r[1].strip()
        n, eur = r[freq].strip(), r[total].strip()
        for domain in (["Italia","Calabria"] if r[5].strip().lower() == "calabria" else ["Italia"]):
            s = stats[domain]
            s[2] += 1
            if n and eur:
                s[0] += int(n)
                s[1] += int(eur)
            else:
                s[3] += 1
        if code in CITIES:
            if code in subset or not n or not eur or int(n) <= 0 or int(eur) <= 0:
                raise ValueError(f"Duplicate or invalid data for {code}")
            subset[code] = [year, code, CITIES[code], int(n), int(eur), 1, 0]
    if set(subset) != set(CITIES) or stats["Calabria"][2] < 300 or stats["Italia"][2] < 7000:
        raise ValueError("Incomplete MEF extract")
    return [subset[k] for k in sorted(subset)] + [[year, "", key, *s] for key, s in stats.items()]

def verify(raw, year):
    archive = ARCHIVE[year]
    digest = sha1(b"blob " + str(len(raw)).encode() + b"\0" + raw).hexdigest()
    official = sha256(raw).hexdigest() == archive["official_csv_sha256"] and len(raw) == int(archive["official_bytes"])
    mirror = digest == archive["git_blob_sha1"] and len(raw) == int(archive["bytes"])
    if not official and not mirror:
        raise ValueError(f"Different source for tax year {year}")
    ref = sorted(tuple(r.values()) for r in rows("irpef.csv") if int(r["year"]) == year)
    data = sorted(tuple(map(str, r)) for r in parse(raw, year))
    if ref != data:
        raise ValueError(f"Aggregation mismatch, tax year {year}")
    print(f"{year} verified against archive, {len(data)} aggregates")

def links():
    with urlopen(SOURCES["income"], timeout=45) as src:
        body = src.read(5_000_000).decode("utf-8", errors="replace")
    found = {int(y): urljoin(SOURCES["income"], p) for p, y in re.findall(
        r'href="([^"]*/Redditi_e_principali_variabili_IRPEF_su_base_comunale_CSV_(\d{4})\.zip[^"]*)"', body)}
    if not found or any(not link.startswith("https://www1.finanze.gov.it/finanze/") for link in found.values()):
        raise ValueError("Check MEF list or domain")
    return found

def download(link):
    with urlopen(link, timeout=60) as source:
        raw = source.read(10_000_000)
    if link.endswith(".csv"):
        return raw
    with ZipFile(io.BytesIO(raw)) as archive:
        files = [f for f in archive.infolist() if f.filename.lower().endswith(".csv")]
        if len(files) != 1 or files[0].file_size > 15_000_000:
            raise ValueError("Ambiguous or oversized MEF archive")
        return archive.read(files[0])

def main():
    parser = ArgumentParser()
    parser.add_argument("--year", type=int)
    parser.add_argument("--file", type=Path, help="Local MEF semicolon-delimited CSV for --year")
    parser.add_argument("--candidate", type=Path, help="Write candidate rows without changing the historical archive")
    parser.add_argument("--mirror", action="store_true", help="Use the fixed GitHub mirror for the archived releases")
    args = parser.parse_args()
    if (args.file or args.candidate) and not args.year:
        parser.error("--file and --candidate require --year.")
    if args.candidate:
        raw = args.file.read_bytes() if args.file else download(links()[args.year])
        result = parse(raw, args.year)
        print(f"Candidate source SHA-256 {sha256(raw).hexdigest()}, {len(raw)} bytes")
        with args.candidate.open("x", encoding="utf-8", newline="") as stream:
            out = csv.writer(stream, lineterminator="\n")
            out.writerow(next(rows("irpef.csv")).keys())
            out.writerows(result)
        return
    base = SOURCES["incomeMirror"].replace("github.com", "raw.githubusercontent.com").replace("/tree/", "/")
    official = links() if not args.file and not args.mirror else {}
    for year in ([args.year] if args.year else ARCHIVE):
        if year not in ARCHIVE:
            parser.error("Use --candidate to stage an unregistered tax year.")
        if args.file:
            raw = args.file.read_bytes()
        else:
            url = f"{base}/Redditi_e_principali_variabili_IRPEF_su_base_comunale_CSV_{year}.csv"
            raw = download(url if args.mirror else official[year])
        verify(raw, year)

if __name__ == "__main__":
    main()
