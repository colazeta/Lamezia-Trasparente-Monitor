"""Schede sintetiche per controllare i confini dell'acquisizione."""
import json
import unittest
from unittest.mock import Mock

if __package__:
    from . import inventario as inv
    from .test_rileva import griglia
else:
    import inventario as inv
    from test_rileva import griglia


OGGETTO = "Elenco beni confiscati aggiornato a novembre 2026"
OGGI = "2026-12-13"


def indice(*codici):
    elenco = griglia(inv.GRIGLIA, len(codici))
    for codice in codici:
        riga = f"""<tr data-id="{codice}" class="master-detail-list-line">
            <td>Patrimonio immobiliare / Beni confiscati</td><td>{OGGETTO}</td>
            <td>30/11/2026<br>31/12/2031</td><td><a class="master-detail-list-link-a"
            href="{inv.BASE}/display/{codice}?p_p_state=pop_up"></a></td></tr>"""
        elenco = elenco.replace("<tr><td>dato da scartare</td></tr>", riga, 1)
    return elenco


def dettaglio(codice, n=0):
    campi = {"sottocategoria": "Beni confiscati", "oggetto": OGGETTO,
             "stato": "attivo", "dataPubblicazione": "30/11/2026 - 31/12/2031",
             "note": "non conservare", "numeroAllegati": n}
    righe = "".join(f'<tr class="ap-{k}"><td>{k}</td><td>{v}</td></tr>' for k, v in campi.items())
    return f'<html><table class="dettaglio-table" data-id-pubblicazione="{codice}">{righe}</table></html>'


class InventarioTest(unittest.TestCase):
    def test_due_pubblicazioni_una_edizione(self):
        pagine = [indice(2, 1), dettaglio(2), dettaglio(1, 3)]
        risultato = inv.rileva(OGGI, Mock(side_effect=map(inv.Pagina, pagine)))
        self.assertEqual(len(risultato["edizioni"]), 1)
        edizione = risultato["edizioni"][0]
        self.assertEqual(edizione["mese"], "2026-11")
        self.assertEqual([(s["id"], s["allegati"]) for s in edizione["schede"]], [("1", 3), ("2", 0)])
        self.assertNotIn("non conservare", json.dumps(risultato))

    def test_nessuna_richiesta_a_indirizzi_estranei(self):
        for gr in [indice(1).replace(inv.BASE + "/display/", "https://example.invalid/"),
                   indice(1).replace("/display/1", "/display/2"), indice(), indice(*range(1, 22))]:
            leggi = Mock(return_value=inv.Pagina(gr))
            with self.assertRaises(ValueError):
                inv.rileva(OGGI, leggi)
            leggi.assert_called_once_with(inv.GRIGLIA)

    def test_dettaglio_ambiguo_non_diventa_zero(self):
        for pagina in [dettaglio(2), dettaglio(1, ""), dettaglio(1, -1), dettaglio(1)[:-7],
                       dettaglio(1).replace("attivo", "ritirato"),
                       dettaglio(1).replace("novembre", "ottobre"),
                       dettaglio(1).replace("30/11/2026", "29/11/2026")]:
            with self.assertRaises(ValueError):
                inv.rileva(OGGI, Mock(side_effect=[inv.Pagina(indice(1)), inv.Pagina(pagina)]))

    def test_nessuna_edizione_futura_o_duplicata(self):
        for oggi, griglia_test in [("2026-11-29", indice(1)), (OGGI, indice(1, 1))]:
            with self.assertRaises(ValueError):
                inv.rileva(oggi, Mock(side_effect=[inv.Pagina(griglia_test), inv.Pagina(dettaglio(1))]))
