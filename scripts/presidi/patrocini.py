"""BEN-02. Ricontrollo delle sole copie oscurate già esaminate, senza salvare i PDF."""
import hashlib
import json
import re
import subprocess
from datetime import datetime
from urllib.request import build_opener
from zoneinfo import ZoneInfo

if __package__:
    from . import rileva as r
else:
    import rileva as r

FILE = r.FILE.with_name("patrocini.json")


def verifica_pdf(dati, fonte, numero, data, tipo):
    if not dati.startswith(b"%PDF") or hashlib.sha256(dati).hexdigest() != fonte["sha256"]:
        raise ValueError("Copia diversa o non leggibile")
    testo = subprocess.run(
        ["pdftotext", "-layout", "-f", "1", "-l", "2", "-", "-"],
        input=dati, capture_output=True, check=True, timeout=15
    ).stdout.decode()
    verifica_pagine(testo, fonte["centesimi"], numero, data, tipo)


def verifica_pagine(testo, centesimi, numero, data, tipo):
    pagine = testo.split("\f")
    intestazioni = re.findall(r"REGISTRO GENERALE N\. (\d+) del (\d{2}/\d{2}/\d{4})", pagine[0])
    if intestazioni != [(numero, "/".join(reversed(data.split("-"))))]:
        raise ValueError("Registro generale non riconciliato")
    if tipo == "determina":
        righe = [l for pagina in pagine[1:2] for l in pagina.splitlines() if re.search(r"\bimpegnare\b", l, re.I)]
    elif tipo == "visto":
        righe = [l for l in pagine[0].splitlines() if re.match(r"^\s*2026\s+\d{6}\s+", l)]
    else:
        raise ValueError("Allegato inatteso")
    cifre = re.findall(r"(?<![\d.,])(\d{1,3}(?:\.\d{3})*,\d\d)(?!\d)", " ".join(righe))
    if len(righe) != 1 or len(cifre) != 1 or int(cifre[0].replace(".", "").replace(",", "")) != centesimi:
        raise ValueError("Importo non riconciliato")


def controlla():
    oggi = datetime.now(ZoneInfo("Europe/Rome")).date().isoformat()
    errori = 0
    for atto in json.loads(FILE.read_text(encoding="utf-8")):
        for tipo in ("determina", "visto"):
            fonte = atto[tipo]
            try:
                if not atto["pubblicazione"] <= oggi <= atto["fine"]:
                    raise ValueError("Fuori periodo")
                if not fonte["url"].startswith(r.ORIGIN + "/web/trasparenza/papca-g?"):
                    raise ValueError("Fonte inattesa")
                with build_opener(r.SenzaRinvii).open(fonte["url"], timeout=25) as risposta:
                    dati = risposta.read(r.LIMIT + 1)
                verifica_pdf(dati, fonte, atto["numero"], atto["data"], tipo)
                esito = "verificato"
            except (OSError, r.HTTPException, ValueError, subprocess.SubprocessError) as exc:
                esito = "riesaminare (" + type(exc).__name__ + ")"
                errori += 1
            print(atto["id"], tipo, esito)
    return int(errori > 0)


if __name__ == "__main__":
    raise SystemExit(controlla())
