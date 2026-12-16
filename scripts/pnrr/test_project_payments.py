"""Offline checks for the reviewed edition. Only the generator needs DuckDB."""

import json
import unittest

from project_payments import OUTPUT, SNAPSHOT, cents, reconcile, unique


class PaymentTests(unittest.TestCase):
    def setUp(self):
        cup = "C81F22000650006"
        self.municipal = {cup: {
            "attuatore": "Comune di Lamezia Terme", "mission": "M1 digitale", "component": "M1C1",
        }}
        self.project = dict(cup=cup, clp="local", submeasure="M1C1I1.04.01", missione="M1",
                            componente="M1C1", soggetto_attuatore="COMUNE DI LAMEZIA TERME",
                            cf_soggetto_attuatore="00301390795", total=140, pnrr=100)
        self.payment = dict(cup=cup, clp="local", submeasure="M1C1I1.04.01",
                            total=140, pnrr=100, pagamento_totale=45.09, pagamento_pnrr=0)

    def test_missing_is_distinct_from_zero(self):
        absent = reconcile(self.municipal, [self.project], [])[0]
        self.assertIsNone(absent["paidTotal"])
        self.assertIsNone(absent["paidPnrr"])
        linked = reconcile(self.municipal, [self.project], [self.payment])[0]
        self.assertEqual(linked["paidPnrr"], 0)
        self.assertEqual(cents(linked["paidTotal"]), 4509)

    def test_unmatched_and_duplicate_rows_require_review(self):
        for projects, payments in (([], [self.payment]), ([self.project] * 2, []),
                                   ([self.project], [self.payment] * 2)):
            with self.assertRaises(ValueError):
                reconcile(self.municipal, projects, payments)

    def test_only_exact_coherent_records(self):
        for changed in ({"clp": ""}, {"submeasure": "other"}, {"pnrr": 99.99}, {"total": 140.01},
                        {"pagamento_totale": -1}, {"pagamento_pnrr": 45.10},
                        {"pagamento_totale": 1.001}, {"pagamento_totale": None}):
            with self.subTest(changed=changed), self.assertRaises(ValueError):
                reconcile(self.municipal, [self.project], [self.payment | changed])
        for changed in ({"cf_soggetto_attuatore": "02205340793"}, {"soggetto_attuatore": "Altro"},
                        {"missione": "M2"}, {"componente": "M1C2"}):
            with self.subTest(changed=changed), self.assertRaises(ValueError):
                reconcile(self.municipal, [self.project | changed], [self.payment])

    def test_edition_totals_in_cents_over_the_same_projects(self):
        register = unique(json.loads(SNAPSHOT.read_text(encoding="utf-8"))["pnrr"]["projects"])
        data = json.loads(OUTPUT.read_text(encoding="utf-8"))
        self.assertEqual(data["referenceDate"], "2026-06-13")
        projects = unique(data["projects"])
        self.assertEqual(len(projects), 19)
        self.assertTrue(projects.keys() <= register.keys())
        for cup, row in projects.items():
            self.assertEqual(row["implementer"].casefold(), register[cup]["attuatore"].casefold())
            self.assertEqual(row["paidTotal"] is None, row["paidPnrr"] is None)
        matched = [r for r in projects.values() if r["paidTotal"] is not None]
        local = [r for r in matched if r["implementer"] == "Comune di Lamezia Terme"]
        self.assertEqual((len(matched), len(local)), (17, 16))
        fields = ["fundedTotal", "fundedPnrr", "paidTotal", "paidPnrr"]
        self.assertEqual([sum(cents(row[k]) for row in matched) for k in fields],
                         [5438274185, 4288842719, 1673215936, 1561434779])
        self.assertEqual([sum(cents(row[k]) for row in local) for k in fields],
                         [5407392418, 4257960952, 1668099901, 1556318744])


if __name__ == "__main__":
    unittest.main()
