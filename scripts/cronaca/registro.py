"""Verifica della rassegna e spoglio locale. Nessuna scrittura sul sito o sul database."""
import argparse
import csv
import hashlib
import json
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
from datetime import date, datetime
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import build_opener, HTTPRedirectHandler, Request
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[2]
DATI = ROOT / "artifacts/lamezia-trasparente/src/data"
ROMA = ZoneInfo("Europe/Rome")
CATALOGO = json.loads((DATI / "cronacaCatalogo.json").read_text(encoding="utf-8"))
VOCI = CATALOGO["voci"]
EDIZIONE = json.loads((DATI / "cronaca.json").read_text(encoding="utf-8"))
IMPRONTA = "ecdafb5d9e672c660951b84b8b1b05be299c3bcbf4cd39670ab5636f248fdba4"
FEED = ("www.lameziaterme.it", "www.corrieredilamezia.it", "www.lameziainforma.it", "cityonelamezia.it")
INIZIO = date(2025, 1, 1)


def verifica(originale=None, edizione=None, luoghi=None):
    """Controlla l'edizione distribuita o una prova ancora in memoria."""
    from jsonschema import Draft202012Validator, FormatChecker
    edizione = edizione or EDIZIONE
    schema = ROOT / "data/legalita/ltceds/public-event-1.0-draft.1.schema.json"
    validator = Draft202012Validator(json.loads(schema.read_text()), format_checker=FormatChecker())
    payload = json.dumps(VOCI, ensure_ascii=False, separators=(",", ":"), sort_keys=True).encode()
    if hashlib.sha256(payload).hexdigest() != IMPRONTA or edizione["catalogo"] != CATALOGO["versione"]:
        raise ValueError("Catalogo diverso dalla versione di riferimento")
    if originale:
        with originale.open(encoding="utf-8-sig", newline="") as stream:
            if list(csv.DictReader(stream)) != VOCI:
                raise ValueError("Il catalogo non coincide con il CSV di riferimento")
    codici = {v["codice"] for v in VOCI}
    fasi = {f["id"] for f in json.loads((DATI / "cronacaFasi.json").read_text(encoding="utf-8"))}
    ids, fonti, editori, impronte, classificazioni = set(), set(), set(), set(), set()
    oggi = datetime.now(ROMA).date()
    for scheda in edizione["schede"]:
        e = scheda["evento"]
        validator.validate(e)
        if e["event_id"] in ids or not set(scheda["codici"]) <= codici:
            raise ValueError("Identità ripetuta o codice sconosciuto")
        ids.add(e["event_id"])
        classificazioni.update(scheda["codici"])
        if ("fase" in scheda) != bool(e.get("procedural_summary")) or scheda.get("fase", "indagini") not in fasi:
            raise ValueError("Ogni sviluppo richiede la propria fase: " + e["title"])
        t = e["temporal"]
        inizio = date.fromisoformat(t["start"])
        fine = date.fromisoformat(t.get("end", t["start"]))
        revisione = datetime.fromisoformat(e["updated_at"]).astimezone(ROMA).date()
        if not INIZIO <= inizio <= fine <= revisione <= oggi:
            raise ValueError("Periodo incoerente")
        if e["record_status"] != "published" or e["quality"]["privacy_review"] != "passed":
            raise ValueError("Scheda fuori dal perimetro di pubblicazione")
        if e["privacy_tier"] != "suppressed" or any(l["geometry"] for l in e["locations"]):
            raise ValueError("Geometrie non ammesse")
        impronta = (t["start"], normalizza(e["title"]))
        if impronta in impronte:
            raise ValueError("Possibile duplicato da risolvere")
        impronte.add(impronta)
        for fonte in e["sources"]:
            fonti.add(fonte["url"])
            editori.add(urlsplit(fonte["url"]).hostname.removeprefix("www."))
    if luoghi is None:
        luoghi = json.loads((DATI / "cronacaLuoghi.json").read_text(encoding="utf-8"))
    if set(luoghi) != ids or any(not isinstance(k, str) or not k for k in luoghi.values()):
        raise ValueError("Verificare il raccordo geografico degli episodi")
    return dict(episodi=len(ids), articoli=len(fonti), testate=len(editori),
                codici_utilizzati=len(classificazioni), tipologie=len(VOCI),
                famiglie=len({v["famiglia"] for v in VOCI}))


