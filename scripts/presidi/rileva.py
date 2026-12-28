"""Letture giornaliere delle sole griglie pubbliche di Amministrazione trasparente.

Il menu ufficiale associa data-resource a data-mainurl. Si verificano gli abbinamenti
prima di interrogare una lista chiusa di URL, senza scaricare pagine di dettaglio,
allegati o esportazioni. Unità: risultati in elenco (schede esposte per PAS).
Testi introduttivi e rinvii esterni sono fuori perimetro. Una griglia vuota non
indica che manchino atti, soggetti, controlli o pubblicazioni dovute.
"""
import argparse
import json
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime
from html.parser import HTMLParser
from http.client import HTTPException
from pathlib import Path
from urllib.request import HTTPRedirectHandler, Request, build_opener
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[2]
FILE = ROOT / "artifacts/lamezia-trasparente/src/lib/presidi/serie.json"
ORIGIN = "https://lameziaterme.trasparenza-valutazione-merito.it"
MENU = ORIGIN + "/web/trasparenza/trasparenza"
LIMIT = 3 * 1024 * 1024
MARCATORI = {
    "table-albi-soggetto", "table-albi-soggetto-header", "jcitygov-albo-soggetti",
    "pagination", "master-detail-list-table", "alert-error", "alert-danger", "alert-warning",
}


def fonte(numero, titolo, *schede, percorso="papca-g/-/papca"):
    return dict(id=str(numero), titolo=titolo, schede=list(schede),
                url=f"{ORIGIN}/web/trasparenza/{percorso}/igrid/{numero}")


FONTI_INIZIALI = [
    fonte(4726, "Controlli sulle attività economiche", "AUT-03"),
    fonte(4590, "Tipologie di procedimento", "AUT-02"),
    fonte(4513, "Atti di governo del territorio", "URB-01"),
    fonte(4512, "Proposte di trasformazione urbanistica", "URB-01", "URB-02"),
    fonte(4893, "Patrimonio immobiliare", "PAT-02"),
    fonte(4892, "Canoni di locazione o affitto", "PAT-01", "PAT-02"),
    fonte(4729, "Criteri e modalità", "BEN-01", "BEN-02"),
    fonte(4732, "Atti di concessione", "BEN-02", percorso="pab-s/-/pab"),
    fonte(4676, "Società partecipate", "SOC-01", "SOC-02", percorso="pas/-/pas"),
    fonte(4705, "Affidamenti di servizi pubblici locali", "SPL-01"),
    fonte(4603, "Controllo sulla qualità dei servizi", "SPL-02"),
    fonte(4803, "Atti di programmazione delle opere pubbliche", "APP-04"),
    fonte(4505, "Varianti in corso d’opera", "APP-03"),
    fonte(4798, "Tempi costi e indicatori di realizzazione delle opere pubbliche", "APP-17", "APP-18"),
    fonte(4715, "Bandi di concorso", "ORG-02", percorso="pas/-/pas"),
    fonte(4713, "Titolari di incarichi di collaborazione o consulenza", "ORG-03", percorso="pas/-/pas"),
    fonte(4663, "Documenti di programmazione strategico - gestionale", "GOV-01"),
    fonte(4522, "Relazione sulla performance", "GOV-01"),
    fonte(4670, "Piano triennale per la prevenzione della corruzione e della trasparenza", "GOV-02"),
    fonte(4661, "Relazione del responsabile della prevenzione della corruzione e della trasparenza", "GOV-02"),
    fonte(4604, "Controllo successivo di regolarità amministrativa", "CTL-03", "CTL-01"),
    fonte(4642, "Registro degli accessi", "FOI-01"),
    fonte(4612, "Catalogo dei dati, metadati e delle banche dati", "DAT-01"),
]

# Ogni ampliamento è un elenco esplicito, in coda. Non alterare gli abbinamenti
# già osservati. Le due griglie del piano anticorruzione hanno indirizzi distinti.
AGGIUNTE = [
    fonte(4660, "Provvedimenti adottati dall'A.N.AC. ed atti di adeguamento a tali provvedimenti", "APP-09"),
    fonte(4908, "Disposizioni generali - Piano triennale per la prevenzione della corruzione e della trasparenza", "GOV-02"),
    fonte(4524, "Piano della Performance", "GOV-01"),
    fonte(4668, "Responsabile della prevenzione della corruzione e della trasparenza", "GOV-02"),
    fonte(4605, "Controllo di gestione", "CTL-01"),
    fonte(4602, "Controllo strategico", "GOV-01", "CTL-01"),
    fonte(4557, "Relazione dell'OIV sul funzionamento complessivo del Sistema di valutazione, trasparenza e integrità dei controlli interni",
          "CTL-01", percorso="pas/-/pas"),
    fonte(4556, "Carta dei servizi e standard di qualità", "SPL-02"),
    fonte(4558, "Costi contabilizzati", "SPL-02"),
    fonte(4659, "Codice disciplinare e codice di condotta", "ORG-01"),
    fonte(4710, "Documenti di gara", "APP-13"),
    fonte(4644, "Accesso civico semplice concernente dati, documenti e informazioni soggetti a pubblicazione obbligatoria", "FOI-01"),
    fonte(4643, "Accesso civico generalizzato concernente dati e documenti ulteriori", "FOI-01"),
    fonte(4804, "Privacy", "DAT-02"),
]
FONTI = FONTI_INIZIALI + AGGIUNTE


