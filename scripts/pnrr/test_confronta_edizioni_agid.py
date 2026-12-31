import copy
import json
import unittest
from confronta_edizioni_agid import FIELDS, compare

def source(date, status="In Corso", amount=100):
    row = {k: None for k in FIELDS}
    row.update(cup="C34H22000300006", soggetto_attuatore="COMUNE DI LAMEZIA TERME",
               finanziamento_pnrr=amount, finanziamento_totale=amount, stato_avanzamento=status)
    return {"codice_istat":"079160", "fonte":"Italia Domani - Sistema ReGiS",
            "data_estrazione":date, "progetti":[row],
            "kpi":{"n_progetti":1, "n_concluso":int(status=="Concluso"),
                   "n_in_corso":int(status=="In Corso"), "n_altro":0,
                   "totale_finanziamento_pnrr":amount, "totale_finanziamento_globale":amount}}

def raw(x):
    return json.dumps(x).encode()

class EditionTests(unittest.TestCase):
    def setUp(self):
        self.a = source("2026-06-13")
        self.b = source("2026-11-16", "Concluso", 80)

    def test_change_with_separate_dates(self):
        x=compare(raw(self.a), raw(self.b))
        self.assertEqual(x["previous"]["date"], "2026-06-13")
        self.assertEqual(x["current"]["date"], "2026-11-16")
        self.assertEqual(x["current"]["concluded"], 1)
        self.assertEqual(x["current"]["fundedPnrr"], 80)
        self.assertEqual(x["changes"][0]["fields"]["stato_avanzamento"], {"previous":"In Corso","current":"Concluso"})
        self.assertEqual(x["addedCups"], [])
        self.assertNotIn("paidTotal", x["projects"][0])

    def test_non_monotonic_rejected(self):
        with self.assertRaisesRegex(ValueError, "Edizioni"):
            compare(raw(self.b), raw(self.a))

    def test_duplicate_rejected(self):
        self.b["progetti"].append(copy.deepcopy(self.b["progetti"][0]))
        with self.assertRaisesRegex(ValueError, "duplicato"):
            compare(raw(self.a), raw(self.b))

    def test_wrong_amount_rejected(self):
        self.b["kpi"]["totale_finanziamento_globale"]=81
        with self.assertRaisesRegex(ValueError, "Totale"):
            compare(raw(self.a), raw(self.b))

    def test_wrong_implementer_rejected(self):
        self.b["progetti"][0]["soggetto_attuatore"]="REGIONE CALABRIA"
        with self.assertRaisesRegex(ValueError, "Attuatore"):
            compare(raw(self.a), raw(self.b))

    def test_wrong_status_count_rejected(self):
        self.b["kpi"]["n_concluso"]=0
        with self.assertRaisesRegex(ValueError, "Stati"):
            compare(raw(self.a), raw(self.b))

if __name__ == "__main__":
    unittest.main()
