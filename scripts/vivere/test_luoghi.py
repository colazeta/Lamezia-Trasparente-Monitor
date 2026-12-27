import json
from unittest import TestCase

from luoghi import DATA, area_of, check_place, clusters, lookup, metres, registry, review, split_address

TIP = {"name": "TIP Teatro", "area": "Nicastro", "address": "Via Aspromonte",
       "point": [38.975996, 16.317986], "precision": "strada",
       "geoSource": "https://www.openstreetmap.org/way/262132888"}


class LuoghiTests(TestCase):
    @classmethod
    def setUpClass(cls):
        cls.book = registry()
        cls.places = json.loads(DATA.read_text())["places"]

    def test_indirizzi(self):
        self.assertEqual(split_address("Piazza Stocco 8/10"), ("PIAZZA STOCCO", "8"))
        self.assertEqual(split_address("Piazza Salvo d’Acquisto 16"), ("PIAZZA SALVO D ACQUISTO", "16"))
        found = lookup("Via Pirandello 9", self.book)
        self.assertEqual(found[0]["street"], "VIA LUIGI PIRANDELLO")
        self.assertEqual(found[0]["area"], "Sambiase")
        self.assertIsNotNone(found[0]["exact"])
        self.assertEqual(lookup("Via che non esiste 3", self.book), [])

    def test_omonimie(self):
        # Tre vie Mascagni: una sola è a Savutano.
        areas = [f["area"] for f in lookup("Via Pietro Mascagni", self.book)]
        self.assertEqual(sorted(areas), ["Sambiase", "Sant’Eufemia", "Savutano"])
        rows = [((38.97, 16.31), "1"), ((38.9701, 16.31), "2"), ((38.92, 16.25), "3")]
        self.assertEqual([len(c) for c in clusters(rows)], [2, 1])

    def test_posizione_nel_quartiere(self):
        check_place("tip", TIP)
        # L'indirizzario colloca via Aspromonte a quasi tre chilometri dal teatro.
        wrong = dict(TIP, point=[38.952602, 16.306249])
        self.assertGreater(metres(TIP["point"], wrong["point"]), 2500)
        for bad in (wrong, dict(TIP, precision="circa"), dict(TIP, area="Lamezia Terme"),
                    {k: v for k, v in TIP.items() if k != "point"}):
            with self.assertRaises(ValueError):
                check_place("tip", bad)
        self.assertEqual(review({"tip": TIP}, self.book)[0]["place"], "tip")

    def test_sedi_pubblicate(self):
        for key, v in self.places.items():
            check_place(key, v)
            if "point" in v:
                self.assertEqual(area_of(v["point"]) is not None, True, key)
