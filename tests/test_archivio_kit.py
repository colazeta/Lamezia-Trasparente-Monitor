"""The only source rows used here are public notice references. All files are synthetic."""
import io
import json
import os
import tempfile
import unittest
from contextlib import redirect_stdout
from datetime import datetime, timezone
from pathlib import Path
from unittest.mock import patch

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from scripts.archivio_sedute import activation, intake, kit, workstation
from scripts.archivio_sedute.vault import archive, save, sha


class PilotKit(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.directory = Path(tmp.name) / "kit"
        self.directory.mkdir(mode=0o700)
        self.inventory = self.directory.parent / "sessions.ltin"
        self.rows = [dict(meta, id=key, agenda="assente", minutes="assente", recording="assente")
                     for key, meta in kit.TARGETS.items()]
        self.write_rows(self.rows)
        self.vault = self.directory.parent / "vault"
        self.vault.mkdir(mode=0o700)
        self.phrase = os.urandom(16).hex()
        moment = datetime(2026, 12, 13, tzinfo=timezone.utc)
        self.stamp = moment.isoformat()
        for module in (activation, intake, kit):
            self.enterContext(patch.object(module, "now", return_value=moment))
        self.test_only = b"SINTETICO LT_PRIVATE_CANARY_92751"

    def write_rows(self, rows):
        save(self.inventory, json.dumps(rows).encode())

    def test_only_drafts_no_originals_and_no_overwrite(self):
        with patch.object(kit, "_digest") as digest:
            kit.prepare(self.directory, self.inventory)
            digest.assert_not_called()
        files = {f.name: json.loads(f.read_bytes()) for f in self.directory.iterdir()}
        self.assertEqual(set(files), {"contratto.ltin", "pilota.ltin", "modello.ltin"})
        self.assertTrue(all(f.stat().st_mode & 0o777 == 0o600 for f in self.directory.iterdir()))
        self.assertEqual(files["contratto.ltin"]["targets"], [])
        self.assertEqual(files["contratto.ltin"]["id"], "CIG-BC8D785F73")
        self.assertEqual(files["pilota.ltin"]["targets"], [
            ["albo-2026-2673-consiglio-comunale", "minutes"],
            ["albo-2026-2840-commissione-iv-2026-09-03", "minutes"]])
        for path in ("contratto.ltin", "pilota.ltin"):
            self.assertEqual(files[path]["state"], "draft")
            self.assertIsNone(files[path]["due"])
        for row in files["modello.ltin"]:
            self.assertEqual(row["request"], files["pilota.ltin"]["id"])
            self.assertEqual({k for k, v in row.items() if v is not None}, {"session", "kind", "request"})
        with self.assertRaises(ValueError):
            kit.prepare(self.directory, self.inventory)

    def test_changed_ambiguous_or_incomplete_inventory_stops_before_writing(self):
        first, second = self.rows
        for rows in ([first], [first, second, first], [first, dict(second, date="2026-09-04")],
                     [first, dict(second, hash="a"*64)], [dict(first, minutes="verificato"), second],
                     [dict(first, url="https://example.invalid/"), second],
                     [first, dict(second, status="svolta")]):
            self.write_rows(rows)
            with self.assertRaises(ValueError):
                kit.prepare(self.directory, self.inventory)
            self.assertFalse(any(self.directory.iterdir()))

    def test_private_paths_only(self):
        self.inventory.chmod(0o644)
        with self.assertRaises(ValueError):
            kit.prepare(self.directory, self.inventory)
        self.inventory.chmod(0o600)
        (self.directory.parent / ".git").mkdir()
        with self.assertRaises(ValueError):
            kit.prepare(self.directory, self.inventory)
        self.assertFalse(any(self.directory.iterdir()))

    def authorise(self):
        # Ephemeral test key and local simulation only. No external service or real document.
        key = Ed25519PrivateKey.generate()
        config = ("production", key.public_key().public_bytes_raw(), "TEST-ONLY")
        with (patch.object(workstation, "check", return_value={"network": True}),
              archive(self.vault, self.phrase.encode(), "test", config) as store):
            intake.sync(store, self.rows)
            change = kit._templates(self.inventory)["pilota.ltin"]
            intake.track(store, change)
            activation.grant(store, key, "receive", kit.PILOT_ID, "TEST-BASE",
                             {k: "TEST-" + k for k in activation.RECEIVE}, 30)
            intake.track(store, dict(change, state="sent", due="2027-01-12"))
            intake.track(store, dict(change, state="partial"))

    def wizard(self, answers, confidential, offline=True, tty=True):
        output = io.StringIO()
        with (patch.object(kit, "sys") as system, patch("builtins.input", side_effect=answers),
              patch.object(kit.getpass, "getpass", side_effect=confidential + [self.phrase]),
              patch.object(workstation, "check", return_value={"network": offline}),
              redirect_stdout(output)):
            system.stdin.isatty.return_value = tty
            kit.prepare(self.directory, self.inventory, complete=True, vault=self.vault, actor='test')
        self.assertNotIn("TEST", output.getvalue())
        self.assertNotIn("CANARY", output.getvalue())
        self.assertNotIn(sha(self.test_only), output.getvalue())

    def test_no_read_until_offline_authorised_and_confirmed(self):
        answers = ["AUTORIZZATE", "txt", "CONFERMO", self.stamp, "30", "salta", "VERIFICA"]
        confidential = ["TEST-BASE", "TEST-FONTE", "LOCALE"]
        with patch.object(kit, "_digest") as digest:
            for values, offline, tty in ((answers, False, True), (answers, True, False), (["no"], True, True),
                                         (answers[:-1]+["no"], True, True),
                                         (answers[:4]+["31"], True, True), (["AUTORIZZATE", "mp4"], True, True)):
                with self.assertRaises(ValueError):
                    self.wizard(values, confidential, offline, tty)
            digest.assert_not_called()
        self.assertFalse((self.directory / "lotto.ltin").exists())

    def test_blocked_workstation_reads_neither_catalog_nor_inventory(self):
        with patch.object(kit, "_templates") as read, patch.object(kit, "archive") as open_archive:
            with self.assertRaises(ValueError):
                self.wizard([], [], offline=False)
            read.assert_not_called()
            open_archive.assert_not_called()

    def test_wrong_clearance_blocks_before_hash(self):
        self.authorise()
        save(self.directory / "02.txt", self.test_only)
        with patch.object(kit, "_digest") as digest, self.assertRaises(ValueError):
            self.wizard(["AUTORIZZATE", "salta", "txt", "CONFERMO", self.stamp, "30", "VERIFICA"],
                        ["TEST-WRONG", "TEST-FONTE", "LOCALE"])
        digest.assert_not_called()
        self.assertFalse((self.directory / "lotto.ltin").exists())

    def test_partial_delivery_private_hash_and_no_content_copy(self):
        self.authorise()
        save(self.directory / "02.txt", self.test_only)
        answers = ["AUTORIZZATE", "salta", "txt", "CONFERMO", self.stamp, "30", "VERIFICA"]
        self.wizard(answers, ["TEST-BASE", "TEST-FONTE", "LOCALE"])
        manifest = self.directory / "lotto.ltin"
        self.assertEqual(manifest.stat().st_mode & 0o777, 0o600)
        self.assertNotIn(self.test_only, manifest.read_bytes())
        row, = json.loads(manifest.read_bytes())
        self.assertEqual(row["session"], self.rows[1]["id"])
        self.assertEqual(row["sha256"], sha(self.test_only))
        self.assertEqual((row["origin"], row["kind"], row["visibility"]), ("official", "minutes", "public"))
        with self.assertRaises(ValueError):
            self.wizard(answers, ["TEST-BASE", "TEST-FONTE", "LOCALE"])

        with (patch.object(workstation, "check", return_value={"network": True}),
              archive(self.vault, self.phrase.encode(), "test") as store):
            self.assertEqual(store.one("select object from events where action='hash-local'")["object"],
                             self.rows[1]["id"])
            doc, = intake.ingest(store, self.directory, [row])
            store.read_file(store.one("select * from documents where id=?", doc))

    def test_bad_digest_shared_or_oversize_file_blocks_whole_batch(self):
        self.authorise()
        save(self.directory / "01.txt", b"SINTETICO")
        path = self.directory / "02.txt"
        save(path, self.test_only)
        answers = ["AUTORIZZATE"] + ["txt", "CONFERMO", self.stamp, "1"]*2 + ["VERIFICA"]
        confidential = ["TEST-BASE", "TEST-FONTE", "LOCALE", "TEST-FONTE-2", sha(self.test_only).upper()]
        with self.assertRaises(ValueError):
            self.wizard(answers, confidential[:-1] + ["f"*64])
        with self.assertRaises(ValueError):
            os.link(path, self.directory / "linked")
            self.wizard(answers, confidential)
        (self.directory / "linked").unlink()
        with path.open("ab") as stream:
            stream.truncate(32*kit.BLOCK + 1)
        with self.assertRaises(ValueError):
            self.wizard(answers, confidential[:-1] + ["LOCALE"])
        self.assertFalse((self.directory / "lotto.ltin").exists())
        save(path, self.test_only)
        self.wizard(answers, confidential)
        rows = json.loads((self.directory / "lotto.ltin").read_bytes())
        self.assertEqual([r["sha256"] for r in rows], [sha(b"SINTETICO"), sha(self.test_only)])
