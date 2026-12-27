"""Confronta le date dell'allegato 1 con l'adozione del PIAO, senza dedurre esiti."""
import argparse
from datetime import datetime
import re
import subprocess
from collections import Counter


def verifica(testo, adozione):
    risultati = Counter()
    pagine = []
    for pagina, contenuto in enumerate(testo.split("\f"), start=1):
        righe = " ".join(contenuto.split())
        fasi = re.findall(
            r"Fase (\d+) di (\d+) Valore (\d+,\d+) % Data presunta inizio "
            r"(\d{2}/\d{2}/\d{4}) Data presunta fine (\d{2}/\d{2}/\d{4})", righe)
        if len(fasi) != righe.count("Data presunta fine"):
            raise ValueError(f"Data non leggibile a pagina {pagina}")
        for i, (n, totale, _, _, fine) in enumerate(fasi, 1):
            if int(n) != i or int(totale) != len(fasi):
                raise ValueError(f"Controllare le fasi a pagina {pagina}")
            data = datetime.strptime(fine, "%d/%m/%Y").date()
            gruppo = "prima" if data < adozione else "dopo" if data > adozione else "stesso giorno"
            risultati[gruppo] += 1
            if data < adozione:
                pagine.append(pagina)
    if not risultati:
        raise ValueError("Nessuna data riconosciuta")
    return risultati, pagine


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("allegato1")
    cli.add_argument("--adozione", default="30/09/2026")
    args = cli.parse_args()
    testo = subprocess.check_output(["pdftotext", "-layout", args.allegato1, "-"], encoding="utf-8")
    conti, pagine = verifica(testo, datetime.strptime(args.adozione, "%d/%m/%Y").date())
    print("Fasi", sum(conti.values()), dict(conti))
    print("Pagine con fasi precedenti, una voce per fase", pagine)
