"""Confronta le estrazioni tabellari degli allegati 6 e 7 del PIAO di Lamezia."""
import argparse
import json
import re
from collections import Counter
from pathlib import Path


def righe(path):
    if path.suffix.lower() == ".xlsx":
        from openpyxl import load_workbook
        book = load_workbook(path, read_only=True, data_only=True)
        try:
            for sheet in book:
                for row in sheet.values:
                    yield [str(c or "").strip() for c in row]
        finally:
            book.close()
    else:
        for line in path.read_text(encoding="utf-8").splitlines():
            if line.startswith("|"):
                yield [c.strip() for c in line.strip("|").split("|")]


def chiave(ufficio, area, processo):
    if not ufficio or not processo:
        raise ValueError("Ufficio o processo non leggibile")
    return tuple(" ".join(v.split()) for v in (ufficio, area, processo))


def mappa(rows):
    scheda = {}
    for row in rows:
        campo, _, valore = (row[0] if row else "").partition(":")
        if campo not in {"UFFICIO", "PROCESSO NUMERO", "AREA DI RISCHIO",
                         "VALUTAZIONE INTERO PROCESSO"}:
            continue
        if campo in scheda:
            raise ValueError(f"Campo ripetuto prima della fine della scheda: {campo}")
        scheda[campo] = valore.strip()
        if campo == "VALUTAZIONE INTERO PROCESSO":
            nome = re.sub(r"^\d+\s+", "", scheda["PROCESSO NUMERO"])
            livello = scheda[campo]
            if livello not in {"ALTO", "MEDIO", "BASSO"}:
                raise ValueError(f"Livello inatteso: {livello}")
            yield chiave(scheda["UFFICIO"], scheda["AREA DI RISCHIO"], nome), livello
            scheda = {}
    if scheda:
        raise ValueError("Scheda incompleta")


def registro(rows):
    intestazione = False
    for row in rows:
        if not any(row) or all(c == "---" for c in row):
            continue
        if row[:3] == ["UFFICIO", "Area di rischio", "Processo"]:
            intestazione = True
            continue
        if not intestazione or len(row) < 4:
            raise ValueError("Verificare il formato dell’allegato 7")
        yield chiave(*row[:3])


def codice(area):
    if not area:
        return "—"
    return re.fullmatch(r"AR[GS] - ([A-Z])\) .+", area)[1]


def confronta(a6, a7):
    livelli = Counter((codice(k[1]), livello) for k, livello in a6)
    sinistra, destra = Counter(k for k, _ in a6), Counter(a7)
    if not sinistra or not destra:
        raise ValueError("Estrazione vuota")
    # Intersezione di multinsiemi. Ogni occorrenza partecipa al massimo una volta.
    comuni = Counter(codice(k[1]) for k in (sinistra & destra).elements())
    eventi = Counter(codice(k[1]) for k in a7)
    aree = sorted(set(eventi) | {c for c, _ in livelli})
    dati = [dict(area=c, alto=livelli[c, "ALTO"], medio=livelli[c, "MEDIO"],
                 basso=livelli[c, "BASSO"], registro=eventi[c], comuni=comuni[c])
            for c in aree]
    return dati, sinistra - destra, destra - sinistra


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("allegato6", type=Path)
    cli.add_argument("allegato7", type=Path)
    cli.add_argument("--residui", action="store_true")
    args = cli.parse_args()
    dati, sx, dx = confronta(list(mappa(righe(args.allegato6))),
                             list(registro(righe(args.allegato7))))
    output = {"solo6": list(sx.elements()), "solo7": list(dx.elements())} if args.residui else dati
    print(json.dumps(output, ensure_ascii=False, indent=2))
