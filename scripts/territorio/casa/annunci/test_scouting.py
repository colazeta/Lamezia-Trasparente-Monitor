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

    def test_compare_without_republishing_or_merging(self):
        def proposal(number, **update):
            return dict(dict(url=f"https://www.casa.it/immobili/{number}/", market="sale",
                             street="VIA ADDA", area=97, price=134567), **update)
        proposals = [proposal(1), proposal(2, price=136800), proposal(3, market="rent"),
                     proposal(4, street="VIA PO"), proposal(5, street="")]
        log = [self.row, {**self.row, "url": proposals[0]["url"]}]
        obs = [{**proposal(99, area=120), "commercial": 97, "source": "agency", "street": "Via Adda"}]
        data = list(s.compare(proposals, log, obs, ["VIA ADDA", "VIA PO"]))
        self.assertEqual(data[0]["previous"], "indexed")
        self.assertIn(obs[0]["url"], data[0]["review"])
        self.assertEqual(data[1]["review"]["lotto:1"], "via e valori simili")
        self.assertEqual(data[1]["sameStreet"], [self.row["url"]])
        self.assertEqual(data[2]["review"], {})
        self.assertEqual(data[3]["review"], {})
        self.assertEqual(data[4]["review"]["lotto:1"], "importo e taglio")
        self.assertNotIn("134567", s.dump(data))
        for batch in ([proposal(1), proposal(1)], [proposal(2, area=0)], [proposal(3, name="X")]):
            with self.assertRaises(ValueError):
                list(s.compare(batch, log, obs, ["VIA ADDA"]))
