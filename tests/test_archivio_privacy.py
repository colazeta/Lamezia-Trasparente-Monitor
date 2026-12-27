"""Only synthetic tokens, never municipal minutes or real contact details."""

import unittest

from scripts.archivio_sedute.privacy import MARKER, detect, redact


class PrivacyTests(unittest.TestCase):
    def test_institutional_context_still_needs_human_validation(self):
        for text in ("Votazione del piano urbanistico del 2026-09-10",
                     "Il consigliere TEST ALFA presenta la mozione",
                     "Parere della minoranza sulla sanità pubblica",
                     "Riduzione della spesa in misura minore"):
            self.assertEqual(detect(text), [])

    def test_direct_identifiers_are_removed_without_losing_surrounding_text(self):
        for token in ("test+alfa@example.invalid", "tèst @ example.invalid",
                      "ZZZXXX00A00Z000Z", "ZZZXXXLLALLZLLLZ",
                      "IT00Z" + "0" * 22, "+39 300 000 0000", "0000/000000",
                      "https://example.invalid/?test=token"):
            with self.subTest(token=token):
                text = f"Fase A {token} Fase B"
                matches = detect(text)
                self.assertEqual(matches, [{"kind": "private", "start": 7, "end": 7 + len(token)}])
                self.assertEqual(redact(text, matches), f"Fase A {MARKER} Fase B")
                self.assertNotIn(token, repr(matches))

    def test_risk_context_covers_entire_paragraph_including_unnamed_clues(self):
        samples = {
            "private": ("coniuge", "domicilio", "data di nascita", "via Test, n. 999"),
            "third_party": ("cittadina", "Sig.", "beneficiario", "testimone"),
            "special": ("opinioni politiche", "stato di salute", "orientamento sessuale",
                        "origine etnica", "dati biometrici", "appartenenza sindacale"),
            "criminal": ("reato", "indagato", "condanna", "procedimento penale"),
            "minor": ("minorenne", "17 anni", "15enne", "alunno", "tredicenne"),
            "disputed": ("accusa", "si dice che", "non verificata", "presunto"),
        }
        for kind, terms in samples.items():
            for term in terms:
                with self.subTest(term=term):
                    text = f"Punto 1\n\nTEST ALFA\n{term} TEST BETA\n\nPunto 2"
                    matches = detect(text)
                    self.assertIn(kind, {m["kind"] for m in matches})
                    self.assertEqual(redact(text, matches), f"Punto 1\n\n{MARKER}\n\nPunto 2")

    def test_reserved_cannot_be_redacted_to_release(self):
        for flag, text in ((True, "TEST"), (False, "Seduta segreta"),
                           (False, "Seduta è riservata"), (False, "A porte chiuse"),
                           (False, "Punto 1\n\nCommissione non pubblica\n\nPunto 2")):
            matches = detect(text, reserved=flag)
            self.assertEqual(matches, [dict(kind="reserved", start=0, end=len(text))])
            with self.assertRaises(ValueError):
                redact(text, matches)

    def test_manual_offsets_are_code_points_and_overlaps_are_merged(self):
        text = "È 🚲 TEST ALFA fine"
        spans = [dict(kind="manual", start=9, end=13),
                 dict(kind="manual", start=4, end=10)]
        self.assertEqual(redact(text, spans), f"È 🚲 {MARKER} fine")

    def test_multilabel_findings_are_required_even_when_spans_overlap(self):
        text = "TEST: minore di anni 12, diagnosi test@example.invalid"
        spans = detect(text)
        self.assertEqual({m["kind"] for m in spans}, {"minor", "special", "private"})
        self.assertEqual(redact(text, spans), MARKER)
        with self.assertRaises(ValueError):
            redact(text, spans[:-1])
        with self.assertRaises(ValueError):
            redact(text, [dict(kind="manual", start=0, end=len(text))])

    def test_ambiguity_fails_closed(self):
        for value in (None, b"wrong", "", "  ", "x\x00", "x\u202e", "x\ufffd", "x\u200b"):
            with self.assertRaises(ValueError):
                detect(value)
        with self.assertRaises(ValueError):
            detect("TEST", reserved=None)
        for spans in (None, ["manual"], [{}], [dict(kind="unknown", start=0, end=1)],
                      [dict(kind="manual", start=0, end=1, raw="TEST")]):
            with self.assertRaises(ValueError):
                redact("TEST", spans)
        for a, b in ((True, 2), (-1, 2), (0, 0), (3, 2), (1, 5), ("1", 2), (0, 1.5)):
            with self.assertRaises(ValueError):
                redact("TEST", [dict(kind="manual", start=a, end=b)])

    def test_noncanonical_offsets_never_leak_partial_text(self):
        for text in ("A\u0300 test@example.invalid", "test＠example.invalid", "TEST @ ?"):
            self.assertEqual(redact(text, detect(text)), MARKER)
