"""Offline test for the daily MIMIT workflow. Does not write into the checkout."""
import json
import os
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import patch
from zoneinfo import ZoneInfo
from carburanti import build


class DailyTest(unittest.TestCase):
    def test_regional_medians_include_unescaped_nonlocal_station_rows(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.addCleanup(os.chdir, os.getcwd())
            os.chdir(tmp)
            day = datetime.now(ZoneInfo("Europe/Rome")).date()
            head = f"Estrazione del {day}\n"
            station_header = "idImpianto|Gestore|Bandiera|Tipo Impianto|Nome Impianto|Indirizzo|Comune|Provincia|Latitudine|Longitudine\n"
            valid = "".join(f"{i}|Gestore|Test|Tipo|Nome|Via|LAMEZIA TERME|CZ|39|16\n" for i in range(21))
            # The source contains an unescaped pipe in a nonlocal label/address.
            shifted = "100|Gestore|Test|Tipo|Nome|Via|Frazione|CATANZARO|CZ|39|16\n"
            shifted += "101|Gestore|Test|Tipo|Nome|Via|Frazione|COSENZA|CS|39|16\n"
            station_path = Path("anagrafica_impianti_attivi")
            station_path.write_text(head + station_header + valid + shifted)
            price_header = "idImpianto|descCarburante|prezzo|isSelf|dtComu\n"
            prices = "".join(f"{i}|{fuel}|{1.7+i/100:.3f}|1|{day:%d/%m/%Y} 07:30:00\n"
                             for i in range(21) for fuel in ("Benzina", "Gasolio"))
            prices += "".join(f"{i}|{fuel}|4.5|1|{day:%d/%m/%Y} 07:30:00\n"
                              for i in (100, 101) for fuel in ("Benzina", "Gasolio"))
            Path("prezzo_alle_8").write_text(head + price_header + prices)
            with patch("sys.argv", ["carburanti.py", tmp]):
                build()
                current = Path("artifacts/lamezia-trasparente/src/data/carburanti/oggi.json")
                payload = json.loads(current.read_text())
                group = payload["groups"]["Benzina self"]
                self.assertEqual(len(group["rows"]), 21)
                self.assertAlmostEqual(group["local"], 1.8)
                self.assertAlmostEqual(group["cz"], 1.805)
                self.assertAlmostEqual(group["cal"], 1.81)
                before = current.read_bytes()
                # Do not silently guess local station details if the split is ambiguous.
                station_path.write_text(head + station_header + valid + shifted.replace("CATANZARO", "LAMEZIA TERME"))
                with self.assertRaisesRegex(ValueError, "Anagrafica locale"):
                    build()
                self.assertEqual(current.read_bytes(), before)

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
                current = archive/"oggi.json"
                payload = json.loads(current.read_text())
                self.assertEqual(payload["date"], str(today))
                self.assertTrue(payload["materializedAt"].endswith("Z"))
                # A subsequent identical edition must not masquerade as a
                # newer saved evidence or churn the published snapshot.
                payload["materializedAt"] = datetime.combine(today, datetime.min.time(), tzinfo=ZoneInfo("Europe/Rome")).astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00","Z")
                current.write_text(json.dumps(payload,ensure_ascii=False,indent=2)+"\n")
                before = current.read_bytes()
                build()
                self.assertEqual(current.read_bytes(), before)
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