def senza_accenti(testo):
    testo = unicodedata.normalize("NFKD", testo.casefold())
    return "".join(c for c in testo if not unicodedata.combining(c))


def normalizza(testo):
    return " ".join(re.findall(r"[a-z0-9]+", senza_accenti(testo)))


def regola(termine):
    # Each stem has its own optional wildcard, including inside phrases.
    parole = re.findall(r"([a-z0-9]+)(\*?)", senza_accenti(termine))
    if not parole:
        return r"(?!)"
    return r"\b" + " ".join(base + (r"\w*" if suffisso else "") for base, suffisso in parole) + r"\b"


REGOLE = {v["codice"]: re.compile("|".join(regola(x) for x in v["termini"].split(","))) for v in VOCI}
LUOGO = re.compile(r"\b(?:lamezia|lametin\w*|sambiase|nicastro|sant eufemia)\b")


def candidati(xml, dominio, oggi, noti):
    if re.search(br"<!DOCTYPE|<!ENTITY", xml, re.I):
        raise ValueError("DTD non consentita")
    root = ET.fromstring(xml)
    items = root.findall("./channel/item")
    if not items:
        raise ValueError("Feed senza elementi RSS")
    risultati = []
    for item in items[:100]:
        link = (item.findtext("link") or "").strip()
        url = urlsplit(link)
        if url.scheme != "https" or url.netloc != dominio or not url.path.strip("/"):
            continue
        if url.query or url.fragment:
            continue
        when = parsedate_to_datetime(item.findtext("pubDate") or "")
        if when.tzinfo is None:
            raise ValueError("Data del feed senza fuso")
        pubblicata = when.astimezone(ROMA).date()
        if not INIZIO <= pubblicata <= oggi:
            continue
        testo = normalizza(re.sub("<[^>]+>", " ", " ".join(
            item.findtext(tag) or "" for tag in ("title", "description"))[:4000]))
        if not LUOGO.search(testo):
            continue
        codici = [codice for codice, regex in REGOLE.items() if regex.search(testo)]
        if codici:
            risultati.append(dict(url=link, pubblicata=pubblicata.isoformat(),
                                   gia_citata=link in noti, suggerimenti=codici))
    return risultati


class SenzaRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def indice(riga):
    # Stable LTCEDS candidate key. Do not retain potentially identifying URL slugs.
    link = riga["url"]
    dominio = urlsplit(link).hostname
    identita = json.dumps([f"rss:{dominio}", f"url:{link}"], separators=(",", ":"), ensure_ascii=False)
    return dict(testata=dominio, pubblicata=riga["pubblicata"],
                gia_citata=riga["gia_citata"],
                chiave="cand_" + hashlib.sha256(identita.encode()).hexdigest())


def spoglio(solo_indice=False):
    client = build_opener(SenzaRedirect())
    noti = {s["url"] for r in EDIZIONE["schede"] for s in r["evento"]["sources"]}
    oggi = datetime.now(ROMA).date()
    esiti, proposte = {}, {}
    for dominio in FEED:
        try:
            req = Request(f"https://{dominio}/feed/", headers={"User-Agent": "LameziaTrasparente/1.0"})
            with client.open(req, timeout=12) as res:
                xml = res.read(2_000_001)
            if len(xml) > 2_000_000:
                raise ValueError("Limite dimensionale")
            for r in candidati(xml, dominio, oggi, noti):
                proposte[r["url"]] = indice(r) if solo_indice else r
            esiti[dominio] = "ok"
        except (OSError, ValueError, TypeError, ET.ParseError, OverflowError) as err:
            esiti[dominio] = type(err).__name__
    print(json.dumps(dict(canali=esiti, da_verificare=list(proposte.values())), ensure_ascii=False, indent=2))
    if any(v != "ok" for v in esiti.values()):
        sys.exit(2)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--csv", type=Path, help="Confronto integrale con dati/catalogo.csv")
    modo = parser.add_mutually_exclusive_group()
    modo.add_argument("--indice", action="store_true", help="Spoglio RSS senza URL né ipotesi di reato")
    modo.add_argument("--rss", action="store_true", help="Solo candidati da verificare, su stdout")
    args = parser.parse_args()
    if args.rss or args.indice:
        spoglio(args.indice)
    else:
        print(json.dumps(verifica(args.csv), ensure_ascii=False))
