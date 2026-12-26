"""Audit privato e replicabile dello spoglio WordPress. Non inviare gli output al sito."""
import argparse
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
import csv
from datetime import date, datetime
from hashlib import sha256
import json
from pathlib import Path

from archivi import FONTI, acquisisci, mesi
from registro import IMPRONTA, INIZIO, ROMA, ROOT
from scoperta import GEOGRAFIA, LESSICO, SUPPLEMENTO, traccia

SEME = "2392-20261221-campione-v1"
QUOTE = {"P": 30, "E": 100, "D": 30}
# Quote diagnostiche, sul residuo di E. Reimpiegare eventuali posti liberi in quest'ordine.
DIAGNOSI = {"recupero": 15, "senza_luogo": 8, "senza_tema": 7}


def rango(riga, fase):
    identita = f"{riga['testata']}|{riga['id_post']}"
    return sha256(f"{SEME}|{fase}|{identita}".encode()).hexdigest()


def estrai(righe):
    """Uno strato testata × anno. P ed E senza reinserimento, D sul residuo."""
    gruppi = {"P": [], "E": []}
    for r in righe:
        gruppi["P" if r["canale"] == "base" else "E"].append(r)
    for k in ("P", "E"):
        gruppi[k].sort(key=lambda r: rango(r, k))
    restanti = gruppi["E"][QUOTE["E"]:]
    mirate = defaultdict(list)
    for r in restanti:
        if r["motivo"]:
            mirate["recupero" if r["canale"] != "esclusa" else r["motivo"]].append(r)
    gruppi["D"], riserve = [], []
    for motivo, quota in DIAGNOSI.items():
        ordine = sorted(mirate[motivo], key=lambda r: rango(r, "D"))
        gruppi["D"].extend(ordine[:quota])
        riserve.extend(ordine[quota:])
    gruppi["D"].extend(riserve)
    for k, n in QUOTE.items():
        N = len(gruppi[k])
        if N < n:
            raise ValueError(f"Popolazione insufficiente per {k} ({N} < {n})")
        # La seconda lettura è un quinto di ogni gruppo, in ordine indipendente.
        scelti = sorted(gruppi[k][:n], key=lambda r: rango(r, "seconda"))
        for i, r in enumerate(scelti):
            yield dict(**r, gruppo=k, N=N, n=n, peso=N/n if k != "D" else "",
                       id_cieco=rango(r, "cieco")[:20], seconda=i < n//5)


def controlla(righe, finestre, al):
    attese = {(h, m) for h in FONTI for m in mesi(al)}
    accertate = {(v["testata"], v["mese"]) for v in finestre}
    if attese != accertate or len(finestre) != len(attese):
        raise ValueError("Finestre mancanti o duplicate")
    for chiave in (lambda r: (r["testata"], r["id_post"]), lambda r: r["chiave"]):
        if len(set(map(chiave, righe))) != len(righe):
            raise ValueError("ID o link duplicati fra finestre")
    conteggi = Counter((r["testata"], r["mese"]) for r in righe)
    base = Counter((r["testata"], r["mese"]) for r in righe if r["canale"] == "base")
    if set(conteggi) - attese:
        raise ValueError("Righe esterne al piano")
    for v in finestre:
        k = v["testata"], v["mese"]
        if (v["stato"] not in ("riscontro", "vuoto") or v["errori"]
                or v["attese"] != v["lette"] or v["lette"] != conteggi[k]
                or v["selezionate"] != base[k]):
            raise ValueError(f"Finestra incompleta o incoerente {k}")


def seleziona(righe, finestre, al):
    controlla(righe, finestre, al)
    strati = defaultdict(list)
    for r in righe:
        strati[r["testata"], r["mese"][:4]].append(r)
    campione = []
    for h in FONTI:
        for anno in range(INIZIO.year, al.year + 1):
            campione.extend(estrai(strati[h, str(anno)]))
    if len({r["id_cieco"] for r in campione}) != len(campione):
        raise ValueError("ID cieco duplicato")
    return campione


def scrivi_csv(path, righe):
    with path.open("x", encoding="utf-8", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(righe[0]))
        writer.writeheader()
        writer.writerows(righe)


def salva(out, righe, finestre, al):
    if out.resolve().is_relative_to(ROOT):
        raise ValueError("Usare una nuova cartella privata esterna al repository")
    out.mkdir(mode=0o700, parents=True, exist_ok=False)
    info = dict(al=al.isoformat(), seme=SEME, quote=QUOTE, diagnosi=DIAGNOSI,
                lessico=LESSICO, geografia=GEOGRAFIA, supplemento=SUPPLEMENTO,
                integrazioni=Counter(r["supplemento"] or r["canale"] for r in righe
                                     if r["supplemento"] or r["canale"] not in ("base", "esclusa")),
                catalogo_sha256=IMPRONTA, canali=Counter(r["canale"] for r in righe),
                verifiche=finestre)
    (out / "copertura.json").write_text(json.dumps(info, indent=2) + "\n", encoding="utf-8")
    # Una finestra non riconciliata lascia il rapporto di copertura, senza campione.
    campione = seleziona(righe, finestre, al)
    scrivi_csv(out / "manifesto.csv", righe)
    piste = [r for r in righe if r["supplemento"] or r["canale"] not in ("base", "esclusa")]
    if piste:
        scrivi_csv(out / "integrazioni.csv", piste)
    scrivi_csv(out / "campione.csv", campione)
    for chi in ("A", "B"):
        ordine = sorted(campione, key=lambda r: rango(r, "ordine_" + chi))
        schede = [dict(id_cieco=r["id_cieco"], testata=r["testata"], id_post=r["id_post"],
                       pubblicata=r["pubblicata"], esito="", motivo="", lettura="")
                  for r in ordine if chi == "A" or r["seconda"]]
        scrivi_csv(out / f"lettura_{chi}.csv", schede)
    return len(campione)


def scansione(host, al):
    righe = []

    def osserva(*args):
        righe.append(traccia(*args))

    esiti = acquisisci(host, mesi(al), al, fino=al, osserva=osserva)
    return righe, [v for v, _ in esiti]


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--out", type=Path, required=True, help="Nuova cartella esterna al repository")
    oggi = datetime.now(ROMA).date()
    p.add_argument("--al", type=date.fromisoformat, default=oggi)
    args = p.parse_args()
    if not INIZIO <= args.al <= oggi:
        p.error("Data esterna all'archivio")
    if args.out.exists() or args.out.resolve().is_relative_to(ROOT):
        p.error("Scegliere una nuova cartella esterna al repository")
    with ThreadPoolExecutor(max_workers=4) as pool:
        esiti = list(pool.map(lambda h: scansione(h, args.al), FONTI))
    try:
        n = salva(args.out, [r for righe, _ in esiti for r in righe],
                  [v for _, finestre in esiti for v in finestre], args.al)
    except ValueError as exc:
        p.error(str(exc))
    print(f"Articoli estratti per la revisione privata: {n}")
