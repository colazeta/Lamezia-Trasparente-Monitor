"""Verifiche locali della serie comunale SNPA e dei blocchi di sicurezza."""

import json
import unittest

import suolo_snpa as soil


class SoilSeries(unittest.TestCase):
    def setUp(self):
        self.document = json.loads(soil.OUTPUT.read_text(encoding="utf-8"))
        self.row = {
            "Suolo consumato 2025 [ettari]": self.document["hectares"],
            "Suolo consumato 2025 [%]": self.document["percent"],
        }
        for period in self.document["periods"]:
            suffix = f" {period['from']}-{period['to']} [ettari]"
            self.row["Incremento netto" + suffix] = period["net"]
            self.row["Incremento lordo" + suffix] = period["gross"]
            self.row["Ripristino" + suffix] = period["restored"]

    def test_periods(self):
        self.assertEqual(self.document, soil.build(self.row))
        self.assertEqual(self.document["percent"], 14.858)
        self.assertEqual(self.document["hectares"], 2391.86)
        self.assertEqual(len(self.document["periods"]), 12)
        self.assertEqual(self.document["periods"][-1]["net"], 4.54)

    def test_invalid_or_missing_data(self):
        field = "Incremento netto 2024-2025 [ettari]"
        for wrong in ("", "NaN", "inf", "0"):
            with self.assertRaises(ValueError):
                soil.build({**self.row, field: wrong})
        del self.row[field]
        with self.assertRaises(KeyError):
            soil.build(self.row)

    def test_rejects_an_unreviewed_workbook(self):
        with self.assertRaises(ValueError):
            soil.municipality(b"incomplete")


if __name__ == "__main__":
    unittest.main()
