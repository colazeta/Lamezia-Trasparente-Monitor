"""Verifiche offline del pannello di accessi costanti e delle geografie storiche."""
from collections import Counter
import json
import os
from pathlib import Path
import unittest

DATA = Path(os.environ.get("PANEL_DIR", "artifacts/lamezia-trasparente/src/data/casa"))


def read(name):
    return json.loads((DATA / (name + ".json")).read_text(encoding="utf-8"))


class PanelTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data, cls.micro, cls.sheets = map(read, ("panel", "micro", "fogli"))
        cls.periods = cls.data["periods"]
        cls.profiles = cls.data["profiles"]
        cls.audit = cls.data["audit"]

    def test_calendar_and_provenance(self):
        geo = read("geo")
        self.assertEqual(self.periods, sorted(geo["index"]))
        self.assertNotIn("20141", self.periods)
        self.assertEqual(self.periods[-1], self.micro["period"])
        self.assertEqual(self.periods[-1], self.sheets["audit"]["period"])
        self.assertEqual(self.periods[-1], read("market")["periods"][-1])
        self.assertEqual(set(self.audit["geometrySha256"]), set(self.periods))
        self.assertEqual(self.audit["geometrySha256"][self.periods[-1]],
                         self.micro["sources"]["geometrySha256"])
        self.assertEqual(self.audit["sheetsSha256"], self.sheets["sources"]["sheetsSha256"])
        for attr in ("anncsuSha256", "territorySha256", "flagsSha256"):
            self.assertEqual(self.audit[attr], self.micro["sources"][attr])
        self.assertEqual(self.audit["civicsDate"], self.micro["audit"]["civicsDate"])
        for i, t in enumerate(self.periods):
            codes = {s[i] for s in self.profiles} - {None}
            self.assertLessEqual(codes, set(geo["shapes"][geo["index"][t]]), t)
        self.assertTrue(all(s[-1] for s in self.profiles))
        self.assertEqual(len(self.profiles), len({tuple(s) for s in self.profiles}))

    def test_aggregate_only(self):
        self.assertEqual(set(self.data), {"periods", "profiles", "vie", "sezioni", "fogli", "audit"})
        for key, names in [("vie", self.micro["roads"]), ("sezioni", self.micro["sections"]),
                           ("fogli", self.sheets["sheets"])]:
            self.assertEqual(set(self.data[key]), set(names))
            for entries in self.data[key].values():
                self.assertEqual(len(entries), len({i for i, _ in entries}))
                for i, n in entries:
                    self.assertTrue(type(i) is int and 0 <= i < len(self.profiles))
                    self.assertTrue(type(n) is int and n > 0)
        self.assertTrue(all(len(row) == len(self.periods) for row in self.profiles))

    def test_totals_and_missing_data(self):
        def total(key):
            counts = Counter()
            for parts in self.data[key].values():
                for i, n in parts:
                    counts[i] += n
            return counts

        roads, sections, sheets = map(total, ("vie", "sezioni", "fogli"))
        self.assertEqual(roads, sections)
        self.assertFalse(sheets - roads)
        self.assertEqual(set(roads), set(range(len(self.profiles))))
        base = self.micro["audit"]["civicsJoined"]
        self.assertEqual(base, 22585)
        self.assertEqual(sum(roads.values()), base)
        self.assertEqual(base, self.audit["civicsJoined"])
        self.assertEqual(sum(sheets.values()), self.audit["sheets"]["unique"])
        self.assertEqual(sum(self.audit["sheets"].values()), base)
        self.assertEqual(self.audit["sheets"]["multiple"], 105)
        for t, period in enumerate(self.periods):
            matches = self.audit["matches"][period]
            n = sum(count for i, count in roads.items() if self.profiles[i][t] is not None)
            self.assertEqual(n, matches["unique"], period)
            self.assertEqual(sum(matches.values()), base, period)

    def test_every_current_assignment(self):
        def current(key, name):
            counts = Counter()
            for i, n in self.data[key][name]:
                counts[self.profiles[i][-1]] += n
            return counts

        for name, rows in self.micro["roads"].items():
            counts = Counter()
            for _, code, n in rows:
                counts[code] += n
            self.assertEqual(current("vie", name), counts)
        for sid, row in self.micro["sections"].items():
            self.assertEqual(current("sezioni", sid), {p["zone"]: p["n"] for p in row["parts"] if p["n"]})

    def test_2024_revision_and_critical_geometries(self):
        start = self.periods.index("20211")
        counts = Counter()
        for i, n in self.data["vie"]["CORSO GIOVANNI NICOTERA"]:
            s = self.profiles[i]
            counts[s[start], s[-1]] += n
        self.assertEqual(counts, {("B1", "B6"): 96, ("B2", "B6"): 74, ("D5", "B5"): 40, ("B1", "B5"): 28})
        for period in ("20142", "20151", "20152", "20161", "20182"):
            z = "E6" if period != "20182" else "R1"
            self.assertNotIn(z, {s[self.periods.index(period)] for s in self.profiles})
        self.assertEqual(self.audit["matches"]["20182"]["critical"], 23)


if __name__ == "__main__":
    unittest.main()
