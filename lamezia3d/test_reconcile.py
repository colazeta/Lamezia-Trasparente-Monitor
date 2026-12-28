"""Reconciliation regression cases. Optional LAMEZIA_RECONCILIATION points to the audited run."""

import json
import os
from pathlib import Path
from unittest import TestCase, skipUnless

import geopandas as gpd
import pandas as pd
from shapely import box

from reconcile import components, digest, reconcile, review_points


def footprints(ids, polygons):
    return gpd.GeoDataFrame(
        {
            "id": list(ids),
            "tile": "T",
            "line": range(len(ids)),
            "volume": True,
            "geometry_source": "osm",
            "height_source": "estimated",
            "geometry_source_id": list(ids),
        },
        crs=32633,
        geometry=list(polygons),
    )


class ComponentTests(TestCase):
    def test_components_and_determinism(self):
        edges = [
            ("a", "a"),
            ("b", "b"),
            ("b", "c"),
            ("c", "d"),
            ("d", "d"),
            ("e", "e"),
            ("e", "f"),
            ("f", "f"),
        ]
        eu = "abcdefg"
        ms = "abcdefg"
        members, groups = components(eu, ms, edges)
        self.assertEqual(
            groups.relation.value_counts().to_dict(),
            {k: 1 for k in ["1:0", "0:1", "1:1", "1:N", "N:1", "M:N"]},
        )
        self.assertEqual(len(members), 14)
        self.assertNotEqual(members["eu", "g"], members["ms", "g"])
        self.assertEqual(members["eu", "e"], members["ms", "f"])
        reversed_members, _ = components(eu[::-1], ms[::-1], edges[::-1])
        self.assertEqual(members, reversed_members)

    def test_shared_source_and_versions(self):
        p = box(0, 0, 10, 10)
        q = box(11, 0, 20, 10)
        eu = footprints("abc", [p, q, box(50, 0, 80, 10)])
        eu.loc[0, "geometry_source"] = "msft"
        eu.loc[1, "height_source"] = "msft"
        ms = footprints("de", [p, q])
        previous = footprints("abf", [p, p, q])
        results = reconcile(eu, ms, previous)
        self.assertEqual(
            results["eubucco"].decision.tolist(),
            ["high_shared_ms", "high_independence_unverified", "retain_eu_unpaired"],
        )
        self.assertEqual(results["pairs"].height_from_ms.tolist(), [False, True])
        self.assertEqual(
            results["eubucco"].previous_geometry.tolist(),
            ["unchanged", "changed", "new_id"],
        )
        self.assertEqual(results["previous_only"].id.tolist(), ["f"])

    def test_adjacent_only_and_contour_conflict(self):
        eu = footprints("ab", [box(0, 0, 100, 10), box(100, 0, 110, 10)])
        ms = footprints("c", [box(5, 0, 100, 10)])
        result = reconcile(eu, ms, eu)
        self.assertEqual(
            result["eubucco"].decision.tolist(),
            ["review_boundary", "retain_eu_unpaired"],
        )
        self.assertEqual(result["pairs"].significant.sum(), 1)

    def test_union_compares_split_geometry(self):
        eu = footprints("a", [box(0, 0, 20, 10)])
        ms = footprints("bc", [box(0, 0, 10, 10), box(10, 0, 20, 10)])
        points = review_points(eu, ms, reconcile(eu, ms, eu))
        self.assertEqual(points.union_iou.item(), 1)
        self.assertEqual(points.decision.item(), "review_split")
        self.assertEqual(points.axis_delta_deg.item(), 0)

    def test_duplicate_ids(self):
        eu = footprints("aa", [box(0, 0, 1, 1), box(2, 2, 3, 3)])
        with self.assertRaises(ValueError):
            reconcile(eu, eu, eu)

    @skipUnless(os.getenv("LAMEZIA_RECONCILIATION"), "requires municipal run")
    def test_snapshot(self):
        folder = Path(os.environ["LAMEZIA_RECONCILIATION"])
        summary = json.loads((folder / "summary.json").read_text())
        for name, expected in summary["files_sha256"].items():
            self.assertEqual(digest(folder / name), expected)
        groups = pd.read_csv(folder / "components.csv")
        self.assertEqual((groups.n_eu.sum(), groups.n_ms.sum()), (19406, 18097))
        self.assertEqual(
            groups.relation.value_counts().to_dict(),
            {"1:1": 14782, "1:N": 786, "N:1": 594, "M:N": 221, "1:0": 1950, "0:1": 466},
        )
        pairs = pd.read_csv(folder / "pairs.csv")
        significant = pairs[pairs.significant]
        self.assertEqual(len(significant), 18708)
        self.assertTrue((significant.eu_component == significant.ms_component).all())
        high = pairs[pairs.proposal & (pairs.hausdorff_m <= 3)]
        self.assertEqual(
            high.geometry_lineage.value_counts().to_dict(),
            {"shared_ms": 1819, "independence_unverified": 2240},
        )
        self.assertEqual(summary["validated"], 0)
        review = folder / "review"
        for name, expected in json.loads(
            (review / "checksums.json").read_text()
        ).items():
            self.assertEqual(digest(review / name), expected)
        sample = gpd.read_file(review / "sample.geojson")
        self.assertEqual(len(sample), 45)
        self.assertEqual(
            len(sample.drop_duplicates(["decision", "cell_e", "cell_n"])), 45
        )
        self.assertTrue(sample.component.isin(groups.component).all())
