"""Synthetic contract, ontology alignment and negative controls."""
import hashlib
import json
from pathlib import Path
import unittest

from verifica import SCHEMA, FIELDS, Draft202012Validator, validate, unique

HERE = Path(__file__).resolve().parent


def record(**values):
    return dict(fonti=["doc"], verifica="atto", **values)


class Contract(unittest.TestCase):
    def setUp(self):
        d = {k: {} for k in SCHEMA["required"]}
        d.update(modello="youtube-erm/1.0.0", revisione="R01", uso="interno",
                 seduta=record(id="s", organo="Consiglio", ente="Esempio"),
                 fonti={"doc": dict(tipo="verbale", url="https://example.invalid/a")},
                 giorni={"g": record(data="2025-01-01")},
                 punti={"p": record(numero=1, titolo="Esame", giorno="g")},
                 soggetti={"a": record(nome="A", tipo="persona", idCanonico="id-a")},
                 votazioni={"v": record(punto="p", giorno="g", oggetto="Prova", fase="testo",
                                         modalita="nominale", presenti=1,
                                         totali=dict(favorevoli=1, contrari=0, astenuti=0))},
                 voti={"n": record(votazione="v", persona="a", scelta="favorevole")})
        self.d = d

    def test_contract(self):
        Draft202012Validator.check_schema(SCHEMA)
        validate(self.d)
        version = FIELDS["modello"]["const"].split("/")[1]
        self.assertEqual(SCHEMA["$id"], "urn:lumera:youtube-erm:" + version)
        digest = hashlib.sha256(json.dumps(SCHEMA, sort_keys=True).encode()).hexdigest()
        history = (HERE / "VERSIONI.md").read_text()
        self.assertIn(f"| {version} | `{digest}` |", history)
        ontology = (HERE.parents[2] / "artifacts/lamezia-trasparente/public/semantic/ontology.ttl").read_text()
        for spec in FIELDS.values():
            if "x-lt" in spec:
                self.assertIn("lt:" + spec["x-lt"] + " a owl:Class", ontology)

    def test_secret(self):
        self.d["votazioni"]["v"]["modalita"] = "segreta"
        with self.assertRaises(ValueError):
            validate(self.d)

    def test_totals(self):
        self.d["voti"]["n"]["scelta"] = "contrario"
        with self.assertRaises(ValueError):
            validate(self.d)

    def test_reference(self):
        self.d["voti"]["n"]["persona"] = "inesistente"
        with self.assertRaises(ValueError):
            validate(self.d)

    def test_common_debate(self):
        self.d["punti"]["q"] = record(numero=2, titolo="Altro", giorno="g")
        self.d["discussioni"]["d"] = record(punti=["p", "q"], giorno="g", domanda="Che cosa?")
        validate(self.d)
        self.d["punti"]["q"]["numero"] = 1
        with self.assertRaises(ValueError):
            validate(self.d)

    def test_duplicate_keys(self):
        with self.assertRaises(ValueError):
            json.loads('{"a":1,"a":2}', object_pairs_hook=unique)

    def test_no_publication(self):
        self.d["uso"] = "pubblico"
        with self.assertRaises(ValueError):
            validate(self.d)


if __name__ == "__main__":
    unittest.main()
