import json
import unittest

from corpo import confronta
from registro import indice


class Corpo(unittest.TestCase):
    def setUp(self):
        self.url = "https://example.org/titolo-privato/"
        self.data = "2026-11-13"
        self.r = indice(dict(url=self.url, pubblicata=self.data, gia_citata=False))

    def test_incidente_non_equivale_a_reato(self):
        for testo in ("Scontro tra auto sulla SP 113", "Demolizioni a Scordovillo"):
            out = confronta(self.r, self.url, self.data, "Aggiornamento", "", testo)
            self.assertIn("altri_fatti", out["nuove_piste"])
            self.assertFalse(out["nuovi_codici"])

    def test_solo_corpo_e_minimizzazione(self):
        out = confronta(self.r, self.url, self.data, "Proposta", "Lavori previsti",
                        "A Lamezia un capannone risulta occupato abusivamente.")
        self.assertIn("T08", out["nuovi_codici"])
        self.assertTrue(out["nuovo_luogo"])
        for parola in ("titolo-privato", "capannone", "Lavori previsti", "Proposta"):
            self.assertNotIn(parola, json.dumps(out))

    def test_piu_condotte_e_riprese(self):
        out = confronta(self.r, self.url, self.data, "Furto", "A Sambiase",
                        "Furto in casa e incendio. Vetri infranti.")
        self.assertNotIn("T01", out["nuovi_codici"])
        self.assertIn("I02", out["nuovi_codici"])
        self.assertIn("danni", out["nuove_piste"])
        self.assertFalse(out["nuovo_luogo"])

    def test_incongruenze(self):
        for url, giorno, corpo in [(self.url, self.data, "   "),
                                    (self.url + "2", self.data, "Testo"),
                                    (self.url, "2026-11-14", "Testo")]:
            with self.assertRaises(ValueError):
                confronta(self.r, url, giorno, "Titolo", "Estratto", corpo)
