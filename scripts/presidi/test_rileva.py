"""Esempi sintetici, senza richieste al portale comunale."""
import json
import unittest
from copy import deepcopy
from unittest.mock import Mock

if __package__:
    from . import rileva as r
else:
    import rileva as r


def griglia(url, n):
    pages = (n + 19) // 20
    rows = "<tr><td>dato da scartare</td></tr>" * min(n, 20)
    return f"""<html><link rel="canonical" href="{url}">
        <div class="alert alert-info"><span>Sono stati trovati <strong>{n}</strong>
        risultati in <strong>{pages}</strong> pagine.</span></div>
        <table class="master-detail-list-table table"><tr><th>Atto</th></tr>{rows}</table>
        <span>Pagina 1 di {pages} ({n} risultati)</span>
        <select id="selectPagination"><option selected value="20">20</option></select></html>"""


class RilevazioneTest(unittest.TestCase):
    def setUp(self):
        self.fonti = r.FONTI[:2]
        self.a, self.b = self.fonti
        self.indice = r.Pagina("<html>" + "".join(
            f'<a data-mainurl="{f["url"][len(r.ORIGIN):]}" data-resource="{f["titolo"]}"></a>'
            for f in self.fonti
        ) + "</html>")

    def test_contatori(self):
        url = self.a["url"]
        for n in [0, 1, 20, 25, 100]:
            html = griglia(url, n)
            self.assertEqual(r.Pagina(html).totale(url), n)
            self.assertEqual(r.Pagina(html.replace("<tr><th>Atto</th></tr>", "<th>Atto</th>")).totale(url), n)

    def test_errore_non_equivale_a_zero(self):
        url = self.a["url"]
        base = griglia(url, 0)
        for errore in [
            "<html></html>", base[:-7], base.replace("Pagina 1", "Pagina 2"),
            base.replace(url, self.b["url"]), base.replace("0 risultati", "7 risultati"),
            base.replace("</table>", "<tr><td>1</td></tr></table>"),
            base.replace("alert-info", "alert-error"), base.replace("value=\"20\"", "value=\"50\""),
            base.replace("<strong>0</strong> pagine", "<strong>1</strong> pagine"),
            base + base,
        ]:
            self.assertIsNone(r.Pagina(errore).totale(url))

    def test_schede_soggetti_non_paginate(self):
        url = r.ORIGIN + "/web/trasparenza/pas/-/pas/igrid/4676"
        base = f'<html><link rel="canonical" href="{url}"><div class="jcitygov-albo-soggetti">'
        vuoto = '<div class="alert-info">Nessun soggetto presente</div>'
        scheda = '<table class="table-albi-soggetto"><th class="table-albi-soggetto-header"></th></table>'
        for corpo, atteso in [
            (vuoto, 0), (scheda * 3, 3), ("", None), (scheda + vuoto, None),
            (scheda + '<div class="pagination">1</div>', None),
        ]:
            self.assertEqual(r.Pagina(base + corpo + "</div></html>").totale(url), atteso)

    def test_solo_indirizzi_verificati(self):
        url = self.a["url"]
        indice = r.Pagina('<html><a data-mainurl="https://altro.invalid/" data-resource="Altro"></a>'
                          f'<a data-mainurl="{url[len(r.ORIGIN):]}" data-resource="Rubrica diversa"></a></html>')
        leggi = Mock(return_value=indice)
        self.assertEqual(r.raccogli(self.fonti, leggi), dict.fromkeys(f["id"] for f in self.fonti))
        leggi.assert_called_once_with(r.MENU)

    def test_azzeramento_generale_e_rete(self):
        for leggi in [Mock(side_effect=TimeoutError),
                      lambda url: self.indice if url == r.MENU else r.Pagina(griglia(url, 0))]:
            self.assertEqual(r.raccogli(self.fonti, leggi), dict.fromkeys(f["id"] for f in self.fonti))

    def test_storico_minimo_e_delta(self):
        serie = {"fonti": self.fonti, "letture": []}
        a, b = self.a["id"], self.b["id"]

        def scarica(url):
            if url == r.MENU:
                return self.indice
            if url == self.b["url"]:
                raise TimeoutError
            return r.Pagina(griglia(url, 2))

        valori = r.raccogli(self.fonti, scarica)
        self.assertEqual(valori, {a: 2, b: None})
        self.assertEqual(r.aggiorna(serie, "2026-02-01", valori), {a: None, b: None})
        r.aggiorna(serie, "2026-02-01", {a: None, b: 0})
        r.aggiorna(serie, "2026-02-02", {a: None, b: 2})
        self.assertEqual(r.aggiorna(serie, "2026-02-03", {a: 4, b: 1}), {a: 2, b: -1})
        self.assertEqual(len(serie["letture"]), 6)
        self.assertNotIn("dato da scartare", json.dumps(serie))
        self.assertTrue(all(set(x) == {"data", "id", "totale"} for x in serie["letture"]))
        with self.assertRaises(ValueError):
            r.aggiorna(serie, "2026-01-30", valori)

    def test_perimetro_inatteso_e_storico_incoerente_bloccano_la_rete(self):
        serie = {"fonti": r.FONTI_INIZIALI, "letture": []}
        leggi = Mock()
        with self.assertRaises(ValueError):
            r.rileva(serie, "2026-02-01", leggi=leggi)
        for campo, valore in [("id", "1234"), ("url", "https://altro.invalid/"),
                              ("titolo", "Altro"), ("schede", ["DAT-01"])]:
            errata = deepcopy(serie)
            errata["fonti"][0][campo] = valore
            with self.assertRaises(ValueError):
                r.rileva(errata, "2026-02-01", estendi=True, leggi=leggi)
        for fonti in [r.FONTI_INIZIALI[:-1], r.FONTI_INIZIALI[::-1], r.FONTI[:-1]]:
            with self.assertRaises(ValueError):
                r.rileva(dict(serie, fonti=fonti), "2026-02-01", estendi=True, leggi=leggi)
        serie["letture"] = [{"data": "2026-02-01", "id": r.AGGIUNTE[0]["id"], "totale": 5}]
        with self.assertRaises(ValueError):
            r.rileva(serie, "2026-02-01", estendi=True, leggi=leggi)
        leggi.assert_not_called()

    def test_estensione_additiva_senza_riscritture_ne_retrodatazioni(self):
        indice = r.Pagina("<html>" + "".join(
            f'<a data-mainurl="{f["url"][len(r.ORIGIN):]}" data-resource="{f["titolo"]}"></a>'
            for f in r.FONTI
        ) + "</html>")
        controllo = next(f["url"] for f in r.FONTI_INIZIALI if f["id"] == "4729")
        iniziali = {f["id"] for f in r.FONTI_INIZIALI}
        serie = {"fonti": r.FONTI_INIZIALI, "letture": []}
        for giorno in ("2026-02-01", "2026-02-02"):
            r.aggiorna(serie, giorno, dict.fromkeys(iniziali, 3))
        prima = deepcopy(serie)

        def simula(url):
            if url == r.MENU:
                return indice
            if "/pas/-/pas/" in url:
                return r.Pagina(f'<html><link rel="canonical" href="{url}">'
                                '<div class="jcitygov-albo-soggetti">'
                                '<div class="alert-info">Nessun soggetto presente</div></div></html>')
            return r.Pagina(griglia(url, 99 if url == controllo else 0))

        for errore in [controllo, r.AGGIUNTE[0]["url"]]:
            with self.assertRaises(ValueError):
                r.rileva(serie, giorno, estendi=True,
                         leggi=lambda url: None if url == errore else simula(url))
            self.assertEqual(serie, prima)
        leggi = Mock(side_effect=simula)
        valori, delta = r.rileva(serie, giorno, estendi=True, leggi=leggi)
        self.assertCountEqual([c.args[0] for c in leggi.call_args_list],
                              [r.MENU, controllo] + [f["url"] for f in r.AGGIUNTE])
        self.assertEqual([x for x in serie["letture"] if x["id"] in iniziali], prima["letture"])
        self.assertEqual(serie["fonti"], r.FONTI)
        self.assertEqual(valori, {f["id"]: 0 for f in r.AGGIUNTE})
        self.assertEqual(delta, dict.fromkeys(valori))
        self.assertEqual([x for x in serie["letture"] if x["id"] not in iniziali],
                         [dict(data=giorno, id=i, totale=0) for i in sorted(valori)])
        leggi.reset_mock()
        self.assertEqual(r.rileva(serie, giorno, estendi=True, leggi=leggi), ({}, {}))
        leggi.assert_not_called()
        successivi = dict.fromkeys(iniziali | set(valori), 5)
        delta = r.aggiorna(serie, "2026-02-03", successivi)
        self.assertEqual(delta, {i: 2 if i in iniziali else 5 for i in successivi})

    def test_file_pubblico(self):
        serie = json.loads(r.FILE.read_text(encoding="utf-8"))
        self.assertEqual(set(serie), {"letture", "fonti"})
        self.assertEqual(serie["fonti"], r.FONTI)
        catalogo = json.loads(r.FILE.with_name("repertorio.json").read_text(encoding="utf-8"))
        schede = {scheda["id"] for scheda in catalogo}
        for fonte in r.FONTI:
            self.assertTrue(fonte["schede"] and set(fonte["schede"]) <= schede)
            self.assertTrue(fonte["url"].startswith(r.ORIGIN + "/web/trasparenza/"))
            self.assertTrue(fonte["url"].endswith("/igrid/" + fonte["id"]))
        self.assertTrue(serie["letture"])
        chiavi = [(x["data"], x["id"]) for x in serie["letture"]]
        self.assertEqual(chiavi, sorted(set(chiavi)))
        self.assertEqual(len(chiavi), len(set(d for d, _ in chiavi)) * len(r.FONTI))
        for x in serie["letture"]:
            self.assertEqual(set(x), {"id", "data", "totale"})
            self.assertIn(x["id"], {f["id"] for f in r.FONTI})
            self.assertEqual(r.date.fromisoformat(x["data"]).isoformat(), x["data"])
            self.assertTrue(x["totale"] is None or (type(x["totale"]) is int and x["totale"] >= 0))


if __name__ == "__main__":
    unittest.main()
