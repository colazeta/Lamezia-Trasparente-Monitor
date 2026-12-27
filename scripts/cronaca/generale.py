"""Recupero privato di possibili fatti. Non genera mai schede pubbliche."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from html import unescape
import json
from pathlib import Path
import re

from archivi import FONTI, NOTI, acquisisci, mesi, pulisci
from corpo import LUOGHI, TOPONIMI, LUOGO
from registro import DATI, ROMA, indice, normalizza

CAT = json.loads((DATI / "cronacaCatalogoGenerale.json").read_text())
NOTI_TUTTI = NOTI | {s["url"].replace("https://www.", "https://")
                    for r in json.loads((DATI / "cronacaAltriFatti.json").read_text())
                    for s in r["fonti"]}
REGOLE = {v["codice"]: re.compile(r"\b(?:" + "|".join(map(re.escape, v["termini"].split(","))) + r")\b")
          for v in CAT}


def valuta(r):
    if r["link"].replace("https://www.", "https://") in NOTI_TUTTI:
        return None
    breve = " ".join(pulisci(r[k]["rendered"]) for k in ("title", "excerpt"))
    corpo = normalizza(unescape(re.sub("<[^>]*>", " ", r.get("content", {}).get("rendered", ""))))
    testo = breve + " " + corpo
    codici = [k for k, regola in REGOLE.items() if regola.search(testo)]
    if not codici:
        return None
    base = indice(dict(url=r["link"], pubblicata=r["date"][:10], gia_citata=False))
    return dict(**base, id_post=r["id"], codici=codici, corpo_letto=bool(corpo),
                solo_corpo=[k for k in codici if not REGOLE[k].search(breve)],
                luogo=any(x.search(testo) for x in (LUOGHI, TOPONIMI, LUOGO)))


def raccogli(host, periodi, oggi):
    coda = {}
    def osserva(r, *_):
        if candidato := valuta(r):
            coda[candidato["chiave"]] = candidato
    esiti = acquisisci(host, periodi, oggi, osserva=osserva, corpo=True)
    return [info for info, _ in esiti], list(coda.values())


def periodo(oggi):
    storico = mesi(oggi)
    return list(dict.fromkeys([storico[-1], storico[oggi.toordinal() % max(1, len(storico)-1)]]))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--mese", action="append")
    args = p.parse_args()
    oggi = datetime.now(ROMA).date()
    periodi = list(dict.fromkeys(args.mese or periodo(oggi)))
    if not set(periodi) <= set(mesi(oggi)):
        p.error("Mese fuori archivio")
    with ThreadPoolExecutor(4) as pool:
        risultati = list(pool.map(lambda h: raccogli(h, periodi, oggi), FONTI))
    verifiche = [i for dati, _ in risultati for i in dati]
    righe = [r for _, coda in risultati for r in coda]
    righe.sort(key=lambda r: (not r["luogo"], r["pubblicata"], r["chiave"]))
    args.out.write_text(json.dumps(dict(verifiche=verifiche, righe=righe), indent=2))
    print(len(righe), "pubblicazioni da verificare")
    raise SystemExit(2 if any(i["stato"] == "parziale" for i in verifiche) else 0)
