"""Confronta il primo turno di Lamezia 2025 tra data/processed e i CSV dell'atlante.

Uso: python check_repo.py data/processed percorso/elezioni/2025/v01
Solo letture locali, senza dipendenze esterne. Codice di uscita 1 se i dati divergono.
Le elaborazioni condividono la fonte comunale e non convalidano i perimetri.
"""

import argparse
import csv
import hashlib
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ELECTION = "comunali_lamezia_2025"
SECTIONS = set(range(1, 79))
# Chiavi del primo turno, indipendenti dall'ordine delle righe nei due archivi.
NAMES = {
    "LO MORO DORIS": ("lomoro1", "Doris Lo Moro", "Lo Moro"),
    "BEVILACQUA GIANPAOLO": ("bevila1", "Gianpaolo Bevilacqua", "Bevilacqua"),
    "MURONE MARIO": ("murone1", "Mario Murone", "Murone"),
}
TURNOUT = {"registered_voters": "elettori", "voters": "votanti1", "valid_votes": "validi1"}
# VOTI_NULLI è separato da NULLE negli XML del Comune. Manca nel vecchio CSV.
NULL_VOTES = {13: 7, 17: 2, 34: 6}


def require(ok, label):
    if not ok:
        raise ValueError(label)


def rows(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream, strict=True))


def unique(records, key, label):
    result = {key(r): r for r in records}
    require(len(result) == len(records), f"{label} contiene chiavi duplicate")
    return result


def compare_sources(processed, atlas, turnout):
    """Verifica i quattro XML comuni quando è disponibile anche l'archivio grezzo."""
    raw = processed.parent / "raw" / "comune_lamezia"
    report = processed / "source_documents.csv"
    manifest = atlas / "fonti.csv"
    if not (raw.is_dir() and report.is_file() and manifest.is_file()):
        print("XML originali o manifesti assenti. Verifica delle impronte saltata.")
        return
    files = {f"{kind}_{level}_79160.xml" for kind in ("SEZ", "TOT") for level in (1, 2)}
    recent = {r["url"]: r for r in rows(manifest) if r["file"] in files}
    old = {r["url"]: r for r in rows(report) if r["url"] in recent}
    require(len(old) == len(recent) == 4, "Mancano riferimenti XML comuni")
    changed = 0
    for url, ref in old.items():
        data = (raw / Path(ref["local_path"]).name).read_bytes()
        require(hashlib.sha256(data).hexdigest() == ref["checksum_sha256"], "Impronta XML locale errata")
        if recent[url]["file"] == "SEZ_1_79160.xml":
            for node in ET.fromstring(data).findall("SV"):
                section = int(node.get("NUMERO"))
                for column, attribute in (
                    ("blank_ballots", "BIANCHE"),
                    ("null_ballots", "NULLE"),
                    ("contested_ballots", "VCNAS_TOT"),
                ):
                    require(
                        int(turnout[section][column]) == int(node.get(attribute)),
                        f"Sezione {section}, discordanza XML per {column}",
                    )
                require(
                    int(node.get("VOTI_NULLI")) == NULL_VOTES.get(section, 0),
                    f"Sezione {section}, discordanza XML per voti nulli",
                )
        if ref["checksum_sha256"] != recent[url]["sha256"]:
            # Ricostruzione in memoria delle sole aggiunte di presentazione del portale.
            data = data.replace(b"<CONS ", b'<CONS xmlns:xhtml="http://www.w3.org/1999/xhtml" ', 1)
            data = data.replace(
                b"<COM>", b'<xhtml:script src="include/xslt-polyfill.min.js"></xhtml:script><COM>', 1
            )
            require(
                hashlib.sha256(data).hexdigest() == recent[url]["sha256"],
                "Variazione XML da verificare in " + recent[url]["file"],
            )
            changed += 1
    print(f"XML comuni verificati: 4. Con sole aggiunte XHTML di presentazione: {changed}.")


