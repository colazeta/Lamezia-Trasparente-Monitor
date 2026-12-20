import unittest
from datetime import date
from registro import candidati, indice, verifica

HOST = "www.lameziaterme.it"
LINK = f"https://{HOST}/esempio/"
OGGI = date(2026, 12, 20)


def esempio(titolo, url=LINK, anno=2026):
    return f"""<rss><channel><item><title>{titolo}</title><link>{url}</link>
    <pubDate>Sat, 19 Dec {anno} 20:10:00 +0100</pubDate></item></channel></rss>""".encode()


class Registro(unittest.TestCase):
    def test_catalogo(self):
        dati = verifica()
        self.assertEqual((dati["famiglie"], dati["tipologie"]), (16, 69))

    def test_spoglio_non_promuove(self):
        rows = candidati(esempio("Furto in casa a Lamezia"), HOST, OGGI, {LINK})
        self.assertEqual(len(rows), 1)
        self.assertTrue(rows[0]["gia_citata"])
        self.assertIn("T02", rows[0]["suggerimenti"])
        self.assertEqual(set(rows[0]), {"url", "pubblicata", "gia_citata", "suggerimenti"})

    def test_indice_minimizzato(self):
        riga, = candidati(esempio("Furto in casa a Lamezia"), HOST, OGGI, set())
        ridotto = indice(riga)
        self.assertEqual(set(ridotto), {"chiave", "testata", "pubblicata", "gia_citata"})
        self.assertNotIn(LINK, str(ridotto))
        self.assertEqual(ridotto["chiave"], indice({**riga, "gia_citata": True})["chiave"])

    def test_esclusioni(self):
        for xml in (esempio("Rapina altrove"), esempio("Rapina Lamezia", anno=2025),
                    esempio("Rapina Lamezia", anno=2027), esempio("Rapina Lamezia", "https://altra.test/x")):
            self.assertEqual(candidati(xml, HOST, OGGI, set()), [])
        with self.assertRaises(ValueError):
            candidati(b"<!DOCTYPE rss><rss/>", HOST, OGGI, set())
