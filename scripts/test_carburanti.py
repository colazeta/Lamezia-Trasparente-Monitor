"""Offline test for the daily MIMIT workflow. Does not write into the checkout."""
import json
import os
import tempfile
import unittest
from datetime import datetime, timedelta
from pathlib import Path
from unittest.mock import patch
from zoneinfo import ZoneInfo
from carburanti import build


class DailyTest(unittest.TestCase):
    def test_rollover(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.addCleanup(os.chdir, os.getcwd())
            os.chdir(tmp)
            today = datetime.now(ZoneInfo("Europe/Rome")).date()
            archive = Path("artifacts/lamezia-trasparente/src/data/carburanti")
            stations = Path("anagrafica_impianti_attivi")
            prices = Path("prezzo_alle_8")

            def fixture(d):
                head = f"Estrazione del {d}\n"
                stations.write_text(head + "idImpianto|Comune|Provincia|Bandiera|Indirizzo|Latitudine|Longitudine\n" +
                    "".join(f"{i}|LAMEZIA TERME|CZ|Test|Via|39|16\n" for i in range(21)))
                prices.write_text(head + "idImpianto|descCarburante|prezzo|isSelf|dtComu\n" +
                    "".join(f"{i}|{fuel}|{1.7+i/100:.3f}|1|{d:%d/%m/%Y} 07:30:00\n"
                            for i in range(21) for fuel in ("Benzina", "Gasolio")))

            with patch("sys.argv", ["carburanti.py", tmp]):
                fixture(today-timedelta(days=1))
                build()
                fixture(today)
                build()
                build()
                hist = (archive/"storico.json").read_bytes()
                self.assertEqual(len(json.loads(hist)), 2)
                self.assertEqual(json.loads(hist)[str(today)]["Benzina self"], [1.7,1.8,1.9,21])
                latest = (archive/"oggi.json").read_bytes()
                fixture(today-timedelta(days=1))
                with self.assertRaises(ValueError):
                    build()
                prices.write_text(f"Estrazione del {today}\nidImpianto|descCarburante|prezzo|isSelf|dtComu\n")
                with self.assertRaises(ValueError):
                    build()
                self.assertEqual(latest, (archive/"oggi.json").read_bytes())
                self.assertEqual(hist, (archive/"storico.json").read_bytes())


if __name__ == "__main__":
    unittest.main()
