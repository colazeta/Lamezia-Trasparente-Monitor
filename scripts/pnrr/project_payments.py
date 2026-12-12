"""Reconcile a pinned Italia Domani edition with Lamezia's public CUP list."""

import argparse
import hashlib
import json
import re
import tempfile
from decimal import Decimal
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[2]
SNAPSHOT = ROOT / "data/public/canonical/civic-snapshot.json"
OUTPUT = ROOT / "artifacts/lamezia-trasparente/src/data/generated/pnrrPagamenti.json"
MIRROR = "https://github.com/dataciviclab/open-pnrr"
CATALOGUE = "https://www.italiadomani.gov.it/content/sogei-ng/it/it/catalogo-open-data/"
BUCKET = "https://storage.googleapis.com/dataciviclab-clean/open-pnrr"
REFERENCE_DATE = "2026-06-13"
NOTES = MIRROR + "/blob/fbe04c24bc4bfe0ec4bf4b85dab93ae964638148/datasets/pnrr-pagamenti/notes.md"
# Immutable GCS versions. Each pinned metadata file contains the SHA-256 of
# the original CSV and of the corresponding parquet. Fail on any change.
EDITION = {
    "pagamenti": (
        "1796174641652097", "1796174642648764",
        "681aae58c852697f13facd337e095e89615257c8354d7137af10ed0b378d6545",
    ),
    "progetti": (
        "1796174641570134", "1796174643405846",
        "225ca52c68bf29dd9e5615d56b72b6df706e5af60ad249d1ecff3bbb9ccb82c0",
    ),
}
IMPLEMENTERS = {
    "00301390795": "Comune di Lamezia Terme",
    "02205340793": "Regione Calabria",
}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def source(directory, kind, filename, version, digest, size_limit, download):
    path = directory / (kind + Path(filename).suffix)
    if download:
        url = f"{BUCKET}/pnrr_{kind}/2026/{filename}?generation={version}"
        with urlopen(url, timeout=100) as response:
            data = response.read(size_limit + 1)
        require(len(data) <= size_limit, "Oversized source")
        path.write_bytes(data)
    require(hashlib.sha256(path.read_bytes()).hexdigest() == digest, f"Bad SHA-256: {path.name}")
    return path


def read_edition(directory, kind, cups, download):
    import duckdb

    metadata_version, parquet_version, digest = EDITION[kind]
    meta = source(directory, kind, "metadata.json", metadata_version, digest, 50000, download)
    info = json.loads(meta.read_text(encoding="utf-8"))
    require(info["dataset"] == f"pnrr_{kind}" and info["source_id"] == "italiadomani", "Wrong dataset")
    output, = info["outputs"]
    path = source(directory, kind, output["file"], parquet_version,
                  output["sha256"], output["bytes"], download)
    with duckdb.connect(config={"threads": 1, "memory_limit": "150MB"}) as db:
        db.read_parquet(str(path)).create_view("edition")
        count, dated, earliest, latest = db.sql("""
            SELECT count(*), count(data_estrazione),
                   min(data_estrazione::DATE), max(data_estrazione::DATE) FROM edition
        """).fetchone()
        require(count == info["output_profile"]["row_count"], "Unexpected national row count")
        if kind == "progetti":
            require(count == dated and str(earliest) == str(latest) == REFERENCE_DATE, "Project dates")
            fields = """missione, componente, soggetto_attuatore, cf_soggetto_attuatore,
                        fin_totale AS total, fin_pnrr AS pnrr"""
        else:
            # This conversion lacks usable dates. The pinned release notes
            # supply the extraction date, never a transaction date.
            require(not dated, "Review newly available dates before publishing a new edition")
            fields = """finanziamento_totale AS total, finanziamento_pnrr AS pnrr,
                        pagamento_totale, pagamento_pnrr"""
        result = db.execute(f"""
            SELECT cup, codice_locale_progetto AS clp, codice_univoco_submisura AS submeasure,
                   {fields} FROM edition WHERE cup IN (SELECT unnest(?))
        """, [list(cups)])
        names = [c[0] for c in result.description]
        return [dict(zip(names, row, strict=True)) for row in result.fetchall()]


def cents(value):
    require(value is not None, "Missing amount")
    number = Decimal(str(value)) * 100
    require(number.is_finite() and number >= 0 and number == int(number), "Invalid amount")
    return int(number)


def unique(rows):
    index = {}
    for row in rows:
        cup = row["cup"]
        require(re.fullmatch(r"[A-Z][0-9]{2}[A-Z][0-9]{11}", cup), "Invalid CUP")
        require(cup not in index, f"Ambiguous CUP: {cup}")
        index[cup] = row
    return index


def reconcile(municipal, projects, payments):
    projects, payments = unique(projects), unique(payments)
    require(payments.keys() <= projects.keys() <= municipal.keys(), "Unmatched rows")
    result = []
    for cup, row in sorted(projects.items()):
        project = municipal[cup]
        name = IMPLEMENTERS.get(row["cf_soggetto_attuatore"])
        require(name and name.casefold() == row["soggetto_attuatore"].casefold()
                == project["attuatore"].casefold(), f"Implementer: {cup}")
        require(row["missione"] == project["mission"].split()[0]
                and row["componente"] == project["component"].split()[0], f"Scope: {cup}")
        require(row["clp"] and row["submeasure"], f"Missing project identification: {cup}")
        total, pnrr = cents(row["total"]), cents(row["pnrr"])
        require(0 < pnrr <= total, f"Funding: {cup}")
        item = dict(cup=cup, clp=row["clp"], submeasure=row["submeasure"], implementer=name,
                    fundedTotal=total / 100, fundedPnrr=pnrr / 100, paidTotal=None, paidPnrr=None)
        if cup in payments:
            linked = payments[cup]
            require(linked["clp"] == row["clp"] and linked["submeasure"] == row["submeasure"]
                    and cents(linked["total"]) == total and cents(linked["pnrr"]) == pnrr,
                    f"Payment keys or funding mismatch: {cup}")
            paid = cents(linked["pagamento_totale"])
            paid_pnrr = cents(linked["pagamento_pnrr"])
            require(paid_pnrr <= paid <= total and paid_pnrr <= pnrr, f"Payments: {cup}")
            item.update(paidTotal=paid / 100, paidPnrr=paid_pnrr / 100)
        result.append(item)
    return result


def generate(directory, download):
    municipal = unique(json.loads(SNAPSHOT.read_text(encoding="utf-8"))["pnrr"]["projects"])
    editions = {key: read_edition(directory, key, municipal, download) for key in EDITION}
    projects = reconcile(municipal, editions["progetti"], editions["pagamenti"])
    require(len(projects) == 19 and sum(p["paidTotal"] is not None for p in projects) == 17,
            "Review changed coverage before publishing")
    report = {
        "checkedAt": "2026-12-12",
        "referenceDate": REFERENCE_DATE,
        "sourceUrl": CATALOGUE + "pagamenti-dei-progetti-del-pnrr.html",
        "mirrorUrl": MIRROR,
        "notesUrl": NOTES,
        "projects": projects,
    }
    return json.dumps(report, ensure_ascii=False, indent=2) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sources", type=Path, help="Local verified mirror files (offline)")
    parser.add_argument("--check", action="store_true", help="Compare without writing")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as temp:
        result = generate(args.sources or Path(temp), args.sources is None)
    if args.check:
        require(OUTPUT.read_text(encoding="utf-8") == result, "Public projection mismatch")
    else:
        OUTPUT.write_text(result, encoding="utf-8")
