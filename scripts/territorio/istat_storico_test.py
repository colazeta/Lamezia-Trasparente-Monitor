"""Esegui con python3 scripts/territorio/istat_storico_test.py."""

import json
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import istat_storico as census


SOURCE = census.CSV.read_text(encoding="utf-8")
HTML = """
<h1>Lamezia Terme</h1><h3>INDICATORI AI CONFINI DEL 2011</h3>
<table><tr><th>Indicatore</th><th>1991</th><th>2001</th><th>2011</th></tr>
<tr><th>Popolazione residente</th><td>70114</td><td>70501</td><td>70336</td></tr></table>
<h3>CONFRONTI TERRITORIALI AL 2011</h3>
<table><tr><th>Indicatore</th><th>Lamezia Terme</th><th>Calabria</th><th>Italia</th></tr>
<tr><th>Popolazione residente</th><td>70336</td><td>1959050</td><td>59433744</td></tr></table>
"""


class HistoricalData(unittest.TestCase):
    def test_published_data(self):
        data = census.build(SOURCE)
        self.assertEqual(data, json.loads(census.OUTPUT.read_text(encoding="utf-8")))
        self.assertEqual((data["scope"], data["code"], data["boundaries"]), ("comune", "079160", 2011))
        self.assertEqual(len({i["url"] for i in data["indicators"]}), 10)
        values = {i["id"]: i["values"] for i in data["indicators"]}
        self.assertEqual(values["residenti"], [70114, 70501, 70336])
        self.assertEqual(values["vecchiaia"], [47.2, 81.7, 109.4])

    def test_consistency(self):
        self.assertEqual(census.number("0"), 0)
        self.assertEqual(census.number("8,4"), 8.4)
        for marker in ["", "-", "..", "...", "....", "nan", None]:
            with self.assertRaises(ValueError):
                census.number(marker)
        for broken in [
            SOURCE + SOURCE.splitlines()[1],
            SOURCE.rsplit("\n", 2)[0],
            SOURCE.replace("70336,70336", "70336,70335"),
            SOURCE.replace("8.4,6.2", "110,6.2"),
            SOURCE.replace("38.8,38.8", "49,49"),
            SOURCE.replace("70114", "70112"),
        ]:
            with self.assertRaises(ValueError):
                census.build(broken)

    def test_tables(self):
        item = census.build(SOURCE)["indicators"][0]
        census.read_table(HTML, [item])
        for before, after in [("Lamezia Terme", "Catanzaro"), ("1991", "2001"),
                              ("70114", "..."), ("70114", "70115"),
                              ("CONFINI DEL 2011", "CONFINI DEL 2021")]:
            with self.assertRaises(ValueError):
                census.read_table(HTML.replace(before, after), [item])

    def test_failed_download_preserves_the_previous_release(self):
        with TemporaryDirectory() as folder:
            path = Path(folder) / "old.json"
            census.publish({"previous": True}, path)
            previous = path.read_bytes()
            with patch.object(census, "OUTPUT", path), patch.object(sys, "argv", ["test", "--online"]), \
                 patch.object(census, "urlopen", side_effect=OSError("offline")), self.assertRaises(SystemExit):
                census.main()
            self.assertEqual(path.read_bytes(), previous)


if __name__ == "__main__":
    unittest.main()
