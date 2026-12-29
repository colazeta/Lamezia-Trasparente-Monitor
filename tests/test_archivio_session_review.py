import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from scripts.archivio_sedute.session_review import coverage, pages, review, table


class ReviewTests(unittest.TestCase):
    def setUp(self):
        self.ref = dict(source="a", locator="p. 1")
        self.roll = dict(**self.ref, person="p1", choice="astenuto")
        self.first = dict(**self.ref, totals={"astenuto": 1}, roll=[self.roll])
        self.vote = dict(id="v1", items=["1", "2"], stage="testo", method="nominale",
                         accounts=[self.first])
        self.data = dict(sessionId="test", date="2026-01-01", authority="079160", organ="CC",
                         sources={"a": "A", "b": "B"}, people=["p1", "p2"],
                         agenda=[dict(**self.ref, id=x, title="<test>") for x in ("1", "2", "3")],
                         votes=[self.vote])

    def test_conflicting_accounts(self):
        self.vote["accounts"].append(dict(source="b", locator="r2", totals={"astenuto": 0},
                                          roll=[dict(self.roll, source="b", choice="assente")]))
        result = review(self.data, [])
        self.assertEqual(len(result["conflicts"]), 2)
        self.assertIsNone(result["matrix"]["p1"]["v1"])
        self.assertEqual(len(result["input"]["votes"][0]["accounts"]), 2)

    def test_joint_and_separate(self):
        self.data["votes"].append(dict(self.vote, id="v2", stage="immediata_eseguibilita",
                                        accounts=[dict(self.ref, totals={"favorevole": 2})]))
        report = review(self.data, [])
        self.assertEqual(len(report["agenda"]), 3)
        self.assertEqual(table(report), b"person,v1,v2\r\np1,astenuto,\r\np2,,\r\n")
        self.assertNotIn(b"<test>", pages(report))

    def test_no_inference(self):
        self.first.update(totals=dict(presenti=4, favorevole=1, contrario=0, astenuto=1,
                                      non_partecipante=0))
        result = review(self.data, [])
        self.assertTrue(result["checks"])
        self.assertIsNone(result["matrix"]["p2"]["v1"])

    def test_cli(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp) / "input.json"
            src.write_text(json.dumps(self.data))
            src.chmod(0o600)
            dest = Path(tmp) / "result"
            cmd = [sys.executable, "-m", "scripts.archivio_sedute.session_review", src, dest]
            subprocess.run(cmd, check=True)
            self.assertFalse(json.loads((dest / "review.json").read_bytes())["publish"])
            for name in ("review.json", "index.html", "matrix.csv"):
                self.assertEqual((dest / name).stat().st_mode & 0o777, 0o600)
            self.assertNotEqual(subprocess.run(cmd, capture_output=True).returncode, 0)

    def test_bad_evidence(self):
        for field, value in (("person", "=1"), ("locator", ""), ("choice", "ignoto")):
            self.first["roll"] = [dict(self.roll, **{field: value})]
            with self.assertRaises(ValueError):
                review(self.data, [])

    def test_no_secret_ballot_attribution(self):
        self.vote["method"] = "segreta"
        with self.assertRaises(ValueError):
            review(self.data, [])

    def test_provenance(self):
        for key, value in (("id", "=cmd"), ("items", ["4"]), ("accounts", [])):
            self.data["votes"] = [dict(self.vote, **{key: value})]
            with self.assertRaises(ValueError):
                review(self.data, [])

    def test_turn(self):
        turn = dict(**self.ref, items=["2"], start=10, end=50, text="Test", status="probabile",
                    method="voce", person="p1", role="consigliere")
        self.data.update(timingUnit="ms", durationMs=100, turns=[turn])
        with self.assertRaises(ValueError):
            review(self.data, [])
        turn["method"] = "presidenza"
        self.assertEqual(pages(review(self.data, [])).count(b"probabile"), 1)

    def test_union(self):
        cues = [dict(start=10000, end=30000), dict(start=12000, end=14000),
                dict(start=40000, end=45001)]
        r = coverage(cues, 55000, [dict(start=10000, end=31000)])
        self.assertEqual(r["coveredMs"], 25001)
        self.assertEqual(r["gapsMs"], [[0, 10000], [30000, 40000]])
        self.assertEqual(r["gapsWithAsrMs"], [[30000, 40000]])
        self.assertEqual(coverage([], 10000)["gapsMs"], [[0, 10000]])
        self.assertIsNone(coverage([], 10000)["gapsWithAsrMs"])

    def test_invalid_times(self):
        for a, b in ((False, 1), (-1, 0), (3, 3), (3, 6), (0.1, 1)):
            with self.assertRaises(ValueError):
                coverage([dict(start=a, end=b)], 5)


if __name__ == "__main__":
    unittest.main()
