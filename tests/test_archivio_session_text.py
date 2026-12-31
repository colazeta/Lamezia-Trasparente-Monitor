"""Invented council and invented speeches. No sentence comes from a real sitting."""
import copy
import datetime
import json
from pathlib import Path
import subprocess
import unittest

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from scripts.archivio_sedute.session_text import CHAIR, People, fold, number, pack, prepare
from scripts.archivio_sedute.vault import b64

DAY = "2026-01-12"
SESSION = "albo-2026-1-consiglio-comunale-2026-01-12"
PEOPLE = [dict(slug="anna-verdini", name="Anna Verdini", role="consigliere"),
          dict(slug="bruno-lo-pinto", name="Bruno Lo Pinto", role="consigliere"),
          dict(slug="carla-gemelli", name="Carla Gemelli", role="consigliere"),
          dict(slug="dario-gemelli", name="Dario Gemelli", role="consigliere"),
          dict(slug="elio-rocchi", name="Elio Rocchi", role="sindaco")]
CARD = dict(session=SESSION, days=[dict(day=DAY, video="abcdefghijk")], people=PEOPLE,
            agenda=[dict(key="1", title="Comunicazioni"),
                    dict(key="2", title="Regolamento del verde", proposal=1234, act=9),
                    dict(key="3", title="Illuminazione delle strade", proposal=77)])
SPEECH = [
    "Buongiorno, iniziamo la seduta.",
    "Passiamo al punto numero due, il regolamento del verde. La parola alla consigliera Verdini.",
    "Grazie, presidente. Gli alberi del viale vanno curati ogni anno.",
    "Grazie, consigliera Verdini. Prego, consigliere Gemelli.",
    "Sono d'accordo sulla cura.",
    "Grazie, consigliere Gemelli.",
    "Trattiamo la proposta numero 77. La parola al sindaco.",
    "Le lampade nuove consumano meno.",
    "Grazie, sindaco.",
]


def draft(lines=SPEECH, step=40):
    return dict(processor=dict(name="whisperx", version="3.8.6", model="prova"),
                segments=[dict(start=i * step, end=i * step + 5, text=t) for i, t in enumerate(lines)])


def run(lines=SPEECH, notes=(), card=CARD, **options):
    return prepare(card, {DAY: draft(lines)}, notes, today=datetime.date(2026, 1, 20), **options)


def spoken(document):
    return [(c["key"], t["who"], t["text"]) for d in document["days"] for c in d["chapters"] for t in c["turns"]]


