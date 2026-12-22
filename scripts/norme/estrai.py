#!/usr/bin/env python3
"""Estrae il testo di un regolamento dal PDF ufficiale, senza OCR.

Legge i caratteri del PDF, mai l'immagine della pagina: le parole sono quelle
del documento, refusi compresi. Il risultato e' il Markdown letto da
scripts/norme/genera.ts.

    python3 scripts/norme/estrai.py regolamento.pdf > testo.md

Prima di scrivere conta i caratteri estratti e quelli letti da pdftotext: se ne
manca o ne avanza anche uno solo, si ferma.
"""

import re
import statistics
import subprocess
import sys
from collections import Counter

import pdfplumber


def ricuci_spaziato(parole):
    """"3 1 g e n n a i o" scritto a lettere spaziate torna "31 gennaio"."""
    esito, i = [], 0
    while i < len(parole):
        j = i
        while j < len(parole) and len(parole[j]["text"]) == 1:
            j += 1
        if j - i < 5:
            esito.append(parole[i])
            i += 1
            continue
        gruppo = parole[i:j]
        spazi = [b["x0"] - a["x1"] for a, b in zip(gruppo, gruppo[1:])]
        soglia = statistics.median(spazi) * 1.6
        corrente = dict(gruppo[0])
        for spazio, lettera in zip(spazi, gruppo[1:]):
            if spazio > soglia:
                esito.append(corrente)
                corrente = dict(lettera)
            else:
                corrente["text"] += lettera["text"]
                corrente["x1"] = lettera["x1"]
        esito.append(corrente)
        i = j
    return esito


def ricuci_divise(riga, intere):
    """"e lettronica" torna "elettronica" se pdftotext la legge intera."""
    esito, i = [], 0
    while i < len(riga):
        for lunghezza in (4, 3, 2):
            pezzi = riga[i:i + lunghezza]
            unita = "".join(p["text"] for p in pezzi)
            if len(pezzi) == lunghezza and intere[unita] > 0:
                intere[unita] -= 1
                esito.append({**pezzi[0], "text": unita, "x1": pezzi[-1]["x1"]})
                i += lunghezza
                break
        else:
            esito.append(riga[i])
            i += 1
    return esito


def in_righe(parole):
    """Raggruppa le parole che poggiano sulla stessa linea."""
    righe = []
    for parola in sorted(parole, key=lambda p: (p["bottom"], p["x0"])):
        if righe and abs(righe[-1][0]["bottom"] - parola["bottom"]) < 4:
            righe[-1].append(parola)
        else:
            righe.append([parola])
    return [ricuci_spaziato(sorted(riga, key=lambda p: p["x0"])) for riga in righe]


def testo(riga):
    return " ".join(parola["text"] for parola in riga)


def blocchi(righe):
    """Separa le righe dove lo spazio verticale e' piu' di un'interlinea."""
    gruppi = []
    for riga in righe:
        if gruppi and riga[0]["bottom"] - gruppi[-1][-1][0]["bottom"] < 22:
            gruppi[-1].append(riga)
        else:
            gruppi.append([riga])
    return gruppi


def separa_voci(righe):
    """Piu' percentuali o codici in una cella: voci distinte senza filetto."""
    for colonna in righe:
        chiavi = [testo(r) for r in colonna]
        if len(chiavi) < 2 or not all(re.fullmatch(r"\d+%|\d{6}", t) for t in chiavi):
            continue
        n = len(chiavi)
        divise = []
        for altra in righe:
            if len(altra) == n:
                divise.append([testo(r) for r in altra])
            elif len(blocchi(altra)) == n:
                divise.append([" ".join(map(testo, b)) for b in blocchi(altra)])
            else:
                # Cella unita: genera.ts la riporta sulle righe che copre.
                divise.append([" ".join(map(testo, altra))] + [""] * (n - 1))
        return [list(voce) for voce in zip(*divise)]
    return None


def celle(tabella, parole):
    """Righe di tabella, una lista di celle per riga."""
    x0, alto, x1, basso = tabella.bbox
    # Il bordo inferiore puo' mancare quando la tabella finisce con la pagina.
    colonne = []
    for x in sorted(c[0] for riga in tabella.rows for c in riga.cells if c):
        if not colonne or x - colonne[-1] > 12:
            colonne.append(x)
    dentro = [
        p for p in parole
        if x0 - 2 <= (p["x0"] + p["x1"]) / 2 <= x1 + 2 and alto - 2 <= p["top"] <= basso + 2
    ]
    esito = []
    for riga in tabella.rows:
        r0, r1 = riga.bbox[1], riga.bbox[3]
        qui = [p for p in dentro if r0 - 1 <= (p["top"] + p["bottom"]) / 2 < r1 + 1]
        dentro = [p for p in dentro if p not in qui]
        if len([c for c in riga.cells if c and c[2] - c[0] > 12]) == 1:
            esito.append([" ".join(map(testo, in_righe(qui)))])
            continue
        per_colonna = [[] for _ in colonne]
        for p in qui:
            k = max(i for i, x in enumerate(colonne) if p["x0"] >= x - 3 or i == 0)
            per_colonna[k].append(p)
        righe = [in_righe(c) for c in per_colonna]
        voci = separa_voci(righe)
        if voci:
            esito += voci
        else:
            esito.append([" ".join(map(testo, r)) for r in righe])
    return esito


