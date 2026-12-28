import json
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from archivi import FONTI, analizza, collega, endpoint, esporta, mesi, pagina_archivio

OGGI = date(2026, 12, 20)


def esempio(host, i, data="2026-12-01"):
    return dict(id=i, date=data, link=f"https://{host}/esempio-{i}/",
                title=dict(rendered="Lamezia, furto di rame nella zona industriale"),
                excerpt=dict(rendered="<p>Furto in un deposito</p>"))


def esamina(host, righe):
    return analizza(host, "2026-12", OGGI, lambda *_: dict(
        total=len(righe), pages=int(bool(righe)), rows=righe))


class Archivi(unittest.TestCase):
    def test_finestre(self):
        self.assertEqual(len(mesi(OGGI)), 24)
        self.assertIn("after=2024-12-31T23:59:59", endpoint(FONTI[0], "2025-01", 1))
        self.assertIn("before=2026-01-01T00:00:00", endpoint(FONTI[0], "2025-12", 1))
        self.assertIn("search=lamezia", endpoint(FONTI[2], "2026-02", 1))

    def test_mese_aperto_city_one(self):
        host = "cityonelamezia.it"
        for pagina in (1, 2, 5):
            url = pagina_archivio(host, "2026-12", pagina, OGGI)
            self.assertIn("before=2026-12-21T00:00:00", url)
            self.assertIn(f"page={pagina}&orderby=id&order=asc", url)
        for h, mese in [(host, "2026-11"), (FONTI[2], "2026-12")]:
            self.assertEqual(pagina_archivio(h, mese, 1, OGGI), endpoint(h, mese, 1))
        self.assertEqual(pagina_archivio(host, "2026-12", 1, OGGI, osserva=print, fino=OGGI),
                         endpoint(host, "2026-12", 1, fino=OGGI))

    def test_mese_aperto_lameziaterme_anche_nell_audit(self):
        host = "www.lameziaterme.it"
        for pagina in (1, 5, 9):
            attesa = endpoint(host, "2026-12", pagina, fino=OGGI, progressivo=True)
            self.assertEqual(pagina_archivio(host, "2026-12", pagina, OGGI), attesa)
            self.assertEqual(pagina_archivio(host, "2026-12", pagina, OGGI, osserva=print, fino=OGGI), attesa)
        storico = "2026-11"
        self.assertEqual(pagina_archivio(host, storico, 1, OGGI), endpoint(host, storico, 1))

    def test_totali_variabili_restano_parziali_anche_con_id_univoci(self):
        def leggi(host, mese, pagina):
            ids = range(100) if pagina == 1 else [100, 101]
            return dict(total=100 + pagina, pages=2, rows=[esempio(host, i) for i in ids])
        info, righe = analizza("cityonelamezia.it", "2026-12", OGGI, leggi)
        self.assertEqual((info["stato"], info["errori"], len(righe)), ("parziale", ["totali"], 102))

    def test_duplicati_fuori_periodo_e_indice_vuoto(self):
        h = FONTI[0]
        self.assertEqual(esamina(h, [])[0]["stato"], "vuoto")
        info, righe = esamina(h, [esempio(h, 1), esempio(h, 1), esempio(h, 2, "2026-12-21"),
                                  esempio(h, 3, "2026-11-30"), esempio(FONTI[1], 4)])
        self.assertEqual(info["errori"], ["duplicato", "riga"])
        self.assertEqual((info["stato"], len(righe)), ("parziale", 1))

    def test_pagina_mancante(self):
        def leggi(host, mese, pagina):
            if pagina == 2:
                raise TimeoutError()
            return dict(total=101, pages=2, rows=[esempio(host, i) for i in range(100)])
        info, _ = analizza(FONTI[0], "2026-12", OGGI, leggi)
        self.assertEqual((info["lette"], info["stato"]), (100, "parziale"))

    def test_riscontri_senza_fusione(self):
        esiti = [esamina(h, [esempio(h, 1)]) for h in FONTI[:2]]
        coda = collega([righe[0] for _, righe in esiti])
        self.assertEqual(coda[0]["confronti"], [coda[1]["chiave"]])
        with TemporaryDirectory() as nome:
            cartella = Path(nome)
            self.assertEqual(esporta(esiti, OGGI, cartella), 0)
            for info, _ in esiti:
                self.assertEqual(info["temi"], {"furti": 1, "incendi": 0, "stupefacenti": 0})
            self.assertFalse((cartella / "revisione.json").exists())
            indice = json.loads((cartella / "indice.json").read_text())
            self.assertEqual(len(indice), 2)
            self.assertEqual(set(indice[0]), {"testata", "chiave", "pubblicata", "gia_citata"})

    def test_sitemap_solo_per_scoperta(self):
        from lametino import BASE, trova
        lista = '<sitemapindex xmlns="urn:x"><sitemap><loc>' + BASE + '/sitemap_xml_1.xml</loc></sitemap></sitemapindex>'
        pagina = '<urlset xmlns="urn:x"><url><loc>' + BASE + '/cronaca/furto-lamezia.html</loc><lastmod>2025-01-03</lastmod></url></urlset>'
        dati = trova(lambda url: (lista if url.endswith("/sitemap.xml") else pagina).encode(), "2026-12-20")
        self.assertEqual(set(dati["proposte"][0]), {"chiave", "ultima_modifica", "gia_citata"})
        with self.assertRaises(ValueError):
            trova(lambda url: lista.replace(BASE, "https://example.org").encode(), "2026-12-20")
