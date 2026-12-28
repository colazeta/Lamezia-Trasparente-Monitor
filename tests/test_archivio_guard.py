"""Synthetic publication boundary tests. No network or municipal documents."""
from contextlib import redirect_stderr, redirect_stdout
from io import BytesIO, StringIO
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from scripts.archivio_sedute import guard


def check(path, data=b"TEST", *, build=False):
    guard.scan(BytesIO(data), len(data), path, build)


class GuardTests(unittest.TestCase):
    def test_archive_has_no_static_data_area(self):
        for name in ("index.ltvault", "document.LTBLOB", "key.ltkey.bak",
                     "data/public/current.ltrelease", "data/input.ltin", "copy.sqlite3",
                     "scripts/archivio_sedute/note.txt", "scripts/archivio_sedute/inbox/doc.py",
                     "docs/archivio-sedute/source.pdf", "archivio-riservato/report.csv",
                     "data/public/archivio-sedute/edizione.json", "data/sedute/files/blob",
                     "artifacts/lamezia-trasparente/public/sessionArchive.js"):
            with self.assertRaises(ValueError):
                check(name)

    def test_source_code_and_existing_domains(self):
        for name in ("scripts/archivio_sedute/__main__.py", "scripts/archivio_sedute/schema.sql",
                     "scripts/archivio_sedute/inventory.mjs", "scripts/archivio_sedute/requirements.txt",
                     "artifacts/lamezia-trasparente/src/pages/ArchivioSedute.tsx",
                     "lib/api-spec/archivio-sedute.openapi.yaml",
                     "docs/archivio-sedute/governance.md", "data/public/albo/documents/test.pdf"):
            check(name)
        check("assets/ArchivioSedute-YJpcU_73.js", build=True)
        check("_worker.js", b"env.SEDUTE_VERIFY_KEY", build=True)
        check("data/public/albo/latest.json", b'{"items":[]}', build=True)

    def test_renamed_release_projection_or_vault(self):
        for data in (json.dumps(dict(payload="TEST", signature="TEST")).encode(),
                     json.dumps(dict(items=[], expires="TEST", version=1)).encode(),
                     json.dumps(dict(visibility="TEST", provenance="", basis="", sha256="")).encode(),
                     json.dumps(dict(session="", organ="", related=[], origin="", context="")).encode(),
                     guard.MAGIC + b"\0TEST", guard.KEY_MAGIC + b"TEST",
                     json.dumps(dict(targets=[], due=None, reference="TEST", state="draft")).encode(), b"SQLite format 3\0"):
            for build in (True, False):
                with self.assertRaises(ValueError):
                    check("copy.dat", data, build=build)

    def test_sensitive_data_across_chunk_boundary(self):
        for data in (guard.CANARY, guard.MAGIC, b"LT_" + b"VAULT_PASSWORD='TEST'",
                     b"-----BEGIN " + b"PRIVATE KEY-----"):
            with self.assertRaises(ValueError):
                check("assets/site.js", b"." * (guard.CHUNK - 4) + data, build=True)

    def test_static_build_fails_closed_and_does_not_log_file_or_contents(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            with self.assertRaises(ValueError):
                guard.check_build(root)
            path = root / "SYNTHETIC.mp3"
            path.write_bytes(guard.CANARY)
            log = StringIO()
            with redirect_stdout(log), redirect_stderr(log):
                self.assertEqual(guard.main(["--build", tmp]), 1)
            for value in (tmp, path.name, guard.CANARY.decode()):
                self.assertNotIn(value, log.getvalue())
            path.unlink()
            path.symlink_to(root)
            with self.assertRaises(ValueError):
                guard.check_build(root)

    @patch.dict(os.environ, {"PATH": os.environ["PATH"]}, clear=True)
    def test_git_reads_staged_content_instead_of_working_tree(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            subprocess.run(["git", "init", "-q", tmp], check=True)
            file = root / "note.txt"
            file.write_bytes(guard.MAGIC)
            subprocess.run(["git", "-C", tmp, "add", "note.txt"], check=True)
            file.write_text("TEST", encoding="utf-8")
            with self.assertRaises(ValueError):
                guard.check_index(root)
            subprocess.run(["git", "-C", tmp, "add", "note.txt"], check=True)
            self.assertEqual(guard.check_index(root), 1)

    def test_local_editorial_exports_even_when_renamed(self):
        for data in (
            json.dumps(dict(segments=[], turns=[], paragraphs=[], calls=[])).encode(),
            json.dumps(dict(version="lt-review-1", publish=False, sessionId="TEST")).encode(),
            b'<script>const d={"sessionId":"TEST","audioSHA256":"","srtSHA256":""}</script>',
            b"Consigliere;1;2;3", b"\xef\xbb\xbf" + guard.EXPORT_HEADERS[0],
        ):
            for build in (False, True):
                with self.assertRaises(ValueError):
                    check("copy.dat", data, build=build)
        check("app.js", b'{"version":"lt-review-1"}', build=True)

    def test_office_and_package_signatures(self):
        from zipfile import ZIP_DEFLATED, ZipFile

        def pack(files):
            stream = BytesIO()
            with ZipFile(stream, "w", ZIP_DEFLATED) as archive:
                for name, value in files.items():
                    archive.writestr(name, value)
            return stream.getvalue()

        key = "xl/workbook.xml"
        check("copy.zip", pack({key: b'<sheet name="Matrice"/>'}), build=True)
        for data in (
            pack({key: b'<sheet name="Matrice"/><sheet name="Appelli"/><sheet name="Riascolto"/>'}),
            pack({name.decode(): b"TEST" for name in guard.BUNDLE}),
            pack({key: b"A" * (256 * 1024 + 1)}),
        ):
            for build in (False, True):
                with self.assertRaises(ValueError):
                    check("copy.dat", data, build=build)
