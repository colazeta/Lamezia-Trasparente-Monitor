"""Small geometric tests plus optional checks on the frozen municipal run."""

import os
from pathlib import Path
from unittest import TestCase, skipUnless

import geopandas as gpd
import pandas as pd
from shapely import box

from buildings import compare


def footprints(*shapes):
    return gpd.GeoDataFrame(
        {"id": range(len(shapes))}, geometry=list(shapes), crs=32633
    )


class ComparisonTests(TestCase):
    def test_adjacent_touch(self):
        eu = footprints(box(0, 0, 10, 10), box(10, 0, 20, 10))
        ms = footprints(box(0, 0, 10, 10))
        pairs = compare(eu, ms)
        self.assertEqual(list(pairs.proposal), [True, False])
        self.assertEqual(list(pairs.iou), [1, 0])
        self.assertEqual(pairs.iloc[0].hausdorff_m, 0)

    def test_split_or_merge_for_review(self):
        single = footprints(box(0, 0, 10, 10))
        split = footprints(box(0, 0, 9, 10), box(9, 0, 10, 10))
        for a, b in [(single, split), (split, single)]:
            self.assertFalse(compare(a, b).proposal.any())

    def test_projection_guard(self):
        eu = footprints(box(0, 0, 10, 10))
        with self.assertRaises(ValueError):
            compare(eu, eu.to_crs(4326))

    @skipUnless(os.getenv("LAMEZIA_OUTPUT"), "requires frozen municipal files")
    def test_municipal_snapshot(self):
        root = Path(os.environ["LAMEZIA_OUTPUT"])
        eu = gpd.read_parquet(root / "buildings.parquet")
        ms = gpd.read_parquet(root / "microsoft.parquet")
        self.assertEqual(
            eu.source.value_counts().to_dict(),
            {"estimated": 15282, "msft": 4082, "osm": 42},
        )
        self.assertEqual(eu.height.notna().sum(), 19373)
        self.assertEqual(len(ms), 18097)
        for frame in [eu, ms]:
            self.assertTrue(frame.id.is_unique)
            self.assertTrue(frame.is_valid.all())
            self.assertFalse(frame.geometry.duplicated().any())
        pairs = pd.read_csv(root / "comparison.csv")
        self.assertEqual(len(pairs), 19669)
        proposed = pairs[pairs.proposal]
        self.assertEqual(len(proposed), 4430)
        self.assertTrue(proposed.eubucco.is_unique)
        self.assertTrue(proposed.microsoft.is_unique)
