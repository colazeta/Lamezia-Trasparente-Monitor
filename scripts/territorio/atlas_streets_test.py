"""Offline regression and release checks for the street viewport index."""
import unittest
from unittest.mock import patch

import atlas_streets as atlas


class AtlasStreetsTest(unittest.TestCase):
    def test_release(self):
        data = atlas.build()
        self.assertEqual(atlas.serialize(data), atlas.OUTPUT.read_text(encoding="utf-8"))
        self.assertEqual((data['total'], data['withAddresses'], data['excludedSuspects']), (1320, 1118, 345))
        self.assertEqual(len(data["streets"]), 439)
        self.assertIn("CORSO GIOVANNI NICOTERA", {s["name"] for s in data["streets"]})
        for row in data["streets"]:
            self.assertEqual(set(row), {"name", "bounds"})
            (south, west), (north, east) = row["bounds"]
            self.assertTrue(38.83 < south < north < 39.04 and 16.19 < west < east < 16.39)
            for coordinate in (south, west, north, east):
                self.assertEqual(round(coordinate, 3), coordinate)

    def test_deduplication_exclusion_and_rounding(self):
        points = [(38.9701 + i * .0001, 16.3111) for i in range(6)]
        self.assertIsNone(atlas.viewport(set(points), points[:4] * 2))
        far = {(38.981, 16.3111), (38.982, 16.3111)}
        combined = set(points) | far
        self.assertIsNone(atlas.viewport(combined, points[:5]))
        self.assertEqual(atlas.viewport(combined, combined), [[38.969, 16.310], [38.972, 16.313]])

    def test_extent_and_ambiguous_groups(self):
        chain = {(38.9 + i * .001, 16.25) for i in range(35)}
        self.assertIsNone(atlas.viewport(chain, chain))
        clusters = {(38.9 + i * .001, x) for i in range(8) for x in (16.25, 16.3)}
        self.assertIsNone(atlas.viewport(clusters, clusters))

    def test_unverified_edition_is_rejected(self):
        with patch.dict(atlas.HASHES, {atlas.FLAGS: "unknown"}):
            with self.assertRaisesRegex(ValueError, "Unverified source"):
                atlas.build()


if __name__ == "__main__":
    unittest.main()
