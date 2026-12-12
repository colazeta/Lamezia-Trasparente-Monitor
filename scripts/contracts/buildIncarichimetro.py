"""Generate the civic supplier index. Run after refreshing anac-authority and
anac-awards: python3 scripts/contracts/buildIncarichimetro.py /private/zip-cache

Pass --urls to print the official ANAC Aggiudicatari downloads required. Supply
fresh ZIP files under their original names outside the repository. No network
requests at build time. Source: https://dati.anticorruzione.it/opendata/dataset/aggiudicatari
CC BY-SA 4.0, reused for public procurement transparency. Publish only a subset
with explicit corporate designations, no raw tax IDs or individual enterprises.
A company key is a digest of a validated identifier, never inferred from names.
This edition uses the six-column CSV series, separate from the richer operator
schema. Join only to the same CIG in the corresponding Aggiudicazioni release,
requiring one value of the award field per CIG. Some updates carry -1 as
a placeholder. This field is never a join key. Missing or conflicting CIG
evidence is excluded. Use Python 3.11+ and fresh downloads without preserving
remote timestamps (the acquisition day is taken from local ZIP write time).

Example refresh, in a shell with curl and a private temporary directory:
    cache=$(mktemp -d)
    python3 scripts/contracts/buildIncarichimetro.py --urls | while read -r url; do
        curl --fail --retry 2 -o "$cache/${url##*/}" "$url" || exit 1
    done
    python3 scripts/contracts/buildIncarichimetro.py "$cache"
Remove the private temporary directory after verifying the output.
"""
import csv
import hashlib
import io
import json
import re
import sys
import zipfile
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data/public/contracts"
OUTPUT = ROOT / "artifacts/lamezia-trasparente/src/data/generated/incarichimetroAwards.json"
HEADER = ["cig", "ruolo", "codice_fiscale", "denominazione", "tipo_soggetto", "id_aggiudicazione"]
SINGLE = "OPERATORE ECONOMICO MONOSOGGETTIVO"
ROLES = {SINGLE, "MANDATARIA", "MANDANTE", "CONSORZIO STABILE"}
ENTITY = re.compile(r"\b(?:S\.?R\.?L\.?S?|S\.?P\.?A|SOCIET[AÀ]|CONSORZIO|ASSOCIAZIONE)\b")


def identity(code, name, kind):
    if (kind == "DITTA INDIVIDUALE" or not ENTITY.search(name)
            or re.search(r"@|[0-9]{7}|\b[A-Z]{6}[0-9]{2}[A-Z]", name)
            or not re.fullmatch(r"[0-9]{11}", code) or len(set(code)) == 1):
        return None
    digits = list(map(int, code))
    total = sum(digits[::2]) + sum(2*n - 9*(n > 4) for n in digits[1::2])
    if total % 10:
        return None
    return hashlib.sha256(f"IT-CODICE-FISCALE:{code}".encode()).hexdigest()[:32]


def generate(cache):
    awards = json.loads((DATA / "anac-awards/latest.json").read_text())
    authority = json.loads((DATA / "anac-authority/latest.json").read_text())
    urls = [a["url"].replace("aggiudicazioni", "aggiudicatari") for a in awards["consultedArchives"]]
    if cache == "--urls":
        print(*urls, sep="\n")
        return
    contracts = {r["cig"]: r for r in authority["records"]
                 if r["contractingAuthorityTaxId"] == "00301390795" and r["recordId"]}
    lots = Counter(r["recordId"] for r in contracts.values())
    tracked = {r["cig"]: r for r in awards["records"] if r["cig"] in contracts
               and r["outcome"] == "AGGIUDICATA" and contracts[r["cig"]]["outcome"] == "AGGIUDICATA"}
    archives, records = [], []
    for index, url in enumerate(urls):
        if not url.startswith("https://dati.anticorruzione.it/opendata/download/dataset/aggiudicatari/filesystem/"):
            raise ValueError(url)
        path = Path(cache) / url.split("/")[-1]
        wanted = {c for c, a in tracked.items() if a["sourceArchiveUrl"].replace("aggiudicazioni", "aggiudicatari") == url}
        found = defaultdict(list)
        with zipfile.ZipFile(path) as archive, path.open("rb") as source:
            member, = [f for f in archive.namelist() if f.endswith(".csv")]
            stream = io.TextIOWrapper(archive.open(member), encoding="utf-8-sig", newline="")
            rows = csv.reader(stream, delimiter=";")
            if next(rows) != HEADER:
                raise ValueError(f"Unknown schema: {member}")
            for number, (cig, role, code, name, kind, award) in enumerate(rows, 1):
                if cig in wanted:
                    found[cig].append((role, code, " ".join(name.split()), kind, award, number))
            archives.append(dict(url=url, member=member, recordsScanned=number,
                                 sha256=hashlib.file_digest(source, "sha256").hexdigest()))
        for cig, rows in found.items():
            if len({r[4] for r in rows}) != 1 or not rows[0][4]:
                continue
            contract, award = contracts[cig], tracked[cig]
            for role, code, name, kind, _, number in rows:
                key = identity(code, name, kind)
                if role not in ROLES or not key:
                    continue
                records.append(dict(cig=cig, name=name, operatorKey=key, role=role,
                                    tenderId=contract["recordId"], lotCount=lots[contract["recordId"]],
                                    cpv=contract["cpvCode"], category=contract["cpvDescription"],
                                    solo=role == SINGLE and len(rows) == 1,
                                    date=award["awardDate"], amount=award["awardAmount"],
                                    archive=index, row=number))
    result = dict(checkedAt=datetime.fromtimestamp(max((Path(cache) / u.split("/")[-1]).stat().st_mtime
                                                      for u in urls), timezone.utc).date().isoformat(),
                  licenceUrl=awards["source"]["licenceUrl"], awardsAt=awards["generatedAt"],
                  authorityAt=authority["generatedAt"], archives=archives, records=records)
    if not records:
        raise ValueError("No verifiable awardees")
    OUTPUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    generate(sys.argv[1])
