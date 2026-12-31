import hashlib
import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from urllib.error import HTTPError, URLError

import atlante_fonti as atlas
import edifici_mim as mim
import fonti_atlante as downloads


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
            if key == "barriere":
                self.assertEqual(len(document["sources"]), 2)
                for name, source in zip(("edifici", "accesso"), document["sources"]):
                    self.assertEqual(source["originalUrl"], mim.URL[name])
                    self.assertIn(source["url"], (mim.URL[name], mim.COPIES[name]))
                self.assertEqual(document["data"], mim.EXPECTED)
            self.assertTrue(document["sources"])
            for source in document["sources"]:
                if key != "barriere":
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
                f"202425;07916000{key};079160;Lamezia Terme\n"
                for key in ["01", "01", "02", "03", "04", "05"]
            )
        )
        access = (
            "AnnoScolastico;CodiceEdificio;"
            + mim.FIELD
            + "\n"
            + "".join(
                f"202425;07916000{key};{value}\n"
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

        with self.assertRaises(ValueError):
            mim.join(buildings.replace(";079160;", ";M208;").encode(), access.encode())

    def test_primary_or_verified_copy(self):
        raw = b"abc\n"
        digest = hashlib.sha256(raw).hexdigest()
        with patch.object(downloads, "read", return_value=raw) as read:
            self.assertEqual(downloads.verified("SNPA", "a", "b", digest), (raw, "a"))
            read.assert_called_once_with("a")
        for error in [
            HTTPError("a", 403, "forbidden", {}, None),
            URLError("offline"),
            ConnectionResetError(),
        ]:
            with patch.object(downloads, "read", side_effect=[error, b"abc\r\n"]):
                self.assertEqual(
                    downloads.verified("MIM", "a", "b", digest, csv=True),
                    (b"abc\r\n", "b"),
                )

    def test_corruption_and_revisions_never_disappear_behind_a_copy(self):
        digest = hashlib.sha256(b"ok").hexdigest()
        with patch.object(
            downloads, "read", side_effect=[b"new edition", b"ok"]
        ) as read:
            with self.assertRaises(ValueError):
                downloads.verified("SNPA", "a", "b", digest)
            read.assert_called_once_with("a")
        with patch.object(
            downloads, "read", side_effect=[URLError("offline"), b"wrong"]
        ):
            with self.assertRaises(ValueError):
                downloads.verified("MIM", "a", "b", digest, csv=True)

    def test_receipt_distinguishes_integrity_from_edition_discovery(self):
        raw = b"abc\n"
        digest = hashlib.sha256(raw).hexdigest()
        with TemporaryDirectory() as folder:
            receipt = Path(folder) / "observations.jsonl"
            with patch.dict("os.environ", ATLAS_SOURCE_VERIFICATION_RECEIPT=str(receipt)):
                with patch.object(downloads, "read", return_value=raw) as read:
                    self.assertEqual(downloads.verified("SNPA", "a", "b", digest), (raw, "a"))
                    read.assert_called_once_with("a")
                with patch.object(downloads, "read", side_effect=[URLError("offline"), b"abc\r\n"]) as read:
                    self.assertEqual(downloads.verified("MIM edifici", "a", "b", digest, csv=True), (b"abc\r\n", "b"))
                    self.assertEqual(read.call_count, 2)
                with patch.object(downloads, "read", return_value=b"not yet reviewed") as read:
                    with self.assertRaises(ValueError):
                        downloads.verified("MIM accesso", "a", "b", digest)
                    read.assert_called_once_with("a")
                with patch.object(downloads, "read", side_effect=[URLError("offline"), URLError("unavailable")]) as read:
                    with self.assertRaises(URLError):
                        downloads.verified("SNPA", "a", "b", digest)
                    self.assertEqual(read.call_count, 2)
            events = [json.loads(line) for line in receipt.read_text().splitlines()]
            self.assertEqual(len(events), 4)
            self.assertEqual([e["route"] for e in events], ["primary", "copy", "primary", "copy"])
            self.assertEqual([e["integrity"] for e in events], ["verified_retained_edition", "verified_retained_edition", "unreviewed_content", "unverified"])
            self.assertTrue(all(e["edition_discovery"] == "not_checked" for e in events))
            self.assertTrue(all(e["expected_sha256"] == digest for e in events))
            self.assertEqual([e["observed_sha256"] for e in events], [digest, digest, hashlib.sha256(b"not yet reviewed").hexdigest(), None])
            for event in events:
                self.assertEqual(set(event), {"schema", "checked_at", "source", "route", "integrity", "edition_discovery", "expected_sha256", "observed_sha256"})
                self.assertEqual(event["schema"], 1)
                self.assertRegex(event["checked_at"], r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$")

    def test_receipt_is_opt_in(self):
        with TemporaryDirectory() as folder:
            receipt = Path(folder) / "observations.jsonl"
            with patch.dict("os.environ", {}, clear=True), patch.object(downloads, "read", return_value=b"ok"):
                self.assertEqual(downloads.verified("SNPA", "a", "b", hashlib.sha256(b"ok").hexdigest()), (b"ok", "a"))
            self.assertFalse(receipt.exists())

    def test_failed_second_file_keeps_previous_aggregate(self):
        with TemporaryDirectory() as folder, patch.object(atlas, "OUT", Path(folder)):
            path = Path(folder) / "barriere.json"
            old = json.dumps(dict(data=mim.EXPECTED))
            path.write_text(old)
            with patch.object(
                mim, "fetch", side_effect=[(b"first", "url"), URLError("offline")]
            ):
                with self.assertRaises(URLError):
                    atlas.refresh("barriere")
            self.assertEqual(path.read_text(), old)

    def test_unchanged_aggregate_keeps_date_and_real_provenance(self):
        with TemporaryDirectory() as folder, patch.object(atlas, "OUT", Path(folder)):
            path = Path(folder) / "barriere.json"
            original = json.dumps(
                dict(data=mim.EXPECTED, acquired="2026-12-26", method=mim.provenance())
            )
            path.write_text(original)
            with patch.dict(atlas.BUILD, barriere=lambda get: mim.EXPECTED):
                atlas.refresh("barriere")
            self.assertEqual(path.read_text(), original)