def normalizza(s):
    return " ".join(s.casefold().replace("a'", "à").replace("’", "'").split())


class Pagina(HTMLParser):
    """Trattiene solo metadati strutturali e messaggi dei contatori."""

    def __init__(self, html):
        super().__init__()
        self.menu, self.canonici, self.avvisi = set(), [], []
        self.classi = {}
        self.righe = self.intestazioni = self.dimensione = 0
        self.prima_cella = False
        self.nel_contatore = self.selettore = self.fine = False
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "a" and a.get("data-mainurl") and a.get("data-resource"):
            self.menu.add((ORIGIN + a["data-mainurl"], normalizza(a["data-resource"])))
        if tag == "link" and a.get("rel") == "canonical":
            self.canonici.append(a.get("href"))
        classes = (a.get("class") or "").split()
        for cls in MARCATORI.intersection(classes):
            self.classi[cls] = self.classi.get(cls, 0) + 1
        # Alcune griglie racchiudono le intestazioni in <tr>, altre no.
        if tag == "tr":
            self.prima_cella = True
        if tag == "td":
            if self.prima_cella:
                self.righe += 1
            self.prima_cella = False
        if tag == "th":
            self.intestazioni += 1
        if tag == "select" and a.get("id") == "selectPagination":
            self.selettore = True
        if self.selettore and tag == "option" and "selected" in a:
            self.dimensione = int(a["value"])
        if tag == "div" and "alert-info" in classes:
            self.nel_contatore = True

    def handle_endtag(self, tag):
        if tag == "tr":
            self.prima_cella = False
        if tag == "div":
            self.nel_contatore = False
        if tag == "select":
            self.selettore = False
        if tag == "html":
            self.fine = True

    def handle_data(self, data):
        if self.nel_contatore or re.fullmatch(r"\s*Pagina 1 di \d+ \(\d+ risultati\)\s*", data):
            self.avvisi.append(data.strip())

    def totale(self, url):
        if not self.fine or self.canonici != [url] or any(
            x in self.classi for x in ("alert-error", "alert-danger", "alert-warning")
        ):
            return None
        avvisi = " ".join(" ".join(self.avvisi).split())
        if "/pas/-/pas/" in url:
            # Qui il portale mostra schede non paginate. Nessun identificativo acquisito.
            n = self.classi.get("table-albi-soggetto", 0)
            if "jcitygov-albo-soggetti" not in self.classi or "pagination" in self.classi:
                return None
            if n and n == self.classi.get("table-albi-soggetto-header") and not avvisi:
                return n
            if not n and not self.righe and avvisi == "Nessun soggetto presente":
                return 0
            return None
        riepilogo = re.findall(r"Sono stati trovati ([0-9]{1,9}) risultati in ([0-9]{1,9}) pagine\.", avvisi)
        if len(riepilogo) != 1 or self.classi.get("master-detail-list-table") != 1:
            return None
        n, pagine = map(int, riepilogo[0])
        if (not self.intestazioni or self.dimensione != 20
                or self.righe != min(n, self.dimensione)
                or pagine != (n + self.dimensione - 1) // self.dimensione
                or re.findall(r"Pagina 1 di (\d+) \((\d+) risultati\)", avvisi) != [(str(pagine), str(n))]):
            return None
        return n


