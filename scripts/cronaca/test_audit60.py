from datetime import date
import unittest
from unittest.mock import patch

from audit60 import esamina, finestra, riepilogo
from archivi import FONTI


class Audit(unittest.TestCase):
    def test_confini(self):
        self.assertEqual(finestra(date(2027, 1, 1)),
                         (date(2026, 11, 3), ["2026-11", "2026-12", "2027-01"]))

    def test_esclusi_e_minimizzazione(self):
        def leggi(host, mesi, oggi, osserva, fino):
            for d in ["2026-10-28", "2026-10-29", "2026-12-27"]:
                r = dict(id=1, date=d, link=f"https://{host}/prova-{d}",
                         title=dict(rendered="Lamezia in fiamme"), excerpt=dict(rendered=""))
                osserva(r, host, d[:7], 1, None)
            return [({"stato": "parziale"}, [])]
        with patch("audit60.acquisisci", leggi):
            v, righe = esamina(FONTI[0], date(2026, 12, 27))
        self.assertEqual(v[0]["stato"], "parziale")
        self.assertEqual([r["pubblicata"] for r in righe], ["2026-10-29", "2026-12-27"])
        self.assertTrue(all(r["motivo"] for r in righe))
        self.assertNotIn("prova-", str(righe))
        self.assertNotIn("id_post", str(righe))

    def test_riepilogo_parziale_non_pubblica_righe_e_non_supera_gate(self):
        verifiche = [dict(testata=FONTI[2], mese="2026-12", stato="parziale",
                          pagine=0, lette=0, errori=["robots_URLError"]),
                     dict(testata=FONTI[0], mese="2026-12", stato="riscontro")]
        testo, esito = riepilogo(verifiche, [{"chiave": "NON_DIVULGARE"}])
        self.assertEqual(esito, 2)
        self.assertIn("1/2", testo)
        self.assertIn(f"{FONTI[2]} | 2026-12 | 0 | 0 | robots_URLError", testo)
        self.assertIn("non attestano assenza", testo)
        self.assertNotIn("NON_DIVULGARE", testo)

    def test_riepilogo_conserva_gate_per_vuoto_e_completo(self):
        verifiche = [dict(stato="riscontro")]
        self.assertEqual(riepilogo(verifiche, [{}])[1], 0)
        testo, esito = riepilogo(verifiche, [])
        self.assertEqual(esito, 2)
        self.assertIn("Nessuna riga valida", testo)
