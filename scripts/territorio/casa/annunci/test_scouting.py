from datetime import date
import unittest

import scouting as s


class Bibliography(unittest.TestCase):
    def setUp(self):
        self.row = dict(date="2026-10-01", url="https://www.casa.it/immobili/1234/",
                        market="sale", status="indexed", street="VIA ADDA")

    def test_release(self):
        data = s.build(s.read_rows(s.LOG))
        self.assertEqual(s.PUBLIC.read_text(), s.dump(data) + "\n")
        for r in data["links"]:
            info = data["streets"][r["street"]]
            self.assertEqual(len(info["nearby"]), 7 if info["cells"] else 0)

    def test_strict_metadata(self):
        for patch in ({"street": "Via Adda 7"}, {"market": "office"}, {"date": "2099-01-01"},
                      {"url": self.row["url"]+"?token=abc"}, {"price": 100}, {"url": "http://example.org"},
                      {"status": "sold"}):
            with self.assertRaises(ValueError):
                s.latest([{**self.row, **patch}], ["VIA ADDA"])

    def test_history(self):
        for patch in ({}, {"market": "rent", "date": "2026-10-15"},
                      {"date": "2026-10-15", "street": "VIA PO"}):
            with self.assertRaises(ValueError):
                s.latest([self.row, {**self.row, **patch}], ["VIA ADDA", "VIA PO"])
        for state in ("withdrawn", "duplicate", "uncertain", "promoted", "indexed"):
            nxt = {**self.row, "status": state, "date": "2026-10-15"}
            self.assertEqual(s.latest([self.row, nxt], ["VIA ADDA"]), [nxt])
            self.assertEqual(len(s.build([self.row, nxt])["links"]), int(state == "indexed"))

    def test_queue(self):
        first = list(s.plan([self.row], date(2026, 10, 28)))
        self.assertEqual(len(first), 12)
        self.assertIn("review", next(s.plan([self.row], date(2026, 10, 29))))