class SenzaRinvii(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def scarica(url, *, pagina=Pagina):
    richiesta = Request(url, headers={"User-Agent": "LameziaTrasparente/1.0 (conteggi pubblici AT)"})
    with build_opener(SenzaRinvii).open(richiesta, timeout=20) as risposta:
        if risposta.status != 200 or risposta.headers.get_content_type() != "text/html":
            raise ValueError("Risposta inattesa")
        dati = risposta.read(LIMIT + 1)
        if len(dati) > LIMIT:
            raise ValueError("Pagina troppo grande")
        return pagina(dati.decode("utf-8"))


def raccogli(fonti=FONTI, leggi=scarica, *, controllo=None):
    def pagina(url):
        for tentativo in range(2):
            try:
                return leggi(url)
            except (TimeoutError, ConnectionError):
                if tentativo:
                    return None
            except (OSError, HTTPException, ValueError, KeyError, TypeError):
                return None

    indice = pagina(MENU)

    def misura(f):
        url = f["url"]
        if indice and indice.fine and any(u == url and titolo.endswith(normalizza(f["titolo"]))
                                        for u, titolo in indice.menu):
            griglia = pagina(url)
            if griglia:
                return griglia.totale(url)
        return None

    with ThreadPoolExecutor(max_workers=2) as pool:
        valori = dict(zip((f["id"] for f in fonti), pool.map(misura, fonti)))
    # Un azzeramento generalizzato può provenire da un guasto del portale.
    # Durante l'ampliamento, se necessario, si controlla una griglia nota del
    # medesimo portale. Il suo valore non entra nelle nuove letture.
    if not any(valori.values()) and not (controllo and misura(controllo)):
        return dict.fromkeys(valori)
    return valori


def storico(serie, giorno):
    fonti = serie["fonti"]
    ids = {f["id"] for f in fonti}
    if len(ids) != len(fonti):
        raise ValueError("Rubriche incoerenti")
    righe = {}
    for r in serie["letture"]:
        chiave = (r["data"], r["id"])
        n = r["totale"]
        if (set(r) != {"id", "data", "totale"} or chiave in righe or r["id"] not in ids
                or date.fromisoformat(r["data"]).isoformat() != r["data"]
                or r["data"] > giorno or (n is not None and (type(n) is not int or n < 0))):
            raise ValueError("Storico incoerente")
        righe[chiave] = n
    return righe


def aggiorna(serie, giorno, valori):
    """Una lettura per data e rubrica. Un errore non cancella una lettura valida."""
    righe = storico(serie, giorno)
    if {f["id"] for f in serie["fonti"]} != set(valori):
        raise ValueError("Rubriche incoerenti")
    precedenti = {i: righe[d, i] for d, i in sorted(righe) if d < giorno and righe[d, i] is not None}
    delta = {}
    for i, n in valori.items():
        if n is not None or (giorno, i) not in righe:
            righe[giorno, i] = n
        delta[i] = n - precedenti[i] if n is not None and i in precedenti else None
    serie["letture"] = [dict(id=i, data=d, totale=righe[d, i]) for d, i in sorted(righe)]
    return delta


def rileva(serie, giorno, *, estendi=False, leggi=scarica):
    """Ammette solo la migrazione esplicita dal perimetro precedente, senza retrodatazioni."""
    if set(serie) != {"fonti", "letture"} or serie["fonti"] not in (FONTI, FONTI_INIZIALI):
        raise ValueError("Verificare il perimetro prima di confrontare le serie")
    storico(serie, giorno)
    if not estendi:
        if serie["fonti"] != FONTI:
            raise ValueError("Per acquisire solo le rubriche aggiunte usare --estendi")
        valori = raccogli(FONTI, leggi)
        return valori, aggiorna(serie, giorno, valori)
    if serie["fonti"] == FONTI:
        return {}, {}
    if len({f["id"] for f in FONTI}) != len(FONTI):
        raise ValueError("Identificativo di rubrica già utilizzato")
    controllo = next(f for f in FONTI_INIZIALI if f["id"] == "4729")
    valori = raccogli(AGGIUNTE, leggi, controllo=controllo)
    if any(n is None for n in valori.values()):
        raise ValueError("Ampliamento sospeso, griglie non verificabili: " +
                         ", ".join(i for i, n in valori.items() if n is None))
    nuove = {"fonti": AGGIUNTE, "letture": []}
    delta = aggiorna(nuove, giorno, valori)
    serie["fonti"] = FONTI
    serie["letture"] = sorted(serie["letture"] + nuove["letture"], key=lambda x: (x["data"], x["id"]))
    return valori, delta


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--estendi", action="store_true", help="Acquisisci soltanto le rubriche aggiunte in questa versione")
    opzioni = parser.parse_args()
    if opzioni.estendi and not FILE.exists():
        parser.error("--estendi richiede una serie esistente")
    serie = json.loads(FILE.read_text(encoding="utf-8")) if FILE.exists() else {"fonti": FONTI, "letture": []}
    giorno = datetime.now(ZoneInfo("Europe/Rome")).date().isoformat()
    valori, delta = rileva(serie, giorno, estendi=opzioni.estendi)
    if not valori:
        print("Perimetro già aggiornato")
        return
    for i, valore in valori.items():
        print(f"{giorno} AT {i} | risultati {valore} | variazione {delta[i]}")
    temporaneo = FILE.with_suffix(".tmp")
    temporaneo.write_text(json.dumps(serie, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporaneo.replace(FILE)


if __name__ == "__main__":
    main()
