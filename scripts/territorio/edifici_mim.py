"""MIM, distribuzioni 2024/25. Si pubblicano solo aggregati per edificio."""

import csv
import io
import re
from collections import Counter, defaultdict

import fonti_atlante

YEAR = "202425"
EXPECTED = dict(
    year=YEAR, buildings=60, yes=48, no=0, unknown=12, missing=0, conflicting=0
)
BASE = "https://dati.istruzione.it/opendata/opendata/catalogo/elements1/"
URL = {
    name: BASE + code + "2021" + YEAR + "20250806.csv"
    for name, code in (("edifici", "EDIANAGRAFESTA"), ("accesso", "EDISUPBARARCSTA"))
}
ARCHIVE = (
    "https://media.githubusercontent.com/media/Eugenix94/Italienation/"
    "47b9fed5f9f92cb0f24b1943f0f66af3aa92f110/local_data/MinIstruzione/Edifici/"
)
COPIES = {key: ARCHIVE + url.rsplit("/", 1)[1] for key, url in URL.items()}
# CSV del 6 agosto 2025, normalizzati solo i terminatori di riga.
DIGEST = {
    "edifici": "891522e97042a37152b9b0be83d18fd770eeab112d0805303e62938340f421a2",
    "accesso": "627a7dcd8a25cc7497b551f65f48fed0b09702469d0fa37322414085ad696463",
}


def provenance():
    return {
        "publisher": "Ministero dell’Istruzione e del Merito",
        "edition": "2025-08-06",
        "unit": "Edificio scolastico statale distinto per CODICEEDIFICIO",
        "municipalityField": "CODICECOMUNE (ISTAT)",
        "responseField": FIELD,
        "crossCheck": "https://huggingface.co/datasets/diatribe00/italian-schools-opendata/tree/41af6cccbffb7531216d4bcd862d06df8558cfbf/data/edifici",
        "limit": "Gli accorgimenti dichiarati non certificano la piena accessibilità. Non definito non equivale ad assente.",
    }


def fetch(key):
    return fonti_atlante.verified(
        "MIM " + key, URL[key], COPIES[key], DIGEST[key], csv=True
    )


FIELD = "ACCORGIMENTISUPERAMENTOBARRIEREARCHITETTONICHE"


def records(raw, required):
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw.decode("cp1252")
    head = text.splitlines()[0]
    reader = csv.DictReader(
        io.StringIO(text), delimiter=";" if head.count(";") > head.count(",") else ","
    )
    reader.fieldnames = [s.strip().upper() for s in reader.fieldnames]
    if not {"ANNOSCOLASTICO", "CODICEEDIFICIO", *required} <= set(reader.fieldnames):
        raise ValueError("Tracciato MIM non riconosciuto")
    for row in reader:
        if None in row or None in row.values() or row["ANNOSCOLASTICO"].strip() != YEAR:
            raise ValueError("Anno o record MIM non valido")
        yield row


def join(anag, access):
    keys = set()
    for r in records(anag, ["CODICECOMUNE", "DESCRIZIONECOMUNE"]):
        if r["CODICECOMUNE"].strip() != "079160":
            if r["DESCRIZIONECOMUNE"].strip().upper() == "LAMEZIA TERME":
                raise ValueError("Codice ISTAT discordante")
            continue
        key = r["CODICEEDIFICIO"].strip()
        if (
            not re.fullmatch(r"079160[0-9]{4}", key)
            or r["DESCRIZIONECOMUNE"].strip().upper() != "LAMEZIA TERME"
        ):
            raise ValueError("Anagrafe MIM incoerente")
        keys.add(key)
    states = defaultdict(set)
    for r in records(access, [FIELD]):
        key = r["CODICEEDIFICIO"].strip()
        if key in keys:
            value = r[FIELD].strip().upper()
            if value not in ("SI", "NO", "NON DEFINITO", "", "-"):
                raise ValueError("Valore MIM inatteso")
            states[key].add(value if value in ("SI", "NO") else "ND")
    counts = Counter()
    for key in keys:
        values = states[key]
        if len(values) > 1:
            counts["mixed"] += 1
        else:
            counts[next(iter(values), "absent")] += 1
    return dict(
        year=YEAR,
        buildings=len(keys),
        yes=counts["SI"],
        no=counts["NO"],
        unknown=counts["ND"],
        missing=counts["absent"],
        conflicting=counts["mixed"],
    )


def validate(data):
    totals = [data[k] for k in ("yes", "no", "unknown", "missing", "conflicting")]
    if (
        data["year"] != YEAR
        or any(type(n) is not int or n < 0 for n in totals)
        or sum(totals) != data["buildings"]
        or not 20 <= data["buildings"] <= 200
        or data["missing"] > 0.2 * data["buildings"]
    ):
        raise ValueError("Verificare copertura e denominatore MIM")


def build(get):
    data = join(get("edifici"), get("accesso"))
    validate(data)
    if data != EXPECTED:
        raise ValueError("Risultati difformi dal riscontro tra CSV e Parquet")
    return data
