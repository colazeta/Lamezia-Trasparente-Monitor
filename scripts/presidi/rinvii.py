"""APP-13. Conserva solo estremi degli atti e destinazione BDNCP, mai gli oggetti."""
import json
import re
from datetime import datetime
from zoneinfo import ZoneInfo

if __package__:
    from . import inventario as inv
else:
    import inventario as inv

FILE = inv.FILE.with_name("rinvii.json")
GRIGLIA = next(f["url"] for f in inv.r.FONTI if f["id"] == "4705")
DASH = "https://dati.anticorruzione.it/superset/dashboard/"


def rileva(oggi, leggi=inv.scarica):
    indice = leggi(GRIGLIA)
    n = indice.totale(GRIGLIA)
    if not n or n > 20 or len(indice.righe_indice) != n:
        raise ValueError("Griglia 4705 incompleta")
    atti = {}
    for codice, colonne, link in indice.righe_indice:
        if not re.fullmatch(r"[1-9]\d{0,11}", codice) or len(colonne) != 7 or codice in atti:
            raise ValueError("Riga ambigua")
        _, oggetto, campo, _, _, _, _ = colonne
        cig = re.findall(r"\bcig\s*:?\s*([a-z0-9]{10})\b", oggetto)
        url = f"{inv.BASE}/display/{codice}?p_p_state=pop_up"
        if len(cig) != 1 or campo not in ("", cig[0]) or set(link) != {url}:
            raise ValueError("Verificare il CIG o la provenienza")
        b = indice.bdncp.get(codice, [])
        if len(b) != 1 or not re.fullmatch(re.escape(DASH) + r"(appalti|dettaglio_cig/\?cig=[A-Z0-9]{10})", b[0]):
            raise ValueError("Rinvio BDNCP inatteso")
        pagina = leggi(url)
        c = pagina.campi
        if (not pagina.fine or pagina.pubblicazioni != [codice]
                or {"alert-danger", "alert-error", "alert-warning"}.intersection(pagina.classi)
                or c.get("ap-oggetto") != oggetto or c.get("ap-stato") != "attivo"
                or c.get("ap-sottocategoria") != "determinazione"
                or not re.fullmatch(r"[1-9]\d{0,8}", c.get("ap-numeroAtto", ""))):
            raise ValueError("Dettaglio non riconciliato")
        inizio, fine = [datetime.strptime(s, "%d/%m/%Y").date().isoformat()
                        for s in c["ap-dataPubblicazione"].split(" - ")]
        data = datetime.strptime(c["ap-dataAtto"], "%d/%m/%Y").date().isoformat()
        if not data <= inizio <= oggi <= fine:
            raise ValueError("Date da verificare")
        atti[codice] = dict(id=codice, cig=cig[0].upper(), numero=c["ap-numeroAtto"],
                            data=data, pubblicazione=inizio, destinazione=b[0])
    return dict(osservata=oggi, atti=[atti[k] for k in sorted(atti)])


if __name__ == "__main__":
    dati = rileva(datetime.now(ZoneInfo("Europe/Rome")).date().isoformat())
    tmp = FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(dati, indent=2) + "\n", encoding="utf-8")
    tmp.replace(FILE)
    print("Rinvii esaminati:", len(dati["atti"]))
