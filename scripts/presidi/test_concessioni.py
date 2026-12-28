import unittest

if __package__:
    from . import concessioni as c
else:
    import concessioni as c


def pagina(extra="", url=c.URL, **varianti):
    righe = "".join(
        f'<tr class="{k}"><td>Etichetta</td><td>{v}</td></tr>'
        for k, v in {**c.CAMPI, **varianti}.items()
    )
    return c.Estremi(f'<html><link rel="canonical" href="{url}"><table>{righe}{extra}</table></html>')


RIGA = {"kind": "determina", "number": "2026/4105", "act": c.ATTO}


class Concessioni(unittest.TestCase):
    def test_solo_estremi(self):
        p = pagina('<tr class="be-beneficiario"><td>Campo escluso</td><td>ESCLUSO</td></tr>')
        c.verifica(p, [RIGA])
        self.assertEqual(p.campi, c.CAMPI)
        self.assertNotIn("ESCLUSO", repr(vars(p)))

    def test_non_conferma_metadati_cambiati(self):
        for p in (pagina(url=c.GRIGLIA), pagina(**{"be-numeroAllegati": "1"}),
                  pagina(**{"be-dataAtto": "15/12/2026"}), pagina(**{"be-stato": "revocato"})):
            with self.assertRaises(ValueError):
                c.verifica(p, [RIGA])
        with self.assertRaises(ValueError):
            pagina('<tr class="be-numero"><td>Numero</td><td>2043</td></tr>')

    def test_assenza_ambiguita_e_anno_diverso(self):
        for righe in ([], [RIGA, RIGA], [dict(RIGA, kind="delibera")],
                      [dict(RIGA, number="2025/4105")],
                      [dict(RIGA, act=dict(c.ATTO, date="2025-12-14"))]):
            with self.assertRaises(ValueError):
                c.verifica(pagina(), righe)
