"""Synthetic fixtures only."""
import unittest

from scripts.archivio_sedute.youtube_erm import prepare_rows, revision


VIDEO = "abcdefghijk"
ROWS = [{"start": 0, "text": ">> Apertura."}, {"start": 1500, "text": "Si prosegue."}]
AUTO = dict(first=1, last=1, state="automatico", evidence="")
HOLD = dict(first=2, last=2, state="trattenuto", evidence="dubbio")


def run(parts, **options):
    return revision("albo-prova", "2026-01-02", VIDEO, ROWS, parts,
                    **dict({"number": 1, "reason": "inizio", "snapshot": b"bozza"}, **options))


class TestLedger(unittest.TestCase):
    def test_marker_is_not_a_person(self):
        rows = prepare_rows(ROWS)
        self.assertEqual(rows[0], dict(start=0, text="Apertura.", boundary=True))
        self.assertEqual(ROWS[0]["text"], ">> Apertura.")
        for text in (">>", "A > B", "<tag>"):
            with self.assertRaises(ValueError):
                prepare_rows([dict(start=0, text=text)])
        with self.assertRaises(ValueError):
            prepare_rows(ROWS[::-1])

    def test_partial_coverage_and_leaks(self):
        for parts in ([], [AUTO], [HOLD], [AUTO, AUTO], [AUTO, dict(HOLD, last=3)],
                      [AUTO, dict(HOLD, first=True)], [AUTO, dict(HOLD, text="privato")]):
            with self.assertRaises(ValueError):
                run(parts)

    def test_evidence_is_typed(self):
        for state, evidence in (("audio", ""), ("documenti", ""), ("automatico", "atto:1"),
                                ("audio", VIDEO + "@0"), ("trattenuto", "testo"), ("altro", "")):
            with self.assertRaises(ValueError):
                run([AUTO, dict(HOLD, state=state, evidence=evidence)])
        result = run([dict(AUTO, state="documenti", evidence="atto:1/2026"),
                      dict(HOLD, state="audio", evidence=VIDEO + "@1500")])
        self.assertEqual(result["counts"]["audio"], 1)
        self.assertEqual(result["counts"]["documenti"], 1)
        self.assertFalse(result["publish"])
        self.assertNotIn("Apertura", str(result))

    def test_revision_and_withdrawal(self):
        first = run([AUTO, HOLD])
        second = run([AUTO, HOLD], previous=first, number=2, reason="rettifica", snapshot=b"correzione")
        self.assertNotEqual(second["snapshotDigest"], first["snapshotDigest"])
        self.assertEqual(second["parent"], first["digest"])
        self.assertNotEqual(second["digest"], first["digest"])
        for previous in (None, second, dict(first, number=0), dict(first, boundaries=99)):
            with self.assertRaises(ValueError):
                run([AUTO, HOLD], previous=previous, number=2, reason="rettifica")
        with self.assertRaises(ValueError):
            run([AUTO, HOLD], previous=first, number=2, reason="ritiro")
        withdrawn = run([dict(HOLD, first=1, evidence="ritiro")], previous=first, number=2, reason="ritiro")
        with self.assertRaises(ValueError):
            run([AUTO, HOLD], previous=withdrawn, number=3, reason="integrazione")
