import json
import unittest
from unittest.mock import Mock

if __package__:
    from . import rinvii as r
    from .test_rileva import griglia
    from .test_inventario import dettaglio, OGGETTO
else:
    import rinvii as r
    from test_rileva import griglia
    from test_inventario import dettaglio, OGGETTO


class TestRinvii(unittest.TestCase):
    def setUp(self):
        testo = "da scartare CIG: B000000001"
        self.riga = griglia(r.GRIGLIA, 1).replace('<tr><td>dato da scartare</td></tr>', f"""
        <tr class="master-detail-list-line" data-id="1">
        <td>determina</td><td>{testo}</td><td></td><td></td><td></td>
        <td><a href="{r.DASH}appalti">BDNCP</a></td>
        <td><a class="master-detail-list-link-a" href="{r.inv.BASE}/display/1?p_p_state=pop_up">atto</a></td></tr>""")
        self.atto = dettaglio(1).replace(OGGETTO, testo).replace("Beni confiscati", "determinazione").replace(
            "</table>", """<tr class="ap-dataAtto"><td>Data</td><td>28/11/2026</td></tr>
            <tr class="ap-numeroAtto"><td>Numero</td><td>7</td></tr></table>""")

    def acquisisci(self, riga, atto):
        return r.rileva("2026-12-21", Mock(side_effect=[r.inv.Pagina(riga), r.inv.Pagina(atto)]))

    def test_solo_estremi(self):
        dati = self.acquisisci(self.riga, self.atto)
        self.assertNotIn("scartare", json.dumps(dati))
        self.assertEqual(dati["atti"][0]["pubblicazione"], "2026-11-30")
        self.assertEqual(dati["atti"][0]["cig"], "B000000001")

    def test_ambiguita(self):
        for riga, atto in [
            (self.riga.replace("B000000001", "B000000001 CIG B111111111"), self.atto),
            (self.riga.replace(r.DASH, "https://example.org/"), self.atto),
            (self.riga, self.atto.replace("B000000001", "B000000002")),
            (self.riga, self.atto.replace("28/11", "03/12")),
        ]:
            with self.assertRaises(ValueError):
                self.acquisisci(riga, atto)
