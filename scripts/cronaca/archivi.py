"""Spoglio mensile del solo indice pubblico WordPress. Non scrive schede LTCEDS."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta
from html import unescape
import json
from pathlib import Path
import re
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import build_opener, Request
from urllib.robotparser import RobotFileParser

from registro import EDIZIONE, LUOGO, REGOLE, ROMA, SenzaRedirect, indice, normalizza

FONTI = ("www.corrieredilamezia.it", "cityonelamezia.it", "www.corrieredellacalabria.it", "www.lameziaterme.it")
TEMI = {"furti": {"T01", "T02", "T03", "T04", "T05", "T06"},
        "incendi": {"I02"}, "stupefacenti": {"D01", "D02", "D03"}}
AGENTE = "LameziaTrasparente/1.0 (+https://lamezia-trasparente.pages.dev/cronaca/)"
NOTI = {s["url"].replace("https://www.", "https://")
        for r in EDIZIONE["schede"] for s in r["evento"]["sources"]}
STOP = set("alla allo alle dalla dello nella delle negli della degli dalle sulle questo questa dopo prima arrestato indagini lamezia lametino terme polizia carabinieri stato anni".split())


def mesi(oggi):
    return [f"{anno}-{m:02}" for anno in range(2025, oggi.year + 1)
            for m in range(1, 13) if date(anno, m, 1) <= oggi]


def endpoint(host, mese, pagina, *, fino=None, progressivo=False):
    primo = date.fromisoformat(mese + "-01")
    dopo = primo - timedelta(days=1)
    prima = (primo + timedelta(days=32)).replace(day=1)
    if fino is not None:
        prima = min(prima, fino + timedelta(days=1))
    ordine = "&orderby=id&order=asc" if progressivo else ""
    ricerca = "&search=lamezia" if host == "www.corrieredellacalabria.it" else ""
    return (f"https://{host}/wp-json/wp/v2/posts?after={dopo}T23:59:59&before={prima}T00:00:00"
            f"&per_page=100&_fields=id,date,link,title,excerpt&page={pagina}{ricerca}{ordine}")


def pagina_archivio(host, mese, pagina, oggi, *, osserva=None, fino=None):
    # City One ha restituito pagine di età diversa nel mese ancora aperto.
    # Leggiamo dal primo ID: i nuovi post in coda non spostano i precedenti.
    # Il limite giornaliero mantiene una sola finestra per tutte le pagine.
    # LameziaTerme.it richiede lo stesso ordine anche per audit e letture del corpo.
    # City One conserva l'ordine di campionamento delle letture con osservatore.
    mese_corrente = mese == oggi.strftime("%Y-%m")
    progressivo = mese_corrente and (
        host == "www.lameziaterme.it"
        or (host == "cityonelamezia.it" and osserva is None and fino is None)
    )
    return endpoint(host, mese, pagina, fino=(fino or oggi) if progressivo else fino,
                   progressivo=progressivo)


def pulisci(testo):
    return normalizza(unescape(re.sub(r"<[^>]*>", " ", testo[:6000])))


def valuta(r, host, mese, oggi):
    data = datetime.fromisoformat(r["date"]).date()
    link = r["link"]
    u = urlsplit(link)
    if (u.scheme != "https" or u.netloc != host or not u.path.strip("/") or u.query or u.fragment
            or not data.isoformat().startswith(mese) or data > oggi or type(r["id"]) is not int):
        raise ValueError("Metadati incongruenti")
    titolo = pulisci(r["title"]["rendered"])
    testo = titolo + " " + pulisci(r["excerpt"]["rendered"])
    if not LUOGO.search(testo):
        return None
    codici = [k for k, regola in REGOLE.items() if regola.search(testo)]
    if not codici:
        return None
    base = indice(dict(url=link, pubblicata=data.isoformat(),
                       gia_citata=link.replace("https://www.", "https://") in NOTI))
    parole = {p for p in titolo.split() if len(p) > 3 and p not in STOP and not p.isdigit()}
    return dict(**base, id_post=r["id"], codici=codici, parole=parole,
                titolo_pertinente=any(REGOLE[k].search(titolo) for k in codici))


def analizza(host, mese, oggi, leggi, *, osserva=None):
    """Verifica totali, pagine e ID distinti. Un errore non cancella le righe valide."""
    info = dict(testata=host, mese=mese, attese=None, pagine=0, lette=0, selezionate=0,
                stato="parziale", errori=[])
    viste, link, selezione = set(), set(), []
    n = 1
    pagina = 1
    while pagina <= min(n, 40):
        try:
            payload = leggi(host, mese, pagina)
            totale, pagine, righe = payload["total"], payload["pages"], payload["rows"]
            if (not isinstance(righe, list) or type(totale) is not int or totale < 0
                    or type(pagine) is not int or pagine != (totale + 99) // 100):
                raise ValueError("Paginazione")
            if pagina == 1:
                info["attese"], n = totale, pagine
            if totale != info["attese"] or len(righe) != min(100, max(0, totale - (pagina - 1) * 100)):
                info["errori"].append("totali")
            info["pagine"] += 1
            for r in righe:
                try:
                    segnale = valuta(r, host, mese, oggi)
                    if r["id"] in viste or r["link"] in link:
                        info["errori"].append("duplicato")
                        continue
                    viste.add(r["id"])
                    link.add(r["link"])
                    if segnale:
                        selezione.append(segnale)
                except (KeyError, ValueError, TypeError, AttributeError):
                    info["errori"].append("riga")
                    continue
                if osserva is not None:
                    # Anche gli esclusi validi, una volta sola. Mai le righe scartate per errore.
                    osserva(r, host, mese, pagina, segnale)
        except HTTPError as exc:
            info["errori"].append("HTTP_" + str(exc.code))
            if exc.code in (401, 403, 429):
                break
        except (OSError, KeyError, ValueError, TypeError, OverflowError) as exc:
            info["errori"].append(type(exc).__name__)
        pagina += 1
    info["errori"] = sorted(set(info["errori"]))
    info.update(lette=len(viste), selezionate=len(selezione))
    if not info["errori"] and info["attese"] == len(viste) and info["pagine"] == max(1, n):
        info["stato"] = "riscontro" if viste else "vuoto"
    return info, selezione


def collega(candidati):
    """Solo indizi di lettura congiunta, nessuna fusione tra episodi o fonti."""
    ordinati = sorted(candidati, key=lambda x: (x["pubblicata"], x["chiave"]))
    for r in ordinati:
        r["confronti"] = []
    for i, a in enumerate(ordinati):
        for j in range(i - 1, -1, -1):
            b = ordinati[j]
            if (date.fromisoformat(a["pubblicata"]) - date.fromisoformat(b["pubblicata"])).days > 3:
                break
            if a["testata"] == b["testata"] or not set(a["codici"]).intersection(b["codici"]):
                continue
            comuni = a["parole"] & b["parole"]
            if len(comuni) >= 2 and len(comuni) * 5 >= len(a["parole"] | b["parole"]):
                a["confronti"].append(b["chiave"])
                b["confronti"].append(a["chiave"])
    return [{k: v for k, v in r.items() if k != "parole"} for r in ordinati]


def ritenta(leggi, pausa=10):
    """Un solo nuovo tentativo in caso di timeout o indisponibilità temporanea."""
    try:
        return leggi()
    except HTTPError as exc:
        if exc.code not in (502, 503, 504) or (exc.headers and "Retry-After" in exc.headers):
            raise
    except URLError as exc:
        if not isinstance(exc.reason, TimeoutError):
            raise
    except TimeoutError:
        pass
    time.sleep(max(10, pausa))
    return leggi()


def acquisisci(host, periodi, oggi, *, osserva=None, fino=None, corpo=False):
    client = build_opener(SenzaRedirect())
    robots = RobotFileParser()
    def scarica(url, limite):
        with client.open(Request(url, headers={"User-Agent": AGENTE}), timeout=48) as res:
            dati = res.read(limite + 1)
            if len(dati) > limite:
                raise ValueError("Dimensione")
            return dati, res.headers

    try:
        regole, _ = scarica("https://" + host + "/robots.txt", 512000)
        robots.parse(regole.decode().splitlines())
        stop = None
    except (OSError, ValueError) as exc:
        stop = "robots_" + type(exc).__name__

    def leggi(host, mese, pagina):
        url = pagina_archivio(host, mese, pagina, oggi, osserva=osserva, fino=fino)
        if corpo:
            url = url.replace("title,excerpt", "title,excerpt,content")
        if not robots.can_fetch(AGENTE, url):
            raise PermissionError("robots")
        pausa = max(1.05, robots.crawl_delay(AGENTE) or 0)
        time.sleep(pausa)
        if osserva is not None or (
            host == "www.lameziaterme.it" and mese == oggi.strftime("%Y-%m")
        ):
            dati, intestazioni = ritenta(lambda: scarica(url, 12000000 if corpo else 3000000), pausa)
        else:
            dati, intestazioni = scarica(url, 3000000)
        return dict(total=int(intestazioni["X-WP-Total"]), pages=int(intestazioni["X-WP-TotalPages"]),
                    rows=json.loads(dati))

    esiti = []
    for mese in periodi:
        if stop:
            esiti.append((dict(testata=host, mese=mese, attese=None, pagine=0, lette=0,
                               selezionate=0, stato="parziale", errori=[stop]), []))
            continue
        info, righe = analizza(host, mese, oggi, leggi, osserva=osserva)
        esiti.append((info, righe))
        if set(info["errori"]) & {"HTTP_401", "HTTP_403", "HTTP_429", "PermissionError"}:
            stop = "sospesa"
    return esiti


def esporta(esiti, oggi, out, privato=False):
    out.mkdir(exist_ok=True, parents=True)
    verifiche = sorted([info for info, _ in esiti], key=lambda x: (x["mese"], x["testata"]))
    for info, segnali in esiti:
        info["temi"] = {tema: sum(not codici.isdisjoint(r["codici"]) for r in segnali)
                        for tema, codici in TEMI.items()}
    articoli = {r["chiave"]: r for _, righe in esiti for r in righe}
    coda = collega(articoli.values())
    def salva(nome, dati):
        (out / nome).write_text(json.dumps(dati, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    salva("cronacaSpoglio.json", dict(al=oggi.isoformat(), verifiche=verifiche))
    salva("indice.json", [{k: r[k] for k in ("chiave", "testata", "pubblicata", "gia_citata")} for r in coda])
    if privato:
        salva("revisione.json", coda)
    return sum(v["stato"] == "parziale" for v in verifiche)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--mese", action="append", help="AAAA-MM ripetibile, altrimenti tutto dal 2025")
    p.add_argument("--fonte", choices=FONTI, action="append")
    p.add_argument("--rotazione", action="store_true", help="Mese in corso e mese storico a rotazione")
    p.add_argument("--privato", action="store_true", help="Coda locale con ID di post, codici e riscontri")
    args = p.parse_args()
    oggi = datetime.now(ROMA).date()
    storico = mesi(oggi)
    periodi = list(dict.fromkeys(args.mese or storico))
    if args.rotazione:
        periodi = list(dict.fromkeys([storico[-1], storico[oggi.toordinal() % max(1, len(storico)-1)]]))
        if oggi.day == 1 and len(storico) > 1 and storico[-2] not in periodi:
            periodi.append(storico[-2])
    if not set(periodi) <= set(storico):
        p.error("Periodo esterno all’archivio")
    with ThreadPoolExecutor(max_workers=4) as pool:
        risultati = pool.map(lambda h: acquisisci(h, periodi, oggi), dict.fromkeys(args.fonte or FONTI))
        parziali = esporta([v for fonte in risultati for v in fonte], oggi, args.out, args.privato)
    print(f"Periodi per testata con errori o pagine mancanti: {parziali}")
    raise SystemExit(2 if parziali else 0)
