import os
import tempfile
from pathlib import Path
import unittest
from council_reader import compile_book, semantic_draft, private_export


class TestReading(unittest.TestCase):
    def setUp(self):
        self.data = dict(url="https://www.youtube.com/watch?v=abcdefghijk", timingUnit="ms",
                         segments=[dict(start=0, text="Prima"), dict(start=901000, text="Dopo")])

    def build(self, *rows):
        return compile_book(self.data, "2026-03-15", rows)

    def test_facebook(self):
        for path in ("www.facebook.com/watch/?v=12345678",
                     "en-gb.facebook.com/example/videos/test/12345678/",
                     "facebook.com/example/videos/12345678/"):
            self.data["url"] = "https://" + path
            b = self.build()
            self.assertEqual(b["video"], "facebook:12345678")
            self.assertFalse(b["publish"])
            b["inputHash"] = "f"*64
            self.assertEqual(semantic_draft(b)["@graph"][0]["dct:source"]["@id"],
                             "https://www.facebook.com/watch/?v=12345678")
        for path in ("facebook.com.evil/test/videos/12345678", "facebook.com/watch/?v=12345678&x=1"):
            self.data["url"] = "https://" + path
            with self.assertRaises(ValueError):
                self.build()

    @unittest.skipUnless(os.name == "posix", "POSIX permissions")
    def test_private_export(self):
        with tempfile.TemporaryDirectory() as root:
            for name in ("reading.json", "graph.jsonld"):
                dest = Path(root) / name
                private_export(dest, b"{}")
                self.assertEqual(dest.stat().st_mode & 0o077, 0)
                with self.assertRaises(FileExistsError):
                    private_export(dest, b"replacement")
                self.assertEqual(dest.read_bytes(), b"{}")

    def test_raw(self):
        b = self.build()
        self.assertFalse(b["publish"])
        self.assertEqual(len(b["chapters"]), 2)
        self.assertTrue(all(c["type"] is None for c in b["chapters"]))

    def test_attribution_boundaries(self):
        self.data["segments"] = [
            dict(start=0, label="A", text="Uno"),
            dict(start=500, label="B", text="Due"),
            dict(start=700, label="B", text="Tre", evidence="Incerto"),
        ]
        lines = self.build()["chapters"][0]["blocks"]
        self.assertEqual([x["text"] for x in lines], ["Uno", "Due", "Tre"])
        self.assertEqual(lines[-1]["evidence"], "Incerto")

    def test_long_agenda_point(self):
        self.data["agenda"] = {"1": dict(title="Bilancio")}
        self.data["segments"] = [dict(point=1, start=i*3000, text=str(i)) for i in range(2400)]
        first, rest = self.build()["chapters"]
        self.assertEqual(len(first["blocks"]), 2000)
        self.assertEqual(len(rest["blocks"]), 400)
        self.assertEqual(rest["blocks"][0]["text"], "2000")
        self.assertIsNone(rest["type"])
        self.assertIsNone(rest["decision"])

    def test_invalid_times(self):
        self.data["segments"].reverse()
        with self.assertRaises(ValueError):
            self.build()

    def test_qualified_link(self):
        for s in self.data["segments"]:
            s["point"] = 1
        self.data["agenda"] = {"1": dict(proposal=99, proposed="03/12/2025", title="Servizio mensa")}
        r = dict(authority="079160", organ="CC", date="15/03/2026", title="Regolamento servizio mensa",
                 number=5, proposal=99, proposed="03/12/2025", register="CC", record=2, sha256="a"*64)
        self.assertEqual(self.build(r)["chapters"][0]["decision"]["number"], 5)
        draft = dict(self.build(r), inputHash="b"*64)
        graph = semantic_draft(draft)["@graph"]
        self.assertNotIn("lt:hasSessionDecision", graph[0])
        self.assertEqual(graph[-1]["@type"], "rdf:Statement")
        self.assertEqual(graph[-1]["dct:description"], "candidate")
        self.data["agenda"]["1"]["onAgenda"] = False
        self.assertIsNone(self.build(r)["chapters"][0]["type"])
        self.data["agenda"]["1"]["onAgenda"] = True
        for rows in [(r, r), (dict(r, organ="GC"),), (dict(r, authority="000000"),),
                     (dict(r, proposed="03/12/2024"),), (dict(r, title="Altro"),)]:
            self.assertIsNone(self.build(*rows)["chapters"][0]["decision"])


if __name__ == "__main__":
    unittest.main()

