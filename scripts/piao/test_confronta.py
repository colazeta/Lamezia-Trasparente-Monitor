import unittest

from confronta import chiave, confronta, mappa, registro


class Confronto(unittest.TestCase):
    def test_occorrenze_non_cartesiane(self):
        k = chiave("A", "ARG - D) Contratti", "Una  gara")
        righe = [["UFFICIO", "Area di rischio", "Processo", "Evento rischioso"],
                 ["A", "ARG - D) Contratti", "Una gara", "Evento"]]
        dati, sx, dx = confronta([(k, "ALTO"), (k, "MEDIO")], list(registro(righe)))
        self.assertEqual(dati[0]["comuni"], 1)
        self.assertEqual(sx[k], 1)
        self.assertFalse(dx)

    def test_stesso_nome_non_basta(self):
        k = chiave("Ufficio A", "ARG - A) Personale", "Nomina")
        alt = chiave("Ufficio B", "ARG - A) Personale", "Nomina")
        dati, sx, dx = confronta([(k, "BASSO")], [alt])
        self.assertEqual(dati[0]["comuni"], 0)
        self.assertEqual((sx[k], dx[alt]), (1, 1))

    def test_area_vuota_non_imputata(self):
        rows = [["UFFICIO: A"], ["PROCESSO NUMERO: 11 Una gara"],
                ["AREA DI RISCHIO:"], ["VALUTAZIONE INTERO PROCESSO:MEDIO"]]
        self.assertEqual(list(mappa(rows)), [(("A", "", "Una gara"), "MEDIO")])
        with self.assertRaises(ValueError):
            list(mappa(rows[:-1]))
