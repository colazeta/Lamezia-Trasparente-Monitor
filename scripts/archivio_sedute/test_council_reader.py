import unittest
from council_reader import compile_book


class TestReading(unittest.TestCase):
    def setUp(self):
        self.data = dict(url="https://www.youtube.com/watch?v=abcdefghijk", timingUnit="ms",
                         segments=[dict(start=0, text="Prima"), dict(start=901000, text="Dopo")])

    def build(self, *rows):
        return compile_book(self.data, "2026-03-15", rows)

    def test_raw(self):
        b = self.build()
        self.assertFalse(b["publish"])
        self.assertEqual(len(b["chapters"]), 2)
        self.assertTrue(all(c["type"] is None for c in b["chapters"]))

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
        for rows in [(r, r), (dict(r, organ="GC"),), (dict(r, authority="000000"),),
                     (dict(r, proposed="03/12/2024"),), (dict(r, title="Altro"),)]:
            self.assertIsNone(self.build(*rows)["chapters"][0]["decision"])


if __name__ == "__main__":
    unittest.main()
