"""MIM, distribuzioni 2024/25. Si pubblicano solo aggregati per edificio."""

import csv
import io
import re
from collections import Counter, defaultdict

YEAR = "202425"
BASE = "https://dati.istruzione.it/opendata/opendata/catalogo/elements1/"
URL = {
    name: BASE + code + "2021" + YEAR + "20250806.csv"
    for name, code in (("edifici", "EDIANAGRAFESTA"), ("accesso", "EDISUPBARARCSTA"))
}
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
        if r["CODICECOMUNE"].strip().upper() != "M208":
            continue
        key = r["CODICEEDIFICIO"].strip()
        if (
            not re.fullmatch(r"[0-9]+", key)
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
    return data
