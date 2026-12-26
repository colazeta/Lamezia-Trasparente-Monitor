"""Statistiche della lettura per pubblicazione. Nessuna inferenza sui reati."""
import argparse
from collections import Counter, defaultdict
import csv
import json
from math import comb
from pathlib import Path


def minimo(N, n, y, alfa):
    """Limite inferiore esatto sul numero di Y, invertendo la coda ipergeometrica."""
    if not y:
        return 0
    denominatore = comb(N, n)
    basso, alto = y, N - n + y
    while basso < alto:
        k = (basso + alto) // 2
        coda = sum(comb(k, i) * comb(N - k, n - i) for i in range(y, min(n, k) + 1))
        if coda / denominatore < alfa:
            basso = k + 1
        else:
            alto = k
    return basso


def stime(strati):
    # Bonferroni su entrambe le code e su tutti gli strati di un singolo gruppo.
    alfa = 0.05 / (2 * len(strati))
    totale = sum(N for N, _ in strati)
    stimati = incerti = inferiore = superiore = 0
    for N, esiti in strati:
        n, y = len(esiti), esiti.count("Y")
        if not 0 < n <= N:
            raise ValueError("Dimensione strato impossibile")
        stimati += N * y / n
        incerti += N * esiti.count("U") / n
        inferiore += minimo(N, n, y, alfa)
        superiore += N - minimo(N, n, n - y, alfa)
    return dict(popolazione=totale, quota_Y=stimati / totale, quota_U=incerti / totale,
                quota_Y_se_ogni_U_utile=(stimati + incerti) / totale,
                intervallo_95_quota_Y=[inferiore / totale, superiore / totale])


def leggi(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def giudizi(lettura, attesi):
    risposte = {}
    for r in lettura:
        k = r["id_cieco"]
        if (k in risposte or k not in attesi or r["esito"] not in {"Y", "N", "U"}
                or any(r[c] != attesi[k][c] for c in ("testata", "id_post", "pubblicata"))):
            raise ValueError("Scheda duplicata, incongruente o senza giudizio")
        risposte[k] = r["esito"]
    if risposte.keys() != attesi.keys():
        raise ValueError("Lettura incompleta")
    return risposte


def rapporto(campione, prima, seconda=None):
    piano = {r["id_cieco"]: r for r in campione}
    if not piano or len(piano) != len(campione):
        raise ValueError("Campione vuoto o con ID ripetuti")
    a = giudizi(prima, piano)
    gruppi = defaultdict(Counter)
    strati = defaultdict(list)
    for k, r in piano.items():
        gruppo = r["gruppo"]
        if gruppo not in {"P", "E", "D"}:
            raise ValueError("Gruppo sconosciuto")
        gruppi[gruppo][a[k]] += 1
        chiave = (gruppo, r["testata"], r["pubblicata"][:4], int(r["N"]), int(r["n"]))
        strati[chiave].append(a[k])
    celle = {(k[1], k[2]) for k in strati}
    if (set(gruppi) != {"P", "E", "D"} or len(strati) != 3 * len(celle)
            or any(len(v) != k[-1] or k[-2] < k[-1] for k, v in strati.items())
            or len({k[:3] for k in strati}) != len(strati)):
        raise ValueError("Quote incomplete")
    risultato = dict(conteggi=gruppi)
    for gruppo in ("P", "E"):
        risultato[gruppo] = stime([(k[-2], v) for k, v in strati.items() if k[0] == gruppo])
    if seconda is not None:
        b = giudizi(seconda, {k: r for k, r in piano.items() if r["seconda"] == "True"})
        if not b:
            raise ValueError("Seconda lettura vuota")
        coppie = Counter((a[k], b[k]) for k in b)
        osservato = sum(a[k] == b[k] for k in b) / len(b)
        x, y = Counter(a[k] for k in b), Counter(b.values())
        atteso = sum(x[j] * y[j] for j in x) / len(b)**2
        risultato["accordo"] = dict(n=len(b), quota=osservato,
                                    matrice={i + j: n for (i, j), n in coppie.items()},
                                    kappa=(osservato-atteso)/(1-atteso) if atteso < 1 else None)
    return risultato


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("campione", type=Path)
    p.add_argument("prima", type=Path)
    p.add_argument("--seconda", type=Path)
    args = p.parse_args()
    print(json.dumps(rapporto(leggi(args.campione), leggi(args.prima),
                              leggi(args.seconda) if args.seconda else None), indent=2))
