"""Verifica offline del contratto editoriale. Non stampa dati della seduta."""
from collections import Counter
import json
from pathlib import Path
import sys

from jsonschema import Draft202012Validator, FormatChecker

SCHEMA = json.loads(Path(__file__).with_name("contratto.schema.json").read_text())
FIELDS = SCHEMA["properties"]
VALIDATOR = Draft202012Validator(SCHEMA, format_checker=FormatChecker())


def check(ok, rule):
    if not ok:
        raise ValueError(rule)


def relations(schema, value, data):
    if "x-ref" in schema:
        check(value in data[schema["x-ref"]], "Riferimento assente in " + schema["x-ref"])
    if isinstance(value, dict):
        for key, child in value.items():
            spec = schema.get("properties", {}).get(key, schema.get("additionalProperties"))
            relations(spec, child, data)
    elif isinstance(value, list):
        for child in value:
            relations(schema["items"], child, data)


def validate(d):
    err = next(VALIDATOR.iter_errors(d), None)
    if err:
        raise ValueError("Struttura non valida: " + str(err.validator))
    relations(SCHEMA, d, d)
    check(d["revisione"] != d.get("precedente"), "Revisione circolare")
    days = d["giorni"]
    allowed = {k: {p["giorno"]} for k, p in d["punti"].items()}
    slots = set()
    for item in [*d["punti"].values(), *d["riprese"].values()]:
        key = item["giorno"], item["numero"]
        check(key not in slots, "Numero duplicato nella giornata")
        slots.add(key)
        if "punto" in item:
            original = d["punti"][item["punto"]]["giorno"]
            check(days[original]["data"] < days[key[0]]["data"], "Ripresa non successiva")
            allowed[item["punto"]].add(key[0])

    for name in FIELDS:
        if name == "fonti" or not isinstance(d.get(name), dict):
            continue
        rows = [d[name]] if name == "seduta" else d[name].values()
        for row in rows:
            types = {d["fonti"][f]["tipo"] for f in row["fonti"]}
            kind = row["verifica"]
            if kind != "da_verificare":
                expected = {"audio": {"video"}, "atto": {"atto", "verbale"}}
                check(types & expected.get(kind, {kind}), "Fonte incompatibile in " + name)
            if name in ("atti", "voti"):
                check(kind == "atto", "Occorre un atto o un verbale")
            if name == "registrazioni":
                check(row["video"] in row["fonti"] and d["fonti"][row["video"]]["tipo"] == "video",
                      "Registrazione senza video")
            if name == "incarichi":
                check(row.get("al", row["dal"]) >= row["dal"], "Durata incarico")
            if "punto" in row and "giorno" in row:
                check(row["giorno"] in allowed[row["punto"]], "Giornata errata")
            if name == "discussioni":
                check(all(row["giorno"] in allowed[p] for p in row["punti"]), "Discussione fuori agenda")
            if "avvioMs" in row or "fineMs" in row or "registrazione" in row:
                check("avvioMs" in row and "registrazione" in row, "Rimando incompleto")
                rec = d["registrazioni"][row["registrazione"]]
                day = row.get("giorno") or d["discussioni"][row["discussione"]]["giorno"]
                check(rec["giorno"] == day and rec["video"] in row["fonti"], "Video errato")
                end = row.get("fineMs", row["avvioMs"] + 1)
                check(row["avvioMs"] < end <= rec.get("durataMs", end), "Intervallo errato")

    for item in d["interventi"].values():
        if "incarico" in item:
            role = d["incarichi"][item["incarico"]]
            date = days[d["discussioni"][item["discussione"]]["giorno"]]["data"]
            check(item["soggetto"] == role["soggetto"] and role["dal"] <= date <= role.get("al", date),
                  "Incarico incompatibile")
    for key, row in d["posizioni"].items():
        for other in row.get("replicaA", []):
            check(other != key and d["posizioni"][other]["discussione"] == row["discussione"],
                  "Replica incompatibile")
        for link in row.get("interventi", []):
            speech = d["interventi"][link]
            check(speech["discussione"] == row["discussione"] and speech["soggetto"] in row["soggetti"],
                  "Intervento incompatibile")
    for table, field, target in (("impegni", "decisione", "decisioni"),
                                 ("emendamenti", "proposta", "proposte"),
                                 ("decisioni", "votazione", "votazioni")):
        for row in d[table].values():
            if field in row:
                parent = d[target][row[field]]
                check(parent["punto"] == row["punto"] and parent.get("giorno") == row.get("giorno"),
                      "Oggetto incompatibile")
    for decision in d["decisioni"].values():
        if "nota" in decision:
            check(d["fonti"][decision["nota"]]["tipo"] == "nota", "Nota non documentata")
    for key, ballot in d["votazioni"].items():
        group = ballot.get("emendamenti", [])
        check(bool(group) == (ballot["fase"] == "emendamento") and
              all(d["emendamenti"][e]["punto"] == ballot["punto"] for e in group),
              "Emendamenti incompatibili")
        votes = [v for v in d["voti"].values() if v["votazione"] == key]
        check(bool(votes) == (ballot["modalita"] == "nominale"), "Appello nominale incompatibile")
        check("scrutinio" not in ballot or "totali" not in ballot, "Doppio conteggio")
        if "scrutinio" in ballot:
            s = ballot["scrutinio"]
            total = sum(s["preferenze"]) + s["bianche"] + s.get("nulle", 0)
        else:
            total = sum(ballot.get("totali", {}).values())
        if "presenti" in ballot and ("scrutinio" in ballot or "totali" in ballot):
            check(total == ballot["presenti"], "Totale incoerente")
        if votes:
            check("totali" in ballot and ballot["verifica"] == "atto", "Appello privo di riscontro")
            people = set()
            for v in votes:
                person = d["soggetti"][v["persona"]]
                check(person["tipo"] == "persona" and "idCanonico" in person, "Identità non verificata")
                check(any(f in ballot["fonti"] and d["fonti"][f]["tipo"] in ("verbale", "atto")
                          for f in v["fonti"]), "Appello senza atto comune")
                people.add(person["idCanonico"])
            counts = Counter(v["scelta"] for v in votes)
            totals = ballot["totali"]
            expected = Counter(favorevole=totals["favorevoli"], contrario=totals["contrari"],
                               astenuto=totals["astenuti"])
            check(len(people) == len(votes) and counts == expected, "Appello incoerente")


def unique(pairs):
    check(len(dict(pairs)) == len(pairs), "Chiave duplicata")
    return dict(pairs)


if __name__ == "__main__":
    try:
        validate(json.loads(Path(sys.argv[1]).read_text(), object_pairs_hook=unique))
    except (ValueError, OSError, IndexError) as exc:
        sys.exit(str(exc) if type(exc) is ValueError else "File assente o JSON non valido")
    print("Contratto verificato. Nessuna autorizzazione alla pubblicazione.")