def leggi_pdftotext(percorso):
    return subprocess.run(
        ["pdftotext", "-raw", percorso, "-"], capture_output=True, text=True, check=True
    ).stdout.replace("\f", "\n")


def estrai(percorso):
    uscita = []
    with pdfplumber.open(percorso) as pdf:
        pagine = [(p, p.extract_words(x_tolerance=1.5)) for p in pdf.pages]
        intere = Counter(leggi_pdftotext(percorso).split())
        intere.subtract(p["text"] for _, parole in pagine for p in parole)
        for pagina, parole in pagine:
            parole = [p for riga in in_righe(parole) for p in ricuci_divise(riga, intere)]
            elementi = []
            for tabella in pagina.find_tables():
                # Un riquadro con una sola colonna e' un paragrafo incorniciato.
                if max(len([c for c in r.cells if c]) for r in tabella.rows) < 2:
                    continue
                righe = celle(tabella, parole)
                x0, alto, x1, basso = tabella.bbox
                parole = [
                    p for p in parole
                    if not (x0 - 2 <= (p["x0"] + p["x1"]) / 2 <= x1 + 2
                            and alto - 2 <= (p["top"] + p["bottom"]) / 2 <= basso + 2)
                ]
                elementi.append((alto, "tabella", righe))
            righe = in_righe(parole)
            passo = [b[0]["bottom"] - a[0]["bottom"] for a, b in zip(righe, righe[1:])]
            interlinea = statistics.median(passo) if passo else 12
            precedente = None
            for riga in righe:
                elementi.append((
                    min(p["top"] for p in riga), "riga",
                    (testo(riga), precedente is None or riga[0]["bottom"] - precedente > interlinea * 1.35),
                ))
                precedente = riga[0]["bottom"]
            inizio = True
            for _, tipo, dato in sorted(elementi, key=lambda e: e[0]):
                if tipo == "tabella":
                    uscita.append("")
                    for riga in filter(any, dato):
                        unita = " ".join(filter(None, riga))
                        if re.match(r"Allegato \d+\s*[-–]", unita):
                            uscita += ["", "### " + unita, ""]
                        else:
                            uscita.append("| " + " | ".join(riga) + " |")
                    uscita.append("")
                else:
                    contenuto, stacco = dato
                    if re.fullmatch(r"(Pag\. ?)?\d{1,3}", contenuto):
                        continue  # numero di pagina
                    ultima = next((r for r in reversed(uscita) if r), "")
                    # A cavallo di pagina una frase aperta prosegue.
                    aperta = inizio and ultima and not re.search(r"[.;:|]$", ultima) \
                        and not ultima.startswith("#")
                    titolo = re.match(r"Allegato \d+\s*[-–]", contenuto) or (
                        contenuto == contenuto.upper()
                        and (re.match(r"ART\.\s*\d+", contenuto)
                             or re.fullmatch(r"[^\d]*[^\W\d_]{4}[^\d]*", contenuto))
                    )
                    if titolo:
                        uscita += ["", "### " + contenuto, ""]
                    else:
                        if stacco and not aperta:
                            uscita.append("")
                        elif aperta:
                            while uscita and not uscita[-1]:
                                uscita.pop()
                        uscita.append(contenuto)
                inizio = False
    pulita = re.sub(r"\n{3,}", "\n\n", "\n".join(uscita)).strip()
    return pulita + "\n"


def lettere(contenuto):
    contenuto = re.sub(r"^### |^\| | \|$| \|(?= )", " ", contenuto, flags=re.M)
    return Counter(re.sub(r"\s", "", contenuto))


def verifica(percorso, estratto):
    originale = re.sub(
        r"^\s*(Pag\. ?)?\d{1,3}\s*$", "", leggi_pdftotext(percorso), flags=re.M
    )
    atteso, avuto = lettere(originale), lettere(estratto)
    return {c: avuto[c] - atteso[c] for c in atteso | avuto if avuto[c] != atteso[c]}


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    risultato = estrai(sys.argv[1])
    differenze = verifica(sys.argv[1], risultato)
    if differenze:
        sys.exit(f"Testo non fedele al PDF, caratteri diversi: {differenze}")
    sys.stdout.write(risultato)
