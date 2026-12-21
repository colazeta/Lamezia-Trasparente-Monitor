"""Verifica i metadati degli elenchi di beni confiscati nella rubrica AT 4893.

Si leggono solo la griglia completa e i dettagli pubblici delle schede in tema.
Per ciascun mese dichiarato si contano i riferimenti e gli allegati indicati
dal portale. Non si scaricano i file e non si ricavano quantità o uso dei beni.
Una lettura non verificabile conserva l'ultima edizione valida con la sua data.
"""
import json
import re
from datetime import datetime
from urllib.request import Request, build_opener
from zoneinfo import ZoneInfo

if __package__:
    from . import rileva as r
else:
    import rileva as r


FILE = r.FILE.with_name("inventario.json")
GRIGLIA = next(f["url"] for f in r.FONTI if f["id"] == "4893")
BASE = GRIGLIA.split("/igrid/")[0]
MESI = "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre".split()
OGGETTO = re.compile(r"elenco beni confiscati aggiornato a ([a-z]+) (20[0-9]{2})")
CAMPI = {"ap-dataAtto", "ap-numeroAtto", "ap-sottocategoria", "ap-oggetto", "ap-stato", "ap-numeroAllegati", "ap-dataPubblicazione"}


class Pagina(r.Pagina):
    """Trattiene solo le celle utili alla verifica, mai le note o i proponenti."""

    def __init__(self, html):
        self.pubblicazioni = []
        self.righe_indice = []
        self.bdncp = {}
        self.campi = {}
        self.campo = self.riga = self.cella = None
        super().__init__(html)

    def handle_starttag(self, tag, attrs):
        super().handle_starttag(tag, attrs)
        a = dict(attrs)
        classi = set((a.get("class") or "").split())
        if tag == "table" and "dettaglio-table" in classi:
            self.pubblicazioni.append(a.get("data-id-pubblicazione"))
        if tag == "tr":
            self.riga = a.get("data-id") if "master-detail-list-line" in classi else None
            self.campo = next(iter(CAMPI & classi), None)
            self.colonne, self.link = [], []
        if tag == "td" and (self.campo or self.riga):
            self.cella = []
        if tag == "a" and self.riga and "anticorruzione.it/" in (a.get("href") or ""):
            self.bdncp.setdefault(self.riga, []).append(a["href"])
        if tag == "a" and self.riga and "master-detail-list-link-a" in classi:
            self.link.append(a.get("href"))

    def handle_data(self, data):
        super().handle_data(data)
        if self.cella is not None:
            self.cella.append(data)

    def handle_endtag(self, tag):
        super().handle_endtag(tag)
        if tag == "td" and self.cella is not None:
            self.colonne.append(r.normalizza(" ".join(self.cella)))
            self.cella = None
        if tag == "tr":
            if self.riga:
                self.righe_indice.append((self.riga, self.colonne, self.link))
            if self.campo:
                if self.campo in self.campi or len(self.colonne) != 2:
                    raise ValueError("Campi di dettaglio ambigui")
                self.campi[self.campo] = self.colonne[1]
            self.campo = self.riga = None


def scarica(url):
    richiesta = Request(url, headers={"User-Agent": "LameziaTrasparente/1.0 (metadati inventario AT)"})
    with build_opener(r.SenzaRinvii).open(richiesta, timeout=25) as risposta:
        if risposta.status != 200 or risposta.headers.get_content_type() != "text/html":
            raise ValueError("Risposta inattesa")
        dati = risposta.read(r.LIMIT + 1)
        if len(dati) > r.LIMIT:
            raise ValueError("Pagina troppo grande")
        return Pagina(dati.decode("utf-8"))


def rileva(giorno, leggi=scarica):
    indice = leggi(GRIGLIA)
    n = indice.totale(GRIGLIA)
    if not n or n > 20 or len(indice.righe_indice) != n:
        raise ValueError("Griglia incompleta o non verificabile")
    edizioni, visti = {}, set()
    for codice, colonne, link in indice.righe_indice:
        if codice in visti or not re.fullmatch(r"[1-9][0-9]{0,11}", codice) or len(colonne) != 4:
            raise ValueError("Riga di inventario non valida")
        visti.add(codice)
        categoria, oggetto, date, _ = colonne
        if "beni confiscati" not in categoria and "beni confiscati" not in oggetto:
            continue
        m = OGGETTO.fullmatch(oggetto)
        if "beni confiscati" not in categoria or not m or m[1] not in MESI:
            raise ValueError("Verificare il titolo del nuovo elenco")
        mese = f"{m[2]}-{MESI.index(m[1]) + 1:02d}"
        url = f"{BASE}/display/{codice}?p_p_state=pop_up"
        if link != [url]:
            raise ValueError("Origine o identificativo non valido")
        pagina = leggi(url)
        c = pagina.campi
        if (not pagina.fine or pagina.pubblicazioni != [codice]
                or {"alert-danger", "alert-error", "alert-warning"}.intersection(pagina.classi)
                or c.get("ap-sottocategoria") != "beni confiscati" or c.get("ap-oggetto") != oggetto
                or c.get("ap-stato") != "attivo" or not re.fullmatch(r"[0-9]{1,5}", c.get("ap-numeroAllegati", ""))
                or c.get("ap-dataPubblicazione", "").replace(" - ", " ") != date):
            raise ValueError("Dettaglio non verificabile")
        inizio, fine = [datetime.strptime(s, "%d/%m/%Y").date().isoformat() for s in date.split()]
        if not inizio <= giorno <= fine or mese > giorno[:7]:
            raise ValueError("Periodo incoerente")
        edizioni.setdefault(mese, []).append({
            "id": codice, "data": inizio, "allegati": int(c["ap-numeroAllegati"]), "url": url,
        })
    if not edizioni:
        raise ValueError("Nessuna edizione confrontabile")
    return {
        "osservata": giorno, "rubrica": "4893",
        "edizioni": [{"mese": mese, "schede": sorted(schede, key=lambda a: a["id"])}
                     for mese, schede in sorted(edizioni.items())],
    }


if __name__ == "__main__":
    dati = rileva(datetime.now(ZoneInfo("Europe/Rome")).date().isoformat())
    tmp = FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(dati, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(FILE)
    print("Edizioni dell'elenco rilevate:", len(dati["edizioni"]))
