#!/usr/bin/env python3
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from reference_wer import compare, tokens


def packet(kind, rows, sha="a" * 64):
    return {"kind": kind, "sourceSha256": sha,
            "windows": [{"startMs": a, "endMs": b, "text": t} for a, b, t in rows]}


def score(ref, hyp):
    return compare(packet("manual-reference", ref),
                   packet("whisperx-hypothesis", hyp))


class ReferenceWerTests(unittest.TestCase):
    def test_normalisation(self):
        self.assertEqual(tokens("CITTÀ, l’acqua 12!"), ["città", "l", "acqua", "12"])
        self.assertEqual(tokens("citta\u0300"), ["città"])
        self.assertNotEqual(tokens("città 12"), tokens("citta 13"))

    def test_exact(self):
        result = score([(0, 1000, "Ciao mondo!")], [(0, 1000, "ciao mondo")])
        self.assertEqual(result["wordErrorRate"], 0)
        self.assertFalse(result["automaticPassPermitted"])
        self.assertNotIn("ciao", str(result).lower())

    def test_edit_types_and_micro_average(self):
        result = score([(0, 1000, "a b c"), (1000, 2000, "d e")],
                       [(0, 1000, "a x"), (1000, 2000, "d e f")])
        self.assertEqual(result["editCount"], 3)
        self.assertAlmostEqual(result["wordErrorRate"], 3 / 5)
        self.assertEqual(result["reviewedDurationMs"], 2000)

    def test_silence(self):
        result = score([(0, 1000, "")], [(0, 1000, "test extra")])
        self.assertIsNone(result["wordErrorRate"])
        self.assertEqual(result["editCount"], 2)
        self.assertEqual(result["wordsInReferenceEmptyWindows"], 2)

    def test_insertions_can_exceed_one(self):
        result = score([(0, 1000, "a"), (2000, 3000, "")],
                       [(0, 1000, "a b c"), (2000, 3000, "d")])
        self.assertEqual(result["wordErrorRate"], 3)
        self.assertEqual(result["reviewedDurationMs"], 2000)

    def test_clip_and_window_mismatch(self):
        ref = packet("manual-reference", [(0, 1000, "a")])
        for hyp in [packet("whisperx-hypothesis", [(0, 1000, "a")], "b" * 64),
                    packet("whisperx-hypothesis", [(0, 1001, "a")]),
                    packet("whisperx-hypothesis", [])]:
            with self.assertRaises(ValueError):
                compare(ref, hyp)

    def test_invalid_windows(self):
        for rows in [[(0, 1000, None)], [(True, 1000, "a")],
                     [(0, 1000, "a"), (0, 1000, "b")],
                     [(0, 1000, "a"), (999, 2000, "b")],
                     [(0, 1000, "a " * 1001)]]:
            with self.assertRaises(ValueError):
                score(rows, rows)

    def test_order_independent(self):
        rows = [(0, 1000, "a"), (1000, 2000, "b")]
        self.assertEqual(score(rows, rows[::-1])["wordErrorRate"], 0)


    def test_cli_rejects_ambiguous_or_malformed_json_without_echo(self):
        marker = "SYNTHETIC_PRIVATE_MARKER"
        ref = json.dumps(packet("manual-reference", [(0, 1000, marker)]))
        hyp = json.dumps(packet("whisperx-hypothesis", [(0, 1000, marker)]))
        invalid = [
            ref.replace('"kind":', '"kind": "other", "kind":', 1),
            ref.replace('"text":', '"text": "", "text":', 1),
            '[' * 2000 + '0' + ']' * 2000,
            ref[:-1],
        ]
        with tempfile.TemporaryDirectory(prefix=marker) as directory:
            reference = Path(directory) / "reference.json"
            hypothesis = Path(directory) / "hypothesis.json"
            hypothesis.write_text(hyp, encoding="utf-8")
            for i, payload in enumerate(invalid):
                with self.subTest(case=i):
                    reference.write_text(payload, encoding="utf-8")
                    run = subprocess.run(
                        [sys.executable, str(Path(__file__).with_name("reference_wer.py")),
                         str(reference), str(hypothesis)],
                        capture_output=True, text=True, timeout=10,
                    )
                    self.assertEqual(run.returncode, 2)
                    self.assertEqual(run.stdout, "")
                    self.assertEqual(run.stderr, "Invalid local review input; check the documented contract.\n")
                    self.assertNotIn(marker, run.stderr)
            reference.write_text(ref, encoding="utf-8")
            run = subprocess.run(
                [sys.executable, str(Path(__file__).with_name("reference_wer.py")),
                 str(reference), str(hypothesis)],
                capture_output=True, text=True, timeout=10,
            )
            self.assertEqual(run.returncode, 0)
            self.assertEqual(run.stderr, "")
            self.assertNotIn(marker, run.stdout)
            self.assertEqual(json.loads(run.stdout)["wordErrorRate"], 0)


if __name__ == "__main__":
    unittest.main()
