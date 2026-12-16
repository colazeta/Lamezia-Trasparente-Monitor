from pathlib import Path
import json
import os
import unittest

from build_context import HERE, build, rows

class ContextChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = build()

    def test_artifact(self):
        self.assertEqual(self.data, json.loads(Path(os.environ.get("CASA_CONTEXT", HERE / "context.json")).read_text(encoding="utf-8")))
        self.assertTrue(all(v.startswith("https://") for v in self.data["sources"].values()))

    def test_mef(self):
        self.assertEqual(self.data["income"]["Lamezia Terme"]["2024"], round(792993869/39713, 2))
        self.assertEqual(len(self.data["income"]), 14)
        self.assertEqual(set(self.data["income"]["Lamezia Terme"]), {r["year"] for r in rows("mef-files.csv")})
        self.assertEqual(sum(int(r["omitted"]) for r in rows("irpef.csv") if int(r["year"]) <= 2024), 1)

    def test_price_levels(self):
        self.assertEqual(self.data["foi"]["2026-S1"], round((100.4+100.9+101.5+102.5+102.8+102.8)/6, 6))
        self.assertAlmostEqual(self.data["foi"]["2010-S1"], (136 + 136.2 + 136.5 + 137 + 137.1 + 137.1)/6/1.373/1.071/1.214, places=5)
        self.assertEqual(self.data["ipab"]["2025"], 100)
        self.assertEqual(self.data["ipabSud"]["2025"], 100)
        self.assertEqual(self.data["ipabSem"]["2025-S1"], 98.85)
        self.assertEqual(self.data["ipabSudSem"]["2025-S1"], 99.3)
        self.assertEqual(self.data["taeg"]["2025-S2"], 3.81)

if __name__ == "__main__":
    unittest.main()
