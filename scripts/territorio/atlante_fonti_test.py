import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import atlante_fonti as atlas
import edifici_mim as mim


class AtlasTest(unittest.TestCase):
    def read(self, key):
        return json.loads((atlas.OUT / (key + ".json")).read_text())

    def test_published(self):
        for key in atlas.BUILD:
            document = self.read(key)
            self.assertEqual(document["code"], "079160")
            if key == "barriere" and document["data"] is None:
                self.assertEqual(document["sources"], [])
                self.assertIsNone(document["acquired"])
                continue
            self.assertTrue(document["sources"])
            for source in document["sources"]:
                self.assertIn(source["url"], atlas.URL.values())
                self.assertRegex(source["sha256"], "^[a-f0-9]{64}$")
            atlas.validate(key, document["data"])

    def test_truncated_input_keeps_the_last_version(self):
        with TemporaryDirectory() as folder, patch.object(atlas, "OUT", Path(folder)):
            path = Path(folder) / "rifiuti.json"
            path.write_text('{"data":[{"year":2025}]}')
            original = path.read_bytes()
            (Path(folder) / "cg").write_text("<html/>")
            (Path(folder) / "ru").write_text("<html/>")
            with self.assertRaises(ValueError):
                atlas.refresh("rifiuti", Path(folder))
            self.assertEqual(path.read_bytes(), original)

    def test_revisions(self):
        rows = self.read("rifiuti")["data"]
        with self.assertRaises(ValueError):
            atlas.validate("rifiuti", rows[1:], rows)
        with self.assertRaises(ValueError):
            atlas.validate("rifiuti", [{**rows[0], "cost": 0.1}] + rows[1:], rows)
        with self.assertRaises(ValueError):
            atlas.validate(
                "costa",
                [
                    {"year": 2006, "points": [[16.2, 38.9]]},
                    {"year": 2020, "points": []},
                ],
            )

    def test_school_keys(self):
        s = self.read("scuole")["data"]
        with self.assertRaises(ValueError):
            atlas.validate("scuole", {**s, "rows": s["rows"] + [s["rows"][0]]})
        with self.assertRaises(ValueError):
            atlas.validate("scuole", {**s, "asOf": "2000-09-01"}, s)

    def test_archive_has_no_site_geometry(self):
        for r in self.read("archeologia")["data"]:
            self.assertEqual(set(r), {"category", "count"})

    def test_building_not_school(self):
        buildings = (
            "AnnoScolastico;CodiceEdificio;CodiceComune;DescrizioneComune\n"
            + "".join(
                f"202425;{key};M208;Lamezia Terme\n"
                for key in ["01", "01", "02", "03", "04", "05"]
            )
        )
        access = (
            "AnnoScolastico;CodiceEdificio;"
            + mim.FIELD
            + "\n"
            + "".join(
                f"202425;{key};{value}\n"
                for key, value in [
                    ("01", "SI"),
                    ("01", "SI"),
                    ("02", "NO"),
                    ("03", "NON DEFINITO"),
                    ("04", "SI"),
                    ("04", "NO"),
                    ("07", "SI"),
                ]
            )
        )
        data = mim.join(buildings.encode(), access.encode())
        self.assertEqual(
            data,
            dict(
                year="202425",
                buildings=5,
                yes=1,
                no=1,
                unknown=1,
                missing=1,
                conflicting=1,
            ),
        )
        with self.assertRaises(ValueError):
            mim.join(buildings.encode(), access.replace("202425", "202324").encode())
        with self.assertRaises(ValueError):
            mim.validate(data)
