"""Private-to-public acceptance tests. All bytes, keys and cases are synthetic."""
import base64
import json
import os
import subprocess
import tempfile
import unittest
from datetime import timedelta
from pathlib import Path
from unittest.mock import patch

from cryptography.exceptions import InvalidSignature, InvalidTag
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from scripts.archivio_sedute import activation, editorial as ed, intake
from scripts.archivio_sedute.vault import archive, b64, keygen, now, private, sha, unlock

HIDDEN = "LT_PRIVATE_CANARY_92751"
TEXT = "SINTETICO A " + HIDDEN + " B alfa@example.invalid prova."
SESSION = dict(id="synthetic-01", date="2020-01-01", organ="council", notice="test",
               url="https://example.invalid/", hash="f"*64, status="non_verificata",
               agenda="assente", minutes="assente", recording="assente")


def decision(candidate):
    return dict(item=candidate["item"]["id"], digest=candidate["digest"], days=4,
                reason="TEST-001", checks={k: True for k in ed.CHECKS})


def make_pdf():
    # Minimal valid single-page PDF. A non-rendered author and separate visible text.
    stream = b"BT /F1 14 Tf 50 700 Td (SINTETICO PDF) Tj ET"
    blocks = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
        b"<< /Length %d >>\nstream\n%s\nendstream" % (len(stream), stream),
        b"<< /Author (%s) >>" % HIDDEN.encode(),
    ]
    doc = b"%PDF-1.4\n"
    xref = b"xref\n0 7\n0000000000 65535 f \n"
    for i, block in enumerate(blocks):
        xref += b"%010d 00000 n \n" % len(doc)
        doc += b"%d 0 obj\n%s\nendobj\n" % (i+1, block)
    return doc + xref + b"trailer << /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n%d\n%%%%EOF\n" % len(doc)


