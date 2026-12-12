"""Offline regression checks for the public street and census-section index."""
import json
import os
import unittest
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEFAULT = HERE / "micro.json"
if not DEFAULT.exists():
    DEFAULT = Path("artifacts/lamezia-trasparente/src/data/casa/micro.json")
PATH = Path(os.environ.get("MICRO_DATA", DEFAULT))


class MicroIndexChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(PATH.read_text(encoding="utf-8"))
        cls.sections = cls.data["sections"]
        cls.roads = cls.data["roads"]
        cls.audit = cls.data["audit"]

    def test_geography(self):
        self.assertEqual(self.data["period"], "20261")
        self.assertEqual(len(self.sections), 317)
        self.assertEqual(len({p["zone"] for v in self.sections.values() for p in v["parts"]}), 29)
        for sid in self.sections:
            self.assertRegex(sid, r"^079160[0-9]{7}$")
            self.assertNotIn(sid[6:12], {"888888", "999999"})

    def test_shapes(self):
        self.assertLessEqual(PATH.stat().st_size, 1_000_000)
        self.assertEqual(self.audit["geometry"]["crs"], "EPSG:4326")
        self.assertLessEqual(self.audit["geometry"]["toleranceMetres"], 2)
        self.assertLessEqual(self.audit["geometry"]["maxRelativeSymmetricDifference"], 0.005)
        for row in self.sections.values():
            g = row["geometry"]
            self.assertEqual(set(g), {"type", "coordinates"})
            self.assertIn(g["type"], ("Polygon", "MultiPolygon"))
            polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
            self.assertTrue(polys)
            for poly in polys:
                self.assertTrue(poly)
                for ring in poly:
                    self.assertGreaterEqual(len(ring), 4)
                    self.assertEqual(ring[0], ring[-1])
                    for lon, lat in ring:
                        self.assertTrue(16.1 < lon < 16.5 and 38.8 < lat < 39.1)

    def test_sections_and_census(self):
        totals = dict(homes=36890, homes21=36269, unoccupied=9940, unoccupied21=9481,
                      pop=67240, pop21=67409)
        for field, value in totals.items():
            present = [v[field] for v in self.sections.values() if v[field] is not None]
            self.assertEqual(len(present), 249 if field.endswith("21") else 246)
            self.assertTrue(all(type(x) is int and x >= 0 for x in present))
            self.assertEqual(sum(present), value)
        self.assertEqual(sum(r["pop21"] is not None and r["pop"] is not None
                             for r in self.sections.values()), 242)
        for row in self.sections.values():
            self.assertEqual(set(row), set(totals) | {"parts", "geometry"})
            for suffix in ("", "21"):
                if row["homes" + suffix] is not None:
                    self.assertLessEqual(row["unoccupied" + suffix], row["homes" + suffix])

    def test_area_coverage_and_no_unit_prices(self):
        self.assertEqual(self.audit["thresholdPct"], 1.0)
        for row in self.sections.values():
            self.assertGreater(len(row["parts"]), 0)
            self.assertEqual(len({p["zone"] for p in row["parts"]}), len(row["parts"]))
            for p in row["parts"]:
                self.assertEqual(set(p), {"zone", "area", "n"})
                self.assertRegex(p["zone"], r"^[BCDER][0-9]+$")
                self.assertTrue(0 < p["area"] <= 100)
                self.assertTrue(type(p["n"]) is int and p["n"] >= 0)
                self.assertTrue(p["n"] > 0 or p["area"] >= self.audit["thresholdPct"])

    def test_aggregate_streets_only(self):
        by_road = Counter()
        for road, records in self.roads.items():
            self.assertIsInstance(road, str)
            self.assertTrue(road.strip())
            self.assertTrue(records)
            pairs = set()
            for sid, code, count in records:
                self.assertTrue(type(count) is int and count > 0)
                self.assertNotIn((sid, code), pairs)
                pairs.add((sid, code))
                by_road[sid, code] += count
        by_zone = Counter({(sid, x["zone"]): x["n"] for sid, row in self.sections.items()
                           for x in row["parts"] if x["n"]})
        self.assertEqual(by_road, by_zone)
        self.assertEqual(sum(by_road.values()), self.audit["civicsJoined"])

    def test_coverage(self):
        a = self.audit
        self.assertEqual(a["civics"], a["excludedSuspects"] + a["excludedSpatial"] + a["civicsJoined"])
        self.assertEqual(len(self.roads), a["roads"])
        self.assertLessEqual(a["roads"], a["roadsInSource"])
        self.assertEqual(sum(len({t[1] for t in items}) > 1 for items in self.roads.values()),
                         a["roadsMultipleZones"])
        self.assertEqual(sum(len({t[0] for t in items}) > 1 for items in self.roads.values()),
                         a["roadsMultipleSections"])
        self.assertEqual(sum(any(x["n"] for x in s["parts"]) for s in self.sections.values()),
                         a["sectionsWithCivics"])
        if a["civicsDate"] == "2026-12-01":
            self.assertEqual((a["roads"], a["civicsJoined"], a["sectionsWithCivics"]),
                             (1115, 22585, 212))

    def test_road_across_two_zones_in_one_section(self):
        records = self.roads["CORSO GIOVANNI NICOTERA"]
        self.assertEqual({code for _, code, _ in records}, {"B5", "B6"})
        if self.audit["civicsDate"] == "2026-12-01":
            self.assertEqual({code: count for sid, code, count in records if sid == "0791600000016"},
                             {"B5": 28, "B6": 14})

    def test_road_grid(self):
        dots = self.data["dots"]
        self.assertTrue(dots)
        self.assertLessEqual(set(dots), set(self.roads))
        for road, cells in dots.items():
            n = sum(p[2] for p in self.roads[road])
            self.assertTrue(cells)
            self.assertLessEqual(sum(p[2] for p in cells), n)
            self.assertEqual(len({(p[0], p[1]) for p in cells}), len(cells))
            for lon, lat, count in cells:
                self.assertTrue(type(count) is int and count >= 3)
                self.assertTrue(16.1 < lon < 16.5 and 38.8 < lat < 39.1)
        if self.audit["civicsDate"] == "2026-12-01":
            self.assertEqual(len(dots), 815)
            self.assertEqual(sum(map(len, dots.values())), 2580)
            self.assertEqual(sum(t[2] for cells in dots.values() for t in cells), 17624)

    def test_grid_centres(self):
        try:
            from pyproj import Transformer
        except ImportError:
            self.skipTest("Installa le dipendenze GIS per verificare la maglia UTM")
        project = Transformer.from_crs(4326, 32633, always_xy=True)
        for cells in self.data["dots"].values():
            for lon, lat, _ in cells:
                x, y = project.transform(lon, lat)
                # Allow at most 8 cm for transformation and rounding to six decimal places.
                self.assertLess(abs(x % 50 - 25), 0.08)
                self.assertLess(abs(y % 50 - 25), 0.08)

    def test_provenance(self):
        self.assertIn("Agenzia delle Entrate", self.data["sources"]["credit"])
        for name in ("anncsu", "territory", "geometry", "flags", "census2021", "census2023"):
            self.assertRegex(self.data["sources"][name + "Sha256"], r"^[0-9a-f]{64}$")


if __name__ == "__main__":
    unittest.main()
