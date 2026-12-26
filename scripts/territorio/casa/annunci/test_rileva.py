import io
from contextlib import redirect_stdout
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

import rileva as r


class Offers(unittest.TestCase):
    def setUp(self):
        self.rows = r.read_rows(r.ARCHIVE)
        self.row = self.rows[0]

    def test_release(self):
        self.assertEqual(r.OUTPUT.read_text(), r.dump(r.build(self.rows)) + "\n")

    def test_history_repeats_and_duplicates(self):
        revised = dict(self.row, date="2026-11-15", price=165000)
        result = r.observations([self.row, revised, self.row])
        self.assertEqual(len(result), 2)
        self.assertEqual(result[0]["id"], result[1]["id"])
        for patch in ({"ref": "OTHER"}, {"price": 120000}, {"area": 99},
                      {"url": self.row["url"].replace("/12/", "/23/"), "ref": "other"}):
            with self.assertRaises(ValueError):
                r.observations([self.row, dict(self.row, **patch)])

    def test_scope_and_data_minimisation(self):
        for patch in ({"street": "Via Adda 123"}, {"phone": "123"}, {"price": 0},
                      {"market": "auction"}, {"city": "079023"}, {"area": True},
                      {"commercial": 12}, {"type": "ufficio"}, {"date": "2200-01-01"},
                      {"url": "https://crm.frimm.com.example.org/it/vendite/9"}):
            with self.assertRaises(ValueError):
                r.validate(dict(self.row, **patch))

    def test_street_is_not_a_house(self):
        micro = {"roads":{"VIA A":[["a", "D1", 3], ["b", "D2", 4]]},
                 "dots":{"VIA A":[[16.2,38.94,3],[16.2,38.95,4]]}}
        pois = {"bus":[("A",[38.94,16.2]),("B",[38.951,16.2])]}
        street = r.locate("Via A",micro,pois)
        self.assertEqual(street["zones"], ["D1", "D2"])
        self.assertEqual(street["nearby"]["bus"]["min"],0)
        self.assertAlmostEqual(street["nearby"]["bus"]["max"],111,delta=1)
        self.assertEqual(street["nearby"]["bus"]["name"],"")
        self.assertFalse(r.locate("Via B",micro,pois)["nearby"])

    def test_scout_never_automatically_publishes(self):
        url = self.row["url"]
        with TemporaryDirectory() as folder, redirect_stdout(io.StringIO()) as out:
            path = Path(folder)/"feed.xml"
            path.write_text(f'<urlset xmlns="urn:x"><loc>{url}</loc><loc>{url.split("?")[0]}</loc>'
                            '<loc>https://invalid.example/</loc><loc>https://puntocasalamezia.it/it/vendite/test</loc></urlset>')
            r.scout(path, self.rows)
            self.assertEqual([json.loads(r)["review"] for r in out.getvalue().splitlines()],
                             ["ricontrolla", "nuovo"])