class Flow(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.inbox = Path(tmp.name)
        self.base = self.inbox / "store"
        self.base.mkdir(mode=0o700)
        self.secret = os.urandom(32)
        self.key = Ed25519PrivateKey.generate()
        self.pub = self.key.public_key().public_bytes_raw()
        with archive(self.base, self.secret, "operator", ("synthetic", self.pub, "SYNTHETIC")) as s:
            intake.sync(s, [SESSION])

    def open(self):
        return archive(self.base, self.secret, "operator")

    def record(self, name="test.txt", content=TEXT.encode(), **changes):
        path = self.inbox / name
        path.write_bytes(content)
        path.chmod(0o600)
        return dict(dict(file=name, sha256=sha(content), session=SESSION["id"], kind="transcript",
                         origin="technical", visibility="public", provenance="TEST/1", basis="TEST/2",
                         request=None, received=now().isoformat(), days=8, parent=None), **changes)

    def draft(self, doc):
        return dict(document=doc, kind="speech", metadata=dict(
            source="Sintetico T1", topic="Collaudo", person=None, context="Prova sintetica",
            page=None, start=None, end=None, related=[], offset=0, length=len(TEXT)),
            manual=[{"kind":"manual", "start":TEXT.index(HIDDEN), "end":TEXT.index(HIDDEN)+len(HIDDEN)}])

    def fixture(self, s):
        doc, = intake.ingest(s, self.inbox, [self.record()])
        return ed.prepare(s, self.draft(doc))

    def test_roundtrip_sign_retract_and_forget(self):
        with self.open() as s:
            candidate = self.fixture(s)
            self.assertEqual(candidate["item"]["text"], "SINTETICO A [omissis] B [omissis] prova.")
            self.assertEqual(json.loads(json.loads(ed.release(s, self.key))["payload"])["items"], [])
        for path in self.base.iterdir():
            data = path.read_bytes()
            for word in (HIDDEN, "example.invalid", "SINTETICO", "SQLite format"):
                self.assertNotIn(word.encode(), data)
        with self.open() as s:
            decision1 = decision(candidate)
            ed.approve(s, self.key, decision1)
            doc = s.one("SELECT id FROM documents")["id"]
            next_item = self.draft(doc)
            next_item["metadata"]["related"] = [decision1["item"]]
            next_item["kind"] = "pledge"
            ed.approve(s, self.key, decision(ed.prepare(s, next_item)))
        with self.open() as s:
            blob = ed.release(s, self.key)
            self.assertNotIn(HIDDEN.encode(), blob)
            self.assertNotIn(b"example.invalid", blob)
            self.assertNotIn(doc.encode(), blob)
            envelope = json.loads(blob)
            self.key.public_key().verify(base64.b64decode(envelope["signature"]),
                                         b"LT-edition-v1\x00"+envelope["payload"].encode())
            self.assertEqual(len(json.loads(envelope["payload"])["items"]), 2)
            self.assertEqual(ed.withdraw(s, decision1["item"], "TEST-RETRACT"), 2)
            self.assertEqual(json.loads(json.loads(ed.release(s, self.key))["payload"])["items"], [])
            self.assertEqual(ed.purge(s, doc), 1)
            self.assertEqual(s.one("SELECT count(*) n FROM decisions")["n"], 4)
        self.assertFalse(list(self.base.glob("*.ltblob")))

    def test_bypass_incomplete_stale_and_forged_decisions(self):
        with self.open() as s:
            c = self.fixture(s)
            d = decision(c)
            for bad in [dict(d, checks={}), dict(d, digest="0"*64),
                        dict(d, checks=dict(d["checks"], legal_basis=False)), dict(d, days=91)]:
                with self.assertRaises(ValueError):
                    ed.approve(s, self.key, bad)
            with self.assertRaises(ValueError):
                ed.approve(s, Ed25519PrivateKey.generate(), d)
            ed.approve(s, self.key, d)
            with patch.object(ed, "POLICY_VERSION", "updated"), self.assertRaises(ValueError):
                ed.release(s, self.key)
            with patch.object(ed, "now", return_value=now()+timedelta(days=5)), self.assertRaises(ValueError):
                ed.release(s, self.key)
            s.db.execute("UPDATE decisions SET actor='forged'")
            with self.assertRaises(InvalidSignature):
                ed.release(s, self.key)

    def test_reserved_mixed_unclassified_and_leaky_metadata(self):
        with self.open() as s:
            docs = intake.ingest(s, self.inbox, [
                self.record(str(i)+".txt", (TEXT+str(i)).encode(), visibility=v)
                for i,v in enumerate(["reserved","mixed","unknown","public"])])
            for doc in docs[:3]:
                with self.assertRaises(ValueError):
                    ed.prepare(s, self.draft(doc))
            for change in ({"topic":"alpha@example.invalid"}, {"extra":HIDDEN}, {"context":HIDDEN},
                           {"person":"Cittadino Alfa"}, {"end":10}, {"related":["0"*32]}):
                proposal = self.draft(docs[-1])
                proposal["metadata"].update(change)
                with self.assertRaises(ValueError):
                    ed.prepare(s, proposal)
            doc, = intake.ingest(s, self.inbox, [self.record("multi.txt",(TEXT+"\fSeduta riservata").encode())])
            with self.assertRaises(ValueError):
                ed.extract(s, s.one("SELECT * FROM documents WHERE id=?", doc), 1)

    def test_pdf_metadata_is_never_projected(self):
        with self.open() as s:
            doc, = intake.ingest(s, self.inbox, [self.record("test.pdf", make_pdf())])
            draft = self.draft(doc)
            draft["metadata"].update(page=1, length=13)
            draft["manual"] = []
            c = ed.prepare(s, draft)
            self.assertEqual(c["item"]["text"], "SINTETICO PDF")
            ed.approve(s, self.key, decision(c))
            out = ed.release(s, self.key)
            for token in (b"%PDF", b"Author", HIDDEN.encode(), b"test.pdf"):
                self.assertNotIn(token, out)

    def test_media_restricted_and_segment_traceable(self):
        with self.open() as s:
            media, = intake.ingest(s, self.inbox, [self.record("test.wav", os.urandom(1048600), kind="audio")])
            with self.assertRaises(ValueError):
                ed.prepare(s, self.draft(media))
            doc, = intake.ingest(s, self.inbox, [self.record(parent=media)])
            draft = self.draft(doc)
            with self.assertRaises(ValueError):
                ed.prepare(s, draft)
            draft["metadata"].update(start=5,end=18)
            ed.approve(s,self.key,decision(ed.prepare(s,draft)))
            self.assertEqual(ed.purge(s,media),2)
            self.assertNotIn(b"SINTETICO",ed.release(s,self.key))

    def test_invalid_batch_rolls_back_and_no_plaintext_cli_logs(self):
        with self.assertRaises(ValueError), self.open() as s:
            intake.ingest(s,self.inbox,[self.record(),self.record("bad.txt",b"bad",sha256="0"*64)])
        self.assertFalse(list(self.base.glob("*.ltblob")))
        result = subprocess.run(["python3","-m","scripts.archivio_sedute","inventory",str(self.base),
                                 "--actor","test"],input=b"",capture_output=True)
        self.assertNotEqual(result.returncode,0)
        self.assertNotIn(str(self.base).encode(),result.stdout+result.stderr)

    def test_tampering_wrong_key_and_permissions(self):
        with self.open() as s:
            ed.approve(s,self.key,decision(self.fixture(s)))
        blob = next(self.base.glob("*.ltblob"))
        blob.write_bytes(blob.read_bytes()[:-1])
        with self.assertRaises(InvalidTag), self.open() as s:
            ed.release(s,self.key)
        with self.assertRaises(InvalidTag), archive(self.base,os.urandom(32),"test"):
            pass
        link = self.inbox/"link"
        link.symlink_to(blob)
        with self.assertRaises(ValueError):
            private(link)
        blob.chmod(0o640)
        with self.assertRaises(ValueError):
            private(blob)

    def test_request_status_inventory_and_retention(self):
        with self.open() as s:
            change = dict(id="TEST-R",reference="TEST-P",state="draft",due=None,
                          targets=[[SESSION["id"],"transcript"]])
            intake.track(s, change)
            with self.assertRaises(ValueError):
                intake.track(s,dict(change,state="received"))
            intake.track(s,dict(change,state="sent",due="2020-02-01"))
            self.assertTrue(intake.requests(s)[0]["overdue"])
            intake.ingest(s,self.inbox,[self.record(request="TEST-R")])
            self.assertNotIn("transcript",intake.inventory(s)[0]["not_acquired"])
            with patch.object(ed, "now", return_value=now()+timedelta(days=366)):
                ed.purge(s)
            self.assertIn("transcript",intake.inventory(s)[0]["not_acquired"])
            self.assertEqual(intake.requests(s),[])

    def test_source_change_withdrawal_and_rejection(self):
        with self.open() as s:
            candidate = self.fixture(s)
            ed.approve(s, self.key, decision(candidate))
            intake.sync(s, [dict(SESSION, status="sospesa")])
            with self.assertRaises(ValueError):
                ed.release(s, self.key)
            ed.withdraw(s, candidate["item"]["id"], "TEST-CHANGE")
            doc = s.one("SELECT id FROM documents")["id"]
            new = ed.prepare(s, self.draft(doc))
            ed.withdraw(s, new["item"]["id"], "TEST-REJECT", reject=True)
            with self.assertRaises(ValueError):
                ed.approve(s, self.key, decision(new))

    def test_contract_request_and_expired_receipt(self):
        with self.open() as s:
            intake.track(s,dict(id="CIG-TEST",reference="TEST",state="draft",due=None,targets=[]))
            self.assertEqual(intake.requests(s)[0]["targets"],[])
            for value in ("2020-01-01T10:00:00+00:00", "2020-01-01", "2099-12-01T10:00:00+00:00"):
                with self.assertRaises(ValueError):
                    intake.ingest(s,self.inbox,[self.record(received=value)])

    def test_separate_editor_key(self):
        secret = os.urandom(32)
        key = keygen(self.inbox, secret)
        self.assertEqual(b64(unlock(self.inbox/"editor.ltkey",secret).public_key().public_bytes_raw()), key)
        with self.assertRaises(InvalidTag):
            unlock(self.inbox/"editor.ltkey",os.urandom(32))

    def test_snapshot_contract_with_worker(self):
        # Ephemeral test only. No real session or deployment, production branch exercised in RAM.
        with self.open() as s:
            with self.assertRaises(ValueError):
                intake.sync(s,[dict(SESSION,id="albo-test")])
            intake.sync(s,[SESSION])
            ed.approve(s,self.key,decision(self.fixture(s)))
            synthetic = ed.release(s,self.key)
        with tempfile.TemporaryDirectory() as isolated, patch.object(
                activation.workstation, "check", return_value={"simulation": True}):
            with archive(isolated,self.secret,"tester",("production",self.pub,"TEST-ONLY")) as s:
                fake = dict(SESSION,id="albo-test",url="https://albo.tinnvision.cloud/test",status="svolta")
                intake.sync(s,[fake])
                case = dict(id="TEST-CASE", targets=[[fake["id"], "transcript"]],
                            reference="TEST-REF", due="2030-01-02", state="draft")
                intake.track(s, case)
                activation.grant(s, self.key, "receive", case["id"], "TEST/2",
                                 {k:"TEST-LOCAL" for k in activation.RECEIVE}, 20)
                for state in ("sent","received"):
                    intake.track(s, dict(case, state=state))
                doc, = intake.ingest(s,self.inbox,[self.record(session=fake["id"], request=case["id"])])
                approved = decision(ed.prepare(s,self.draft(doc)))
                ed.approve(s,self.key,approved)
                with self.assertRaises(ValueError):
                    ed.release(s,self.key)
                activation.grant(s, self.key, "web", approved["item"], "TEST-RELEASE",
                                 {k:"TEST-WEB" for k in activation.WEB}, 1)
                first = ed.release(s,self.key)
                ed.withdraw(s,approved["item"],"TEST-REMOVE")
                second = ed.release(s,self.key)
        subprocess.run(["node","tests/archivio-sedute.test.mjs"],check=True,
                       input=json.dumps([b64(self.pub),synthetic.decode(),first.decode(),second.decode()]).encode())
