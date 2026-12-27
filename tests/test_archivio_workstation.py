"""Synthetic kernel files and disposable directories. Never change host settings."""
import io
import os
import resource
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch

from scripts.archivio_sedute import workstation as ws


class WorkstationTests(unittest.TestCase):
    def setUp(self):
        self.base = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.vault = self.base / "private_test_directory"
        self.vault.mkdir(mode=0o700)
        for key in ("NET", "SWAPS", "CORE_PATTERN"):
            self.enterContext(patch.object(ws, key, self.base / key))
        ws.NET.mkdir()
        self.interface("lo", "0x9")
        ws.SWAPS.write_text("Filename\tType\tSize\tUsed\tPriority\n")
        ws.CORE_PATTERN.write_text("core\n")
        self.enterContext(patch.object(resource, "getrlimit", return_value=(0, 0)))

    def interface(self, name, flags):
        folder = ws.NET / name
        folder.mkdir(exist_ok=True)
        (folder / "flags").write_text(flags + "\n")

    def test_passing_pilot_does_not_read_the_archive_or_open_a_socket(self):
        archive = self.vault / "state.ltvault"
        archive.write_bytes(b"synthetic")
        archive.chmod(0)
        before = archive.stat()
        with patch.object(ws, "_poppler", return_value=True), \
                patch.object(ws, "_account", return_value=True), \
                patch("socket.socket", side_effect=AssertionError) as socket:
            results = ws.check(self.vault)
        self.assertEqual(set(results), set(ws.REMEDIES))
        self.assertTrue(all(results.values()), results)
        socket.assert_not_called()
        self.assertEqual(before, archive.stat())
        self.assertEqual(list(self.vault.iterdir()), [archive])

    def test_disabled_interfaces_only_and_fail_closed_when_unknown(self):
        self.interface("test", "0x1002")
        self.assertTrue(ws._offline())
        for flags in ("0x1003", "0x1", "unknown", ""):
            with self.subTest(flags=flags):
                self.interface("test", flags)
                self.assertFalse(ws.check(self.vault)["network"])
        self.interface("test", "0x0")
        self.interface("lo", "0x0")
        self.assertFalse(ws._offline())
        with patch.object(ws, "NET", self.base / "missing"):
            self.assertFalse(ws.check(self.vault)["network"])

    def test_swap_even_when_unused_or_header_missing(self):
        with ws.SWAPS.open("a") as out:
            out.write("/dev/synthetic partition 1000 0 -2\n")
        self.assertFalse(ws._no_swap())
        ws.SWAPS.write_text("")
        self.assertFalse(ws._no_swap())

    def test_dump_handler_or_positive_limit(self):
        for value in ("|handler", "@/socket", ""):
            ws.CORE_PATTERN.write_text(value)
            self.assertFalse(ws._no_core())
        ws.CORE_PATTERN.write_text("core")
        with patch.object(resource, "getrlimit", return_value=(1024, 1024)):
            self.assertFalse(ws._no_core())

    def test_account_rejects_root_and_identity_changes(self):
        with patch.object(os, "getresgid", return_value=(10, 10, 10)):
            for ids in ((0, 0, 0), (1, 2, 1), (2, 2, 0)):
                with patch.object(os, "getresuid", return_value=ids):
                    self.assertFalse(ws._account())
            with patch.object(os, "getresuid", return_value=(20, 20, 20)):
                self.assertTrue(ws._account())

    def test_reject_shared_git_or_linked_directory(self):
        alias = self.base / "alias"
        alias.symlink_to(self.vault)
        self.assertFalse(ws.check(alias)["directory"])
        self.vault.chmod(0o750)
        self.assertFalse(ws.check(self.vault)["directory"])
        self.vault.chmod(0o700)
        (self.base / ".git").mkdir()
        self.assertFalse(ws.check(self.vault)["directory"])

    def test_unavailable_or_unsupported_runtime_dependencies_block(self):
        with patch.object(sys, "version_info", (3, 10)), \
                patch.object(ws, "PDFTOTEXT", self.base / "missing"), \
                patch.object(ws, "_crypto", side_effect=ImportError), \
                patch.object(ws, "_sqlite", side_effect=AttributeError):
            checks = ws.check(self.vault)
        self.assertFalse(any(checks[k] for k in ("runtime", "poppler", "crypto", "sqlite")))

    def test_no_values_or_exception_text_on_stdout(self):
        output = io.StringIO()
        with patch.object(ws, "_offline", side_effect=OSError("test detail")), redirect_stdout(output):
            self.assertEqual(ws.main([str(self.vault)]), 1)
        message = output.getvalue()
        self.assertIn("BLOCCO  network", message)
        self.assertIn("G01", message)
        self.assertNotIn(self.vault.name, message)
        self.assertNotIn("test detail", message)


if __name__ == "__main__":
    unittest.main()
