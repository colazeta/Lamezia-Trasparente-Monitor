"""Materialise the reconciled municipal-only POSAS 2026 age bands."""
import argparse
import csv
import hashlib
import io
import json
import sys
import zipfile
from datetime import date
from pathlib import Path

ENTRY = "POSAS_2026_it_079_Catanzaro.csv"
REGION_SHA = "373250f81399b8b5c590f6abadd218a9a5e186c3d37998f905950e8fcb0f37ff"
HEADER = [
    "Codice comune", "Comune", "Età", "Celibi", "Coniugati", "Divorziati", "Vedovi",
    "Uniti civilmente", "Maschi già in unione civile (per scioglimento unione)",
    "Maschi già in unione civile (per decesso del partner)", "Totale maschi",
    "Nubili", "Coniugate", "Divorziate", "Vedove", "Unite civilmente",
    "Femmine già in unione civile (per scioglimento unione)",
    "Femmine già in unione civile (per decesso del partner)", "Totale femmine", "Totale",
]
SOURCE = "https://demo.istat.it/data/posas/POSAS_2026_it_079_Catanzaro.zip"
GENERATED = Path(__file__).resolve().parents[1] / "artifacts/lamezia-trasparente/src/data/generated"


def aggregate(raw, crosscheck):
    rows = csv.reader(io.StringIO(raw.decode("utf-8-sig")), delimiter=";")
    if next(rows, []) != ["Popolazione residente per età, sesso e stato civile al 1° gennaio 2026"]:
        raise ValueError("unexpected POSAS reference year or method")
    if next(rows, []) != HEADER:
        raise ValueError("unexpected POSAS columns")
    ages = {}
    for row in rows:
        if not row or row[0] != "079160":
            continue
        if len(row) != len(HEADER) or row[1] != "Lamezia Terme" or not all(v.isascii() and v.isdigit() for v in row[2:]):
            raise ValueError("invalid row for Lamezia Terme")
        age, male, female, total = map(int, (row[2], row[10], row[18], row[19]))
        if sum(map(int, row[3:10])) != male or sum(map(int, row[11:18])) != female:
            raise ValueError("unreconciled civil-status totals")
        if age in ages or age not in [*range(101), 999] or male + female != total:
            raise ValueError("duplicate or unreconciled age row")
        ages[age] = (male, female, total)
    if set(ages) != set(range(101)) | {999}:
        raise ValueError("incomplete municipality ages")
    header_total = ages[999]
    if header_total[2] != crosscheck or tuple(sum(ages[a][i] for a in range(101)) for i in range(3)) != header_total:
        raise ValueError("sex/age totals or independent ISTAT total do not reconcile")
    bands = []
    for label, low, high in [("0–14", 0, 14), ("15–64", 15, 64), ("65+", 65, 100)]:
        male, female, total = [sum(ages[a][i] for a in range(low, high + 1)) for i in range(3)]
        bands.append(dict(label=label, male=male, female=female, total=total))
    return dict(male=header_total[0], female=header_total[1], total=header_total[2]), bands


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("retrieved_date", type=date.fromisoformat)
    args = parser.parse_args()
    if args.retrieved_date < date(2026, 1, 1) or args.retrieved_date > date.today():
        raise ValueError("invalid retrieval date")
    if args.archive.stat().st_size > 3_000_000:
        raise ValueError("unexpected POSAS archive size")
    archive_digest = hashlib.sha256(args.archive.read_bytes()).hexdigest()
    if archive_digest != REGION_SHA:
        raise ValueError("different POSAS archive, needs source review")
    with zipfile.ZipFile(args.archive) as source:
        entries = source.infolist()
        if len(entries) != 1 or entries[0].filename != ENTRY or entries[0].file_size > 500_000:
            raise ValueError("unexpected POSAS archive contents")
        raw = source.read(entries[0])
    reference = json.loads((GENERATED / "lameziaIstatResidentsReference.json").read_text())
    matches = [r for r in reference["observations"] if r["year"] == 2026 and r["observationStatus"] is None]
    if len(matches) != 1:
        raise ValueError("missing matching independently verified ISTAT observation")
    counts, bands = aggregate(raw, matches[0]["residents"])
    answer = dict(schemaVersion=1, year=2026, municipalityCode="079160", observationStatus="unspecified",
                  dataSource="ISTAT, Demo – POSAS", sourceUrl=SOURCE,
                  metadataUrl="https://demo.istat.it/app/?a=2026&i=POS&l=it",
                  licence="CC BY 4.0", licenceUrl="https://creativecommons.org/licenses/by/4.0/",
                  retrievedDate=args.retrieved_date.isoformat(), sourceArchiveSha256=archive_digest,
                  sourceCsvSha256=hashlib.sha256(raw).hexdigest(),
                  methodology="Raggruppamento delle singole età in tre fasce; quadratura esatta con i totali ISTAT.",
                  counts=counts, bands=bands)
    json.dump(answer, sys.stdout, indent=2, ensure_ascii=False)
    print()


if __name__ == "__main__":
    main()
