"""Build the supplier observations from private input files. See docs/contracts/riscontri-fornitori.md."""
import argparse
import csv
import hashlib
import json
import re
import unicodedata
from collections import defaultdict
from datetime import date, datetime
from pathlib import Path
from urllib.parse import urlsplit

from openpyxl import load_workbook

from buildIncarichimetro import OUTPUT as AWARDS, identity


OUTPUT = AWARDS.with_name("fornitoriRiscontri.json")
AGCM_HEADERS = (
    "Procedimento", "Codice fiscale", "Sede Legale", "Società", "Data Decisione",
    "Esito", "Rating", "Scadenza Revoca Annullamento Sospensione",
)
WL_LABELS = {
    "listed": "Iscrizione riportata nell’elenco",
    "renewal_update_in_progress": "Rinnovo o aggiornamento in corso nell’edizione",
    "pending": "Domanda di iscrizione nell’edizione",
}


def sha(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def stem(name):
    value = unicodedata.normalize("NFKD", name.upper())
    value = re.sub(r"[^A-Z0-9]", "", value)
    value = value.removeprefix("SOCIETA").removeprefix("COOPERATIVASOCIALE")
    return re.split(r"SOCIETA|SRL|SPA|SCARL|SAS|SOCBENEFIT|ONLUS|COOPERATIVA", value)[0]


def candidate(code, suppliers):
    # Group by exact ID before checking names or status so duplicate rows,
    # including conflicting ones, cannot be reduced to a single observation.
    if not isinstance(code, str) or not re.fullmatch(r"[0-9]{11}", code):
        return None
    key = hashlib.sha256(f"IT-CODICE-FISCALE:{code}".encode()).hexdigest()[:32]
    return key if key in suppliers else None


def compatible(key, code, name, suppliers):
    # Reuse ANAC checksum and digest. The name can only veto an exact ID match.
    if not name:
        return False
    other = stem(name)
    for corporate_name in suppliers[key]:
        if identity(code, corporate_name, "") != key:
            continue
        base = stem(corporate_name)
        if base and other and (base == other or (
            min(len(base), len(other)) >= 3 and
            (base.startswith(other) or other.startswith(base) or base[:12] == other[:12])
        )):
            return True
    return False


def as_date(value):
    if isinstance(value, datetime):
        return value.date()
    return date.fromisoformat(str(value))


def parse_agcm(path, suppliers, checked):
    workbook = load_workbook(path, read_only=True, data_only=True)
    try:
        iterator = workbook.active.values
        intro = next(iterator)
        if intro[0] != "Aggiornamento del" or tuple(" ".join(str(x).split()) for x in next(iterator)) != AGCM_HEADERS:
            raise ValueError("Unexpected AGCM layout")
        edition = as_date(intro[1])
        if edition > checked:
            raise ValueError("Future AGCM edition")
        found = defaultdict(list)
        for n, row in enumerate(iterator, 3):
            key = candidate(row[1], suppliers)
            if key:
                found[key].append((n, row))
        records = []
        for key, matches in sorted(found.items()):
            if len(matches) != 1:
                continue
            n, (docket, code, _, name, decision, status, stars, expiry) = matches[0]
            if (not compatible(key, code, name, suppliers)
                    or status not in ("Rating Attribuito", "Rating Rinnovato")
                    or not re.fullmatch(r"RT[0-9]+", str(docket))
                    or not re.fullmatch(r"\*{1,2}\+{0,2}|\*\*\*", str(stars))):
                continue
            if not (as_date(decision) <= edition < as_date(expiry)):
                continue
            records.append(dict(operatorKey=key, row=n, docket=docket, rating=stars,
                                renewed=status == "Rating Rinnovato",
                                date=as_date(decision).isoformat(), expires=as_date(expiry).isoformat()))
        return dict(sha256=sha(path), edition=edition.isoformat(), records=records)
    finally:
        workbook.close()


def parse_whitelist(path, manifest, suppliers, checked):
    snapshot = json.loads(manifest.read_text())
    reference = snapshot["files"]["registry.csv"]
    if (snapshot["repository"] != "colazeta/italian-anti-mafia-whitelist"
            or path.stat().st_size != reference["bytes"] or sha(path) != reference["sha256"]):
        raise ValueError("Unverified White List release")
    authorities, dates = set(), set()
    observations = defaultdict(list)
    with path.open(encoding="utf-8-sig", newline="") as stream:
        for n, row in enumerate(csv.DictReader(stream), 2):
            authorities.add(row["authority_name"])
            edition = as_date(row["reference_date"])
            if edition > checked:
                raise ValueError("Future White List edition")
            dates.add(edition)
            key = candidate(row["identifiers"], suppliers)
            if key:
                observations[key, row["authority_name"], row["register_name"]].append((n, row))
    records = []
    for (key, authority, register), entries in sorted(observations.items()):
        if len(entries) != 1:
            continue
        n, row = entries[0]
        status = row["source_status"]
        # A qualified listing cannot be reduced to the ordinary listing label.
        if (not compatible(key, row["identifiers"], row["name"], suppliers)
                or status not in WL_LABELS or (status == "listed" and row["outcome_raw"].strip())):
            continue
        url = row["source_page_url"]
        parsed = urlsplit(url)
        if (parsed.scheme != "https" or parsed.netloc != "prefettura.interno.gov.it"
                or not parsed.path.startswith("/it/prefetture/")
                or parsed.query or parsed.fragment
                or re.search(r"@|[0-9]{7}|\b[A-Z]{6}[0-9]{2}[A-Z]", authority + register + url, re.I)
                or not re.fullmatch(r"[a-f0-9]{64}", row["capture_sha256"])):
            continue
        if register.startswith("White List — Prefettura di "):
            register = "White List"
        expiry = row["observed_expiry_date"]
        records.append(dict(operatorKey=key, row=n, source=authority, register=register,
                            status=status, label=WL_LABELS[status], url=url,
                            date=row["reference_date"],
                            expires=as_date(expiry).isoformat() if expiry else None,
                            captureSha256=row["capture_sha256"]))
    return dict(release=snapshot["release_tag"], sha256=reference["sha256"],
                authorities=len(authorities), first=min(dates).isoformat(),
                last=max(dates).isoformat(), records=records)


def build(directory, checked):
    awards = json.loads(AWARDS.read_text())
    suppliers = defaultdict(set)
    for award in awards["records"]:
        suppliers[award["operatorKey"]].add(award["name"])
    result = dict(checkedAt=checked.isoformat(), awardsSha256=sha(AWARDS),
                  agcm=parse_agcm(directory / "agcm.xlsx", suppliers, checked),
                  whitelist=parse_whitelist(directory / "wl-data.csv",
                                            directory / "public_snapshot.json", suppliers, checked))
    if not result["agcm"]["records"] or not result["whitelist"]["records"]:
        raise ValueError("Empty result, review input archives")
    return json.dumps(result, ensure_ascii=False, indent=2) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--checked", required=True, type=date.fromisoformat,
                        help="Actual consultation date YYYY-MM-DD")
    parser.add_argument("--verify", action="store_true")
    args = parser.parse_args()
    output = build(args.directory, args.checked)
    if args.verify:
        if OUTPUT.read_text() != output:
            raise SystemExit("Supplier observations have changed. Review before publishing.")
    else:
        OUTPUT.write_text(output)
