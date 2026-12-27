import unittest
from datetime import date
from generale import NOTI_TUTTI, periodo, valuta


class Generale(unittest.TestCase):
    def test_solo_corpo(self):
        r = dict(id=14, link="https://example.org/privato", date="2025-02-02",
                 title=dict(rendered="Aggiornamento"), excerpt=dict(rendered=""),
                 content=dict(rendered="A Lamezia uno scontro tra due auto"))
        v = valuta(r)
        self.assertEqual(v["solo_corpo"], ["CG01"])
        self.assertTrue(v["luogo"])
        self.assertNotIn("privato", str(v))
        self.assertNotIn("auto", str(v))
        for url in NOTI_TUTTI:
            self.assertIsNone(valuta(dict(r, link=url)))

    def test_rotazione(self):
        self.assertEqual(periodo(date(2025, 1, 1)), ["2025-01"])
        self.assertEqual(len({periodo(date(2026, 12, d))[1] for d in range(1, 24)}), 23)