class SessionTextTests(unittest.TestCase):
    def test_names_points_and_acts(self):
        document, waiting = run()
        self.assertEqual(waiting, [])
        rows = spoken(document)
        self.assertEqual([c["key"] for c in document["days"][0]["chapters"]], ["apertura", "2", "3"])
        self.assertEqual([c["act"] for c in document["days"][0]["chapters"]], [None, 9, None])
        self.assertIn(("2", "anna-verdini", "Grazie, presidente. Gli alberi del viale vanno curati ogni anno."), rows)
        self.assertIn(("3", "elio-rocchi", "Le lampade nuove consumano meno."), rows)
        # Two members share the surname and nobody said the first name.
        self.assertIn(("2", None, "Sono d'accordo sulla cura."), rows)
        self.assertEqual(document["people"], [["anna-verdini", "Anna Verdini"], ["elio-rocchi", "Elio Rocchi"]])
        self.assertEqual(document["until"], "2031-01-20T00:00:00+00:00")

    def test_a_name_needs_both_formulas(self):
        def who(lines):
            return {t["who"] for t in run(lines)[0]["days"][0]["chapters"][0]["turns"]} - {None, CHAIR}
        self.assertEqual(who(["Prego, consigliera Verdini.", "Parlo del verde.", "Grazie, consigliera Verdini."]),
                         {"anna-verdini"})
        self.assertEqual(who(["Prego, consigliera Verdini.", "Parlo del verde.", "Bene."]), set())
        self.assertEqual(who(["Parlo del verde.", "Grazie, consigliera Verdini."]), set())
        self.assertEqual(who(["Prego, consigliera Verdini.", "Parlo del verde.", "Grazie, consigliere Lo Pinto."]), set())
        self.assertEqual(who(["Prego, consigliera Carla Gemelli.", "Parlo del verde.",
                              "Grazie, consigliera Carla Gemelli."]), {"carla-gemelli"})
        # Thanking a colleague in the middle leaves doubt about who goes on.
        self.assertEqual(who(["Prego, consigliera Verdini.", "Parlo del verde.", "Ringrazio il consigliere Lo Pinto.",
                              "E concludo.", "Grazie, consigliera Verdini."]), set())
        self.assertIsNone(People(PEOPLE).named(fold("Gemelli"), "consigliere"))

    def test_reading_out_the_agenda_moves_nothing(self):
        lines = ["Punto numero uno, punto numero due e punto numero tre, come da avviso.", "Prima le comunicazioni.",
                 "Passiamo al punto numero tre."]
        document, _ = prepare(CARD, {DAY: draft(lines, 90)}, today=datetime.date(2026, 1, 20))
        self.assertEqual([c["key"] for c in document["days"][0]["chapters"]], ["apertura", "3"])
        self.assertEqual([number(w) for w in ("ventuno", "ventotto", "trentadue", "terzo", "14", "boh")],
                         [21, 28, 32, 3, 14, None])
        card = copy.deepcopy(CARD)
        card["agenda"][1]["from"] = 90000
        document, _ = prepare(card, {DAY: draft(lines, 90)}, today=datetime.date(2026, 1, 20))
        self.assertEqual([c["key"] for c in document["days"][0]["chapters"]], ["apertura", "2", "3"])
        document, _ = run(["Andiamo al punto: due parole bastano."])
        self.assertEqual([c["title"] for c in document["days"][0]["chapters"]], ["Tutta la seduta"])

    def test_risky_passages_wait_for_a_reader(self):
        risky = ["La signora ha una patologia grave.", "Ne ha parlato Tizio Inventato ieri.",
                 "Scrivete a prova@example.invalid.", "Quel minore di 12 anni.", "La parte segreta della seduta."]
        for text in risky:
            document, waiting = run(["Buongiorno a tutti.", text, "Andiamo avanti."])
            shown = json.dumps(document, ensure_ascii=False)
            self.assertNotIn(text, shown)
            self.assertEqual([w["text"] for w in waiting if text in w["text"]], [waiting[0]["text"]])
            gap = [t for t in document["days"][0]["chapters"][0]["turns"] if t["text"] is None]
            self.assertEqual(gap, [dict(ms=gap[0]["ms"], who=None, by=None, text=None, read=False)])
        # Listed members, places and offices do not stop the text.
        for text in ("Come diceva Bruno Lo Pinto.", "Grazie Verdini.", "La Corte Costituzionale ha deciso.",
                     "Lavori a Lamezia Terme."):
            self.assertEqual(run([text])[1], [], text)

    def test_reader_decides_passage_by_passage(self):
        lines = ["Ne ha parlato Tizio Inventato ieri."]
        _, (item,) = run(lines)
        with self.assertRaisesRegex(ValueError, "motivazione"):
            run(lines, [dict(id=item["id"], ok=True)])
        document, waiting = run(lines, [dict(id=item["id"], ok=True, text="Se ne è parlato ieri.", who="anna-verdini")])
        self.assertEqual(waiting, [])
        self.assertEqual(document["days"][0]["chapters"][0]["turns"],
                         [dict(ms=0, who="anna-verdini", by="rilettura", text="Se ne è parlato ieri.", read=True)])
        document, _ = run(lines, [dict(id=item["id"], ok=True, reason="G06-1")])
        self.assertTrue(document["days"][0]["chapters"][0]["turns"][0]["read"])
        with self.assertRaisesRegex(ValueError, "non pubblicabile"):
            run(lines, [dict(id=item["id"], ok=True, reason="G06-1", text="Scrivete a prova@example.invalid")])
        with self.assertRaisesRegex(ValueError, "Voce non in elenco"):
            run(lines, [dict(id=item["id"], ok=True, reason="G06-1", who="mai-vista")])
        with self.assertRaisesRegex(ValueError, "senza passaggio"):
            run(["Altro testo."], [dict(id=item["id"], ok=True)])

    def test_stops_on_a_card_or_a_draft_that_does_not_fit(self):
        for change in (dict(session="altro"), dict(agenda=CARD["agenda"] * 2), dict(days=[]),
                       dict(people=PEOPLE + PEOPLE[:1])):
            with self.assertRaises(ValueError):
                run(card=dict(CARD, **change))
        with self.assertRaises(ValueError):
            run(years=11)
        backwards = draft()
        backwards["segments"].reverse()
        with self.assertRaises(ValueError):
            prepare(CARD, {DAY: backwards})

    def test_the_public_service_accepts_exactly_what_was_signed(self):
        key = Ed25519PrivateKey.generate()
        document, _ = prepare(CARD, {DAY: draft(SPEECH + ["La signora ha una patologia grave."])})
        raw = pack(document, key).decode()
        root = Path(__file__).resolve().parents[1]
        result = subprocess.run(
            ["node", "tests/session-text.test.mjs"], cwd=root, text=True, capture_output=True,
            input=json.dumps([b64(key.public_key().public_bytes_raw()), raw]))
        self.assertEqual(result.returncode, 0, result.stderr[-2000:])


if __name__ == "__main__":
    unittest.main()
