import unittest
from datetime import date
from fuel_archive import parse, registry, snapshot


class FuelTest(unittest.TestCase):
    def test_dates(self):
        for header, sep in [
            (b"Estrazione del 2015-01-01\nid|campo\n", b"|"),
            (b"id;campo\n", b";"),
        ]:
            self.assertEqual(
                parse(header + b"value", "p-20150101.csv"),
                (date(2015, 1, 1), sep, b"value"),
            )

    def test_snapshot(self):
        reg = registry(
            b";",
            b"1;private;A;x;name;via;Lamezia Terme;CZ;38.9;16.3\n2;;B;;;;Catanzaro;CZ;;\n3;;C;;;;Cosenza;CS;;",
        )
        data = snapshot(
            date(2026, 1, 9),
            b";",
            b"""
1;Benzina;1.4;1;01/01/2026 10:00:00
1;Benzina;1.7;1;2026-01-02 10:00:00
1;Benzina;1.8;0;01/01/2026 10:00:00
1;Gasolio;1.6;0;31/12/2025 10:00:00
1;GPL;0.7;0;10/01/2026 10:00:00
2;Benzina;1.9;1;01/01/2026 10:00:00
3;Benzina;2;1;01/01/2026 10:00:00
""",
            reg,
        )
        self.assertEqual(set(data), {"Benzina self", "Benzina servito"})
        cz, cal, rows = data["Benzina self"]
        self.assertAlmostEqual(cz, 1.8)
        self.assertEqual(cal, 1.9)
        self.assertEqual(
            rows, [["1", "A", "via", 38.9, 16.3, 1.7, "2026-01-02T10:00:00"]]
        )


if __name__ == "__main__":
    unittest.main()
