"""Simulated workstation, public notice keys, ephemeral secrets and synthetic bytes only."""
import json
import os
import sqlite3
import tempfile
import unittest
from datetime import timedelta
from pathlib import Path
from unittest.mock import patch

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from scripts.archivio_sedute import activation as gate, editorial as ed, intake, kit, vault
from test_archivio_flow import decision, make_pdf


class Activation(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.base = self.root / "vault"
        self.base.mkdir(mode=0o700)
        self.phrase = os.urandom(24)
        self.key = Ed25519PrivateKey.generate()
        self.config = ("production", self.key.public_key().public_bytes_raw(), "TEST-VAULT")
        self.mock = self.enterContext(patch.object(gate.workstation, "check", return_value={"test": True}))
        self.rows = [dict(meta, id=k, agenda="assente", minutes="assente", recording="assente")
                     for k, meta in kit.TARGETS.items()]
        self.case = dict(id=kit.PILOT_ID, reference="TEST-MIN", state="draft", due=None,
                         targets=[[r["id"], "minutes"] for r in self.rows])
        self.reception = {k: "TEST-" + k for k in gate.RECEIVE}
        self.web = {k: "TEST-" + k for k in gate.WEB}

    def fresh(self):
        return vault.archive(self.base, self.phrase, "test", self.config)

    def start(self, s):
        intake.sync(s, self.rows)
        intake.track(s, self.case)

    def allow(self, s):
        gate.grant(s, self.key, "receive", kit.PILOT_ID, "TEST-A", self.reception, 45)

    def received(self, s):
        intake.track(s, dict(self.case, state="sent", due="2027-01-31"))
        intake.track(s, dict(self.case, state="partial"))

    def sample(self, nr=0, content=b"SINTETICO [omissis]", fmt="txt", **changes):
        name = f"test{nr}.{fmt}"
        vault.save(self.root / name, content)
        return dict(dict(file=name, sha256=vault.sha(content), session=self.rows[nr]["id"],
                         kind="minutes", origin="official", visibility="public", provenance="TEST-DELIVERY",
                         basis="TEST-A", request=kit.PILOT_ID, received=vault.now().isoformat(),
                         days=14, parent=None), **changes)

    def proposal(self, doc):
        return dict(document=doc, kind="minutes", metadata=dict(
            source="Test", topic="Test", person=None, context="Test", page=1, start=None,
            end=None, related=[], offset=0, length=9), manual=[])

    def test_environment_blocks_create_decrypt_and_reuse_of_test_key(self):
        self.mock.return_value = {"network": False}
        with self.assertRaises(ValueError), self.fresh():
            self.fail()
        self.assertFalse(any(self.base.iterdir()))
        self.mock.return_value = {"test": True}
        with self.fresh() as s:
            self.start(s)
        vault.keygen(self.root, self.phrase)
        with self.assertRaises(ValueError):
            vault.unlock(self.root / "editor.ltkey", self.phrase, production=True)
        self.mock.return_value = {}
        with patch.object(vault, "unseal") as decrypt:
            with self.assertRaises(ValueError), vault.archive(self.base, self.phrase, "test"):
                self.fail()
            decrypt.assert_not_called()

    def test_first_start_creates_only_selected_drafts(self):
        from scripts.archivio_sedute import __main__ as cli
        from argparse import Namespace
        secret = os.urandom(20)
        editor = self.root / "signer"
        editor.mkdir(mode=0o700)
        vault.keygen(editor, secret, production=True)
        inventory = self.root / "sessions.ltin"
        vault.save(inventory, json.dumps(self.rows).encode())
        args = Namespace(directory=self.base, input=inventory, actor="test", key=editor / "editor.ltkey")
        with (patch("builtins.input", side_effect=["si", "no", "SOLO-BOZZE"]),
              patch("builtins.print"),
              patch.object(cli, "password", side_effect=[secret,self.phrase,self.phrase])):
            cli.start_pilot(args)
        with vault.archive(self.base, self.phrase, "test") as s:
            cases = intake.requests(s)
            self.assertEqual(len(cases), 2)
            self.assertTrue(all(c["state"] == "draft" for c in cases))
            self.assertEqual(sum(len(c["targets"]) for c in cases), 1)
            self.assertEqual(gate.status(s)["autorizzazioni"], [])
            self.assertEqual(s.db.execute("SELECT COUNT(*) FROM documents").fetchone()[0], 0)

    def test_signed_receipt_does_not_replace_delivery(self):
        with self.fresh() as s:
            self.start(s)
            self.assertFalse(gate.status(s)["autorizzazioni"])
            with self.assertRaises(ValueError):
                gate.grant(s, self.key, "receive", kit.PILOT_ID, "TEST-A", {}, 5)
            with self.assertRaises(ValueError):
                gate.grant(s, Ed25519PrivateKey.generate(), "receive", kit.PILOT_ID,
                           "TEST-A", self.reception, 5)
            self.allow(s)
            with patch.object(s, "store_file") as write:
                with self.assertRaises(ValueError):
                    intake.ingest(s, self.root, [self.sample()])
                self.received(s)
                for update in (dict(visibility="unknown"), dict(kind="transcript"), dict(days=31),
                               dict(request=None), dict(basis="TEST-WRONG"), dict(origin="technical"),
                               dict(received=(vault.now()-timedelta(days=1)).isoformat())):
                    with self.assertRaises(ValueError):
                        intake.ingest(s, self.root, [self.sample(**update)])
                write.assert_not_called()
            s.db.execute("UPDATE authorisations SET evidence='{}'")
            with self.assertRaises(InvalidSignature):
                intake.ingest(s, self.root, [self.sample()])
            self.assertEqual(gate.status(s)["autorizzazioni"][0]["state"], "bloccata")

    def test_changed_request_or_notice_cannot_expand_scope(self):
        with self.fresh() as s:
            self.start(s)
            self.allow(s)
            with self.assertRaises(ValueError):
                intake.track(s, dict(self.case, state="sent", due="2027-01-01",
                                     targets=self.case["targets"][:1]))
            self.received(s)
            intake.sync(s, [dict(self.rows[0], hash="a"*64), self.rows[1]])
            with self.assertRaises(ValueError):
                intake.ingest(s, self.root, [self.sample()])

    def test_minimised_batch_rolls_back_on_hidden_metadata_or_risky_second_page(self):
        for content, fmt in ((make_pdf(), "pdf"), (b"SINTETICO\femail@example.invalid", "txt"),
                             (b"SINTETICO\fParte riservata", "txt")):
            with self.subTest(fmt=fmt), self.assertRaises(ValueError), self.fresh() as s:
                self.start(s)
                self.allow(s)
                self.received(s)
                intake.ingest(s, self.root, [self.sample(), self.sample(1, content, fmt)])
            self.assertFalse(any(self.base.iterdir()))

    def test_approval_is_insufficient_and_revocation_permits_empty_release(self):
        with self.fresh() as s:
            self.start(s)
            self.allow(s)
            self.received(s)
            doc, = intake.ingest(s, self.root, [self.sample()])
            with self.assertRaises(ValueError):
                ed.prepare(s, dict(self.proposal(doc), kind="speech"))
            proposal = ed.prepare(s, self.proposal(doc))
            uid = proposal["item"]["id"]
            with self.assertRaises(ValueError):
                gate.grant(s, self.key, "web", uid, "TEST-B", self.web, 1)
            ed.approve(s, self.key, decision(proposal))
            self.assertEqual(gate.status(s)["copie_senza_via_libera_web"], [uid])
            with self.assertRaises(ValueError):
                ed.release(s, self.key)
            cutoff = gate.grant(s, self.key, "web", uid, "TEST-B", self.web, 1)
            result = ed.release(s, self.key)
            payload = json.loads(json.loads(result)["payload"])
            self.assertEqual(payload["expires"], cutoff)
            self.assertEqual(len(payload["items"]), 1)
            self.assertNotIn(b"TEST-", result)
            with patch.object(gate, "now", return_value=vault.now()+timedelta(hours=25)):
                with self.assertRaises(ValueError):
                    ed.release(s, self.key)
            self.assertEqual(gate.revoke(s, "TEST-B", "TEST-STOP"), 1)
            self.assertEqual(json.loads(json.loads(ed.release(s, self.key))["payload"])["items"], [])
            gate.revoke(s, "TEST-A", "TEST-STOP")
            with self.assertRaises(ValueError):
                s.read_file(s.one("SELECT * FROM documents WHERE id=?", doc))
            self.assertEqual(ed.purge(s, doc), 1)
        self.assertFalse(list(self.base.glob("*.ltblob")))

    def test_commission_notice_without_proof_of_meeting_does_not_go_public(self):
        with self.fresh() as s:
            self.start(s)
            self.allow(s)
            self.received(s)
            doc, = intake.ingest(s, self.root, [self.sample(1)])
            reviewed = decision(ed.prepare(s, self.proposal(doc)))
            ed.approve(s, self.key, reviewed)
            with self.assertRaises(ValueError):
                gate.grant(s, self.key, "web", reviewed["item"], "TEST-LIMIT", self.web, 1)
            self.assertEqual(gate.revoke(s, "TEST-A", "TEST-STOP"), 1)

    def test_migration_from_v1_is_locked_and_idempotent(self):
        db = sqlite3.connect(":memory:")
        db.executescript(Path(vault.__file__).with_name("schema.sql").read_text())
        db.execute("INSERT INTO config VALUES(?,?,?)", self.config)
        db.commit()
        salt = os.urandom(16)
        body = vault.seal(vault.derive(self.phrase, salt), db.serialize(), vault.MAGIC)
        db.close()
        state = self.base / "state.ltvault"
        vault.save(state, vault.MAGIC+salt+body)
        for _ in range(2):
            with vault.archive(self.base, self.phrase, "test") as s:
                self.assertEqual(s.db.execute("PRAGMA user_version").fetchone()[0], 2)
                self.assertFalse(gate.status(s)["autorizzazioni"])
                self.assertEqual(s.db.execute("SELECT COUNT(*) FROM events WHERE action='upgrade-schema'").fetchone()[0], 1)
            self.assertTrue(state.read_bytes().startswith(vault.PRODUCTION_MAGIC))
