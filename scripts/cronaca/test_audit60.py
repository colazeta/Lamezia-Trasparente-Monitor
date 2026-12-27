from datetime import date
import unittest
from unittest.mock import patch

from audit60 import esamina, finestra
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
