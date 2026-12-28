"""Confronto mobile degli indici. Nessun testo, indirizzo o ID di post in uscita."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
import json
from pathlib import Path
import sys

from archivi import FONTI, acquisisci, mesi
from registro import ROMA
from scoperta import traccia


def finestra(oggi):
    dal = oggi - timedelta(days=59)
    return dal, [m for m in mesi(oggi) if m >= dal.isoformat()[:7]]


def esamina(host, oggi):
    dal, periodi = finestra(oggi)
    righe = {}

    def osserva(r, fonte, mese, pagina, segnale):
        if dal.isoformat() <= r["date"][:10] <= oggi.isoformat():
            t = traccia(r, fonte, mese, pagina, segnale)
            righe[t["chiave"]] = {k: t[k] for k in (
                "chiave", "testata", "pubblicata", "gia_citata", "canale", "supplemento", "motivo")}

    esiti = acquisisci(host, periodi[::-1], oggi, osserva=osserva, fino=oggi)
    return [v for v, _ in esiti], list(righe.values())


def riepilogo(verifiche, righe):
    """Espone solo contatori e cause tecniche, anche quando il controllo fallisce."""
    parziali = [v for v in verifiche if v["stato"] == "parziale"]
    esiti = [f"Audit 60 giorni · {len(righe)} pubblicazioni · {len(parziali)} finestre incomplete",
             f"Finestre complete: {len(verifiche) - len(parziali)}/{len(verifiche)}."]
    if parziali:
        esiti += ["", "Le finestre incomplete non attestano assenza di pubblicazioni.", "",
                  "| Testata | Mese | Pagine lette | Righe valide | Errore |",
                  "| --- | --- | ---: | ---: | --- |"]
        for v in sorted(parziali, key=lambda x: (x["testata"], x["mese"])):
            cause = ", ".join(v.get("errori", [])) or "non determinato"
            esiti.append(f'| {v["testata"]} | {v["mese"]} | {v["pagine"]} | {v["lette"]} | {cause} |')
    if not righe:
        esiti.append("Nessuna riga valida nella finestra mobile: controllo non superato.")
    return "\n".join(esiti), 2 if parziali or not righe else 0


if __name__ == "__main__":
    oggi = datetime.now(ROMA).date()
    with ThreadPoolExecutor(max_workers=4) as pool:
        risultati = list(pool.map(lambda h: esamina(h, oggi), FONTI))
    verifiche = [v for controlli, _ in risultati for v in controlli]
    righe = [r for _, gruppo in risultati for r in gruppo]
    Path(sys.argv[1]).write_text(json.dumps(dict(dal=str(finestra(oggi)[0]), al=str(oggi),
        verifiche_mensili=verifiche, righe=righe)), encoding="utf-8")
    testo, esito = riepilogo(verifiche, righe)
    print(testo)
    raise SystemExit(esito)
