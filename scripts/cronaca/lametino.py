"""Ricerca complementare. lastmod non è una data di pubblicazione o del fatto."""
import argparse
from datetime import datetime
import json
from pathlib import Path
import re
import time
from urllib.parse import unquote, urlsplit
from urllib.request import build_opener, Request
from urllib.robotparser import RobotFileParser
import xml.etree.ElementTree as ET

from archivi import AGENTE, NOTI
from registro import LUOGO, REGOLE, ROMA, SenzaRedirect, indice, normalizza

HOST = "www.lametino.it"
BASE = "https://" + HOST


def nodi(raw, elemento):
    if b"<!" in raw or b"\0" in raw:
        raise ValueError("XML non ammesso")
    root = ET.fromstring(raw)
    if not root.tag.endswith("}" + elemento) or len(root) > 50000:
        raise ValueError("Indice inatteso")
    for x in root:
        yield x.findtext("{*}loc", ""), x.findtext("{*}lastmod", "")[:10]


def trova(leggi, oggi, privato=False):
    indici = [url for url, _ in nodi(leggi(BASE + "/sitemap.xml"), "sitemapindex")]
    if not 1 <= len(indici) <= 40 or len(set(indici)) != len(indici):
        raise ValueError("Indice incompleto")
    viste = set()
    proposte = []
    for pagina in indici:
        if not re.fullmatch(re.escape(BASE) + r"/sitemap_xml_[0-9]+\.xml", pagina):
            raise ValueError("Percorso inatteso")
        for url, data in nodi(leggi(pagina), "urlset"):
            if not url.startswith(BASE + "/cronaca/") or url in viste:
                continue
            if not data or not "2025-01-01" <= data <= oggi:
                continue
            datetime.strptime(data, "%Y-%m-%d")
            viste.add(url)
            titolo = normalizza(unquote(urlsplit(url).path))
            if not LUOGO.search(titolo) or not any(r.search(titolo) for r in REGOLE.values()):
                continue
            chiave = indice(dict(url=url, pubblicata=data, gia_citata=False))["chiave"]
            riga = dict(chiave=chiave, ultima_modifica=data, gia_citata=url.replace("https://www.", "https://") in NOTI)
            if privato:
                riga["url"] = url
            proposte.append(riga)
    return dict(testata=HOST, al=oggi, indici=len(indici), url_distinti=len(viste), proposte=proposte)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--privato", action="store_true", help="Solo in locale per leggere le fonti")
    args = p.parse_args()
    client = build_opener(SenzaRedirect())
    robots = RobotFileParser()

    def scarica(url):
        with client.open(Request(url, headers={"User-Agent": AGENTE}), timeout=45) as res:
            dati = res.read(8000001)
            if len(dati) > 8000000:
                raise ValueError("Dimensione")
            return dati

    robots.parse(scarica(BASE + "/robots.txt").decode().splitlines())

    def leggi(url):
        if not robots.can_fetch(AGENTE, url):
            raise PermissionError("robots")
        time.sleep(max(2, robots.crawl_delay(AGENTE) or 0))
        return scarica(url)

    dati = trova(leggi, datetime.now(ROMA).date().isoformat(), args.privato)
    args.out.write_text(json.dumps(dati, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
