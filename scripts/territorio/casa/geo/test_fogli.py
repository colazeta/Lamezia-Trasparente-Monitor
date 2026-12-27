"""Eseguire con python -m unittest -v test_fogli dalla cartella geo."""
import json
import unittest
from pathlib import Path
import shapely as sh
from shapely.geometry import shape
from fogli import independent, label, portions, simplify


class TestFogli(unittest.TestCase):
    def test_suffissi(self):
        for ref, raw, expected in (("M208A001200", "12", "A-12"), ("M208C00090Z", "9_Z", "C-9_Z"),
                                   ("M208C0009AZ", "9AZ", "C-9AZ"), ("M208A0024D0", "24D", "A-24D")):
            props = dict(NATIONALCADASTRALZONINGREFERENCE=ref, LABEL=raw, ADMINISTRATIVEUNIT="M208",
                         INSPIREID_LOCALID="IT.AGE.MAP." + ref)
            self.assertEqual(label(props), expected)
            with self.assertRaises(ValueError):
                label(dict(props, LABEL="99"))

    def test_esclusione_sovrapposizioni(self):
        zones = independent({"x": sh.box(0, 0, 6, 10), "y": sh.box(5, 0, 9, 10)})
        self.assertEqual(portions(sh.box(0, 0, 10, 10), zones), [
            {"zone": "x", "area": 50.0}, {"zone": "y", "area": 30.0}])

    def test_semplificazione(self):
        g, err = simplify(sh.box(610000, 4300000, 610500, 4301000))
        self.assertTrue(shape(g).is_valid)
        self.assertLess(err, .005)


def check(path):
    data = json.loads(path.read_bytes())
    sheets, audit = data["sheets"], data["audit"]
    assert len({v["nationalId"] for v in sheets.values()}) == len(sheets) == audit["count"]
    for row in sheets.values():
        g = shape(row["geometry"])
        assert g.is_valid and not g.is_empty
        assert all(abs(n - round(n, 6)) < 1e-10 for point in sh.get_coordinates(g) for n in point)
        parts = row["parts"]
        assert parts and len({p["zone"] for p in parts}) == len(parts)
        assert all(0 < p["area"] <= 100 for p in parts)
        assert sum(p["area"] for p in parts) <= row["coveredPct"] + .005 * len(parts) + .001
    print(len(sheets), "geometrie valide, identificativi univoci e quote verificate")


if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1 and not sys.argv[1].startswith("-"):
        check(Path(sys.argv[1]))
    else:
        unittest.main()
