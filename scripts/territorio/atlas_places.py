"""Reproduce the 2021 place directory. The input ZIP stays outside Git."""

import argparse
import csv
import hashlib
import io
import json
import re
import tempfile
import unicodedata
import zipfile
from collections import Counter
from pathlib import Path

TOWN = "079160"
SOURCE = "https://www.istat.it/storage/cartografia/basi_territoriali/2021/R18_21.zip"
DIGEST = "7247e32a7ebe691db1cca82091fc04871be5b42f4a53f01b0ec1ea6ce6b3a2b1"
TARGET = Path(__file__).resolve().parents[2] / "artifacts/lamezia-trasparente/src/data/atlas-places.json"


def rows(archive, table):
    content = archive.read(f"TAB/{table}_R18_21.csv").decode("utf-16")
    return [row for row in csv.DictReader(io.StringIO(content), delimiter="\t")
            if row["PRO_COM"].zfill(6) == TOWN]


def code(row, key, width):
    value = row[key].zfill(width)
    if not re.fullmatch(r"[0-9]+", row[key]) or len(value) != width or not value.startswith(TOWN):
        raise ValueError(f"{key} non valido: {row[key]!r}")
    return value


def build(path):
    raw = path.read_bytes()
    if hashlib.sha256(raw).hexdigest() != DIGEST:
        raise ValueError("Archivio ISTAT diverso dalla versione verificata. Riesaminare prima di pubblicare.")
    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
        places = {}
        for row in rows(archive, "LOC"):
            key = code(row, "LOC21_ID", 11)
            name = row["NOME"].strip()
            if key in places or not name or key[6] != row["TIPO_LOC"] or key[6] not in "123":
                raise ValueError(f"Località duplicata, mancante o incoerente: {key}")
            places[key] = name
        sections = set()
        linked = Counter()
        for row in rows(archive, "SEZ"):
            section = code(row, "SEZ21_ID", 13)
            if section[6:].startswith(("888888", "999999")):
                continue
            key = code(row, "LOC21_ID", 11)
            if section in sections or row["TIPO_LOC"] != key[6]:
                raise ValueError(f"Sezione duplicata o tipo incoerente: {section}")
            sections.add(section)
            if row["TIPO_LOC"] != "4":
                if key not in places:
                    raise ValueError(f"Località non censita: {key}")
                linked[key] += 1
        if rows(archive, "ASC1"):
            raise ValueError("Nuova suddivisione subcomunale da verificare")
    if len(sections) != 317 or len(places) != 69 or set(linked) != set(places) or sum(linked.values()) != 218:
        raise ValueError("Copertura diversa da quella verificata")
    # Names are display labels only. Never merge IDs that share a search key.
    labels = Counter(re.sub("[^a-z0-9]", "", unicodedata.normalize("NFKD", name.casefold()))
                     for name in places.values())
    return {
        "source": "ISTAT · Basi territoriali 2021, Calabria",
        "sourceUrl": SOURCE,
        "archiveSha256": DIGEST,
        "referenceDate": "2021-12-31",
        "verifiedAt": "2026-12-12",
        "licence": "CC BY 4.0",
        "licenceUrl": "https://creativecommons.org/licenses/by/4.0/deed.it",
        "method": "NOME da TAB/LOC_R18_21.csv per LOC21_ID, verificato con TAB/SEZ_R18_21.csv.",
        "limits": "Località statistiche ISTAT, senza confini di quartiere. Case sparse escluse dai nomi.",
        "namedSections": sum(linked.values()),
        "unnamedSections": len(sections) - sum(linked.values()),
        "ambiguousNames": sum(n > 1 for n in labels.values()),
        "places": dict(sorted(places.items())),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--write", action="store_true", help="Replace the generated file only after validation")
    args = parser.parse_args()
    output = (json.dumps(build(args.archive), ensure_ascii=False, indent=2) + "\n").encode()
    if args.write:
        with tempfile.NamedTemporaryFile(dir=TARGET.parent, delete=False) as tmp:
            tmp.write(output)
        Path(tmp.name).replace(TARGET)
    elif not TARGET.exists() or TARGET.read_bytes() != output:
        raise SystemExit("Indice assente o diverso dal risultato della verifica")
    print("69 località, 218 sezioni collegate e 99 sezioni di case sparse.")


if __name__ == "__main__":
    main()