def check(processed, atlas):
    def repo(file):
        return [
            r
            for r in rows(processed / (file + ".csv"))
            if r["election_id"] == ELECTION and r.get("round", "1") == "1"
        ]

    def by_section(file):
        table = unique(repo(file), lambda r: int(r["section_number"]), file)
        require(set(table) == SECTIONS, "Sezioni mancanti o inattese in " + file)
        return table

    result = unique(rows(atlas / "risultati_2025.csv"), lambda r: int(r["sezione"]), "Risultati")
    require(set(result) == SECTIONS, "Sezioni mancanti o inattese nell'atlante")
    by_section("sections")
    turnout = by_section("turnout_section")
    candidates = unique(repo("mayor_candidates"), lambda r: r["mayor_candidate_id"], "Candidati")
    require(
        len(candidates) == 3 and {r["candidate_name"] for r in candidates.values()} == set(NAMES),
        "Anagrafica candidati diversa",
    )
    people = {i: NAMES[r["candidate_name"]] for i, r in candidates.items()}
    names = unique(rows(atlas / "liste_2025.csv"), lambda r: r["nome"], "Liste dell'atlante")
    groups = unique(repo("lists"), lambda r: r["list_id"], "Liste esistenti")
    require(
        len(names) == len(groups) == 14
        and {int(r["lista"]) for r in names.values()} == set(range(1, 15))
        and set(names) == {r["list_name"] for r in groups.values()},
        "Anagrafica liste diversa",
    )
    labels = {}
    for key, group in groups.items():
        item = names[group["list_name"]]
        labels[key] = f"l{int(item['lista']):02d}"
        require(
            people[group["mayor_candidate_id"]][1] == item["candidato"],
            "Collegamento candidato errato per " + labels[key],
        )

    def matrix(file, field, columns):
        data = unique(repo(file), lambda r: (int(r["section_number"]), r[field]), file)
        require(
            set(data) == {(s, ident) for s in SECTIONS for ident in columns},
            "Combinazioni mancanti o inattese in " + file,
        )
        for (s, ident), row in data.items():
            name = columns[ident]
            require(int(row["votes"]) == int(result[s][name]) >= 0, f"Voti discordanti, sezione {s}, {name}")

    mayors = {k: v[0] for k, v in people.items()}
    matrix("votes_mayor_section", "mayor_candidate_id", mayors)
    matrix("votes_list_section", "list_id", labels)
    totals = rows(atlas / "totali_2025.csv")
    require(len(totals) == 1 and totals[0]["sezione"] == "COMUNE", "Totale comunale assente o duplicato")
    for col in [*TURNOUT.values(), *mayors.values(), "val_liste", *labels.values()]:
        require(sum(int(r[col]) for r in result.values()) == int(totals[0][col]), "Totale diverso per " + col)

    for s, row in turnout.items():
        for key, field in TURNOUT.items():
            require(int(row[key]) == int(result[s][field]) >= 0, f"Sezione {s}, discordanza per {field}")
        residual = int(row["voters"]) - sum(
            int(row[k]) for k in ("valid_votes", "blank_ballots", "null_ballots", "contested_ballots")
        )
        require(residual == NULL_VOTES.get(s, 0), f"Sezione {s}, verificare la quadratura dei voti nulli")

    for label, row in [*result.items(), ("COMUNE", totals[0])]:
        for columns, denominator in ((mayors.values(), "validi1"), (labels.values(), "val_liste")):
            require(
                sum(int(row[col]) for col in columns) == int(row[denominator]),
                f"Sezione {label}, somma diversa per {denominator}",
            )
        for value, base, pct in [
            ("votanti1", "elettori", "aff1"),
            *((k, "validi1", "p_" + k) for k in mayors.values()),
            *((k, "val_liste", "p_" + k) for k in labels.values()),
        ]:
            den = int(row[base])
            ok = abs(float(row[pct]) - 100 * int(row[value]) / den) <= 0.00000051 if den else row[pct] == ""
            require(ok, f"Sezione {label}, percentuale diversa per {pct}")
        maximum = max(int(row[key]) for key in mayors.values())
        leaders = [surname for key, _, surname in people.values() if int(row[key]) == maximum]
        require(
            row["primo1"] == (leaders[0] if len(leaders) == 1 else "Parità"),
            f"Sezione {label}, candidato prevalente errato",
        )

    compare_sources(processed, atlas, turnout)
    print(
        "Primo turno coerente su 78 sezioni, 234 risultati per sindaco, 1.092 per lista, "
        "iscritti, votanti, validi e totali comunali. Inclusa la sezione ospedaliera 78."
    )
    print("I 15 voti nulli distinti dalle schede nulle spiegano i residui nelle sezioni 13, 17 e 34.")
    print("Il secondo turno e i confini sono fuori dal confronto.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("processed", type=Path, help="Cartella data/processed")
    parser.add_argument("atlas", type=Path, help="Cartella con i CSV dell'atlante 2025")
    args = parser.parse_args()
    try:
        check(args.processed, args.atlas)
    except (OSError, KeyError, ValueError, TypeError, csv.Error, ET.ParseError) as err:
        print(f"Verifica fallita: {err}", file=sys.stderr)
        sys.exit(1)
