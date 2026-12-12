"""Synthetic topology tests, no network or private input."""
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from shapely import Polygon, box
from shapely.geometry import mapping
from istat_geometry_qa import COUNT, KEY, audit, generalise, geometries, main


def grid():
    # L-shaped grid with one jagged common edge between the first two cells.
    x = [16.3 + i / 1000 for i in range(21)]
    y = [38.9 + i / 1000 for i in range(17)]
    features = []
    seam = [(x[1] + (i % 2)*0.000003, y[0] + i / 10000) for i in range(1, 10)]
    for index in range(COUNT):
        j, i = divmod(index, 20)
        polygon = box(x[i], y[j], x[i+1], y[j+1])
        if index == 0:
            polygon = Polygon([(x[0], y[0]), (x[1], y[0]), *seam, (x[1], y[1]), (x[0], y[1])])
        if index == 1:
            polygon = Polygon([(x[1], y[0]), (x[2], y[0]), (x[2], y[1]),
                               (x[1], y[1]), *reversed(seam)])
        features.append({
            "type": "Feature", "geometry": mapping(polygon),
            "properties": {"istat_municipal_code": "079160", KEY: f"079160{index+1:07d}",
                           "indicators_istat_2023": {"p1": [0, None, 100][index % 3]}},
        })
    return json.loads(json.dumps({"type": "FeatureCollection", "features": features}))


class TestCoverage(unittest.TestCase):
    def test_valid_mosaic_shared_edge(self):
        src = geometries(grid())
        self.assertTrue(audit(src)["coverageValid"])
        candidate, method = generalise(src)
        self.assertGreater(method["toleranceMetres"], 0)
        self.assertTrue(audit(candidate)["coverageValid"])
        self.assertEqual(list(candidate), list(src))
        self.assertLess(len(next(iter(candidate.values())).exterior.coords),
                        len(next(iter(src.values())).exterior.coords))

    def test_invalid_input(self):
        for kind in ("missing", "duplicate", "fictitious", "open", "inverted", "empty", "wrong_crs"):
            with self.subTest(kind=kind), self.assertRaises(ValueError):
                data = grid()
                f = data["features"][0]
                coords = f["geometry"]["coordinates"][0]
                if kind == "missing":
                    data["features"].pop()
                if kind == "duplicate":
                    f["properties"][KEY] = "0791600000002"
                if kind == "fictitious":
                    f["properties"][KEY] = "0791608888881"
                if kind == "open":
                    coords.pop()
                if kind == "inverted":
                    coords[1].reverse()
                if kind == "empty":
                    f["geometry"]["coordinates"] = []
                if kind == "wrong_crs":
                    data["crs"] = {"properties": {"name": "EPSG:32633"}}
                geometries(data)

    def test_pinched_hole_with_exact_same_boundary(self):
        data = grid()
        p = Polygon([(16.3, 38.9), (16.3001, 38.9002), (16.3002, 38.9001),
                     (16.3, 38.9), (16.3009, 38.9), (16.3009, 38.9009), (16.3, 38.9009)])
        data["features"][0]["geometry"] = mapping(p)
        src = geometries(data)
        candidate, method = generalise(src)
        self.assertIn("0791600000001", method["sourceRingRepairsWithSameBoundary"])
        self.assertTrue(audit(candidate)["coverageValid"])
        self.assertEqual(len(candidate["0791600000001"].interiors), 1)

    def test_self_intersection_not_repaired(self):
        data = grid()
        data["features"][0]["geometry"] = mapping(Polygon([(16.3, 38.9), (16.301, 38.901),
                                                           (16.301, 38.9), (16.3, 38.901)]))
        src = geometries(data)
        self.assertEqual(list(audit(src)["invalid"]), ["0791600000001"])
        with self.assertRaises(ValueError):
            generalise(src)

    def test_overlap_between_valid_features(self):
        data = grid()
        data["features"][0]["geometry"] = mapping(box(16.3, 38.9, 16.3011, 38.9009))
        src = geometries(data)
        check = audit(src)
        self.assertFalse(check["coverageValid"])
        self.assertFalse(check["invalid"])
        self.assertEqual(check["validPairsOverlappingAbove1eMinus14Deg2"], 1)
        with self.assertRaises(ValueError):
            generalise(src)

    def test_unmatched_edges_without_area_overlap(self):
        data = grid()
        data["features"][3]["geometry"] = mapping(Polygon([(16.303, 38.9), (16.304, 38.9),
            (16.304, 38.901), (16.303, 38.901), (16.303, 38.9005)]))
        check = audit(geometries(data))
        self.assertFalse(check["coverageValid"])

    def test_output_is_new_and_values_preserved(self):
        with tempfile.TemporaryDirectory() as tmp:
            src, dst = Path(tmp, "input.geojson"), Path(tmp, "out.geojson")
            data = grid()
            src.write_text(json.dumps(data))
            with patch("sys.argv", ["check", str(src), "--generalise", str(dst)]):
                with patch("builtins.print"):
                    self.assertEqual(main(), 0)
                final = json.loads(dst.read_bytes())
                self.assertEqual([f["properties"] for f in data["features"]],
                                 [f["properties"] for f in final["features"]])
                with self.assertRaises(FileExistsError):
                    main()
                old = dst.read_bytes()
                src.write_text(json.dumps({"type": "FeatureCollection", "features": []}))
                with self.assertRaises(ValueError):
                    main()
                self.assertEqual(dst.read_bytes(), old)


if __name__ == "__main__":
    unittest.main()
