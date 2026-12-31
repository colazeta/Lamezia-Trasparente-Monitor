import copy
import json
import unittest
from confronta_contratti_opere import compare

def dump(o):
    return json.dumps(o).encode()

class ContractWorksTest(unittest.TestCase):
    def setUp(self):
        cup="C81H14000220001"
        row={"cup":cup,"stato":"ATTIVO","data_fine":"9999-12-31","costo_eff":0,
             "costo_prev":0,"fin_statali":20,"fin_europei":0,"fin_enti_terr":0,"fin_privati":0,"fin_altri":0}
        more=copy.deepcopy(row);more["fin_statali"]=11
        self.d={"_generated_at":"2026-12-29T10:06:38+00:00","_etl_version":"0.3.0",
                "anac":{"istat":"079160","buyer_name":"COMUNE DI LAMEZIA TERME","cpv":[{"code":"X","count":1,"importo":100}],
                        "count":1,"distinct_cpv":1,"importo_totale":100,"count_anomalie":0,"importo_anomalie":0,
                        "finestra_da":"2025-12-01","finestra_a":"2026-11-30","first_award_date":"2025-12-02","last_award_date":"2025-12-02"},
                "opere":{"istat_code":"079160","codice_fiscale":"00301390795","_source":"BDAP","_data_download":"2026-11-05",
                         "_filter":"only_2025","_etl_version":"0.2.0","progetti":[row,more],"n_progetti":2}}
        self.p={"municipalityTaxId":"00301390795","works":[{"cup":cup,"cui":"L00301390795201900008"}],"purchases":[]}
        self.m={"projects":[]}

    def run_compare(self):
        return compare(dump(self.d),dump(self.p),dump(self.m))

    def test_duplicates_preserved_for_audit_not_summed(self):
        r=self.run_compare()["bdap"]
        self.assertEqual((r["sourceRows"],r["distinctCups"],r["multiRowCups"]),(2,1,1))
        self.assertEqual(r["records"][0]["differingSourceFields"],["fin_statali"])
        self.assertEqual(r["matchesProgrammeWorks"],1)
        self.assertEqual(r["sentinelEndValidityRows"],2)
        self.assertNotIn("costTotal",r)
        self.assertNotIn("fin_statali",r["records"][0])

    def test_wrong_anac_sum(self):
        self.d["anac"]["importo_totale"]=99
        with self.assertRaisesRegex(ValueError,"Importo ANAC"):
            self.run_compare()

    def test_wrong_count(self):
        self.d["opere"]["n_progetti"]=1
        with self.assertRaisesRegex(ValueError,"Numero righe"):
            self.run_compare()

    def test_wrong_municipality(self):
        self.d["opere"]["codice_fiscale"]="12345"
        with self.assertRaisesRegex(ValueError,"Perimetro"):
            self.run_compare()

    def test_invalid_cup(self):
        self.d["opere"]["progetti"][0]["cup"]="BAD"
        with self.assertRaisesRegex(ValueError,"CUP BDAP"):
            self.run_compare()

if __name__=="__main__":
    unittest.main()
