"""Offline checks for the generated backdrop. The source archive is optional."""
import json
import tempfile
import unittest
from pathlib import Path

import shapely as sh
from shapely.geometry import shape

import atlas_context as atlas


class AtlasContextTest(unittest.TestCase):
    def setUp(self):
        self.data = json.loads(atlas.TARGET.read_bytes())

    def test_release(self):
        atlas.validate(self.data)
        self.assertLessEqual(atlas.TARGET.stat().st_size, 100_000)
        self.assertEqual(self.data["archiveSha256"], atlas.DIGEST)
        self.assertEqual(self.data["licence"], "CC BY 4.0")
        self.assertTrue({"Gizzeria", "Curinga", "Platania", "Maida"} <=
                        {label["name"] for label in self.data["labels"]})

    def test_context_is_outside_the_istat_sections(self):
        path = (Path(__file__).resolve().parents[2] /
                "data/processed/territorio/istat_sezioni_censimento_lamezia.geojson")
        sections = json.loads(path.read_bytes())["features"]
        town = sh.coverage_union_all([shape(f["geometry"]) for f in sections])
        for label in self.data["labels"]:
            self.assertFalse(town.covers(sh.Point(label["lon"], label["lat"])))
        # Allow display rounding at the coast and at shared junctions.
        self.assertLess(town.difference(shape(self.data["land"])).area / town.area, 1e-5)
        self.assertLess(town.intersection(shape(self.data["borders"])).length, 1e-5)

    def test_invalid_anchor(self):
        self.data["labels"][0].update(lat=38.90, lon=16.15)
        with self.assertRaisesRegex(ValueError, "labels"):
            atlas.validate(self.data)

    def test_unverified_source(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "R18_21.zip"
            path.write_bytes(b"partial download")
            with self.assertRaisesRegex(ValueError, "Unverified"):
                atlas.build(path)


if __name__ == "__main__":
    unittest.main()
