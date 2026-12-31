import unittest

if __package__:
    from . import patrocini as p
else:
    import patrocini as p


class VerificaPatrocini(unittest.TestCase):
    testa = "REGISTRO GENERALE N. 12 del 11/12/2026\n"

    def test_pagine_distinte(self):
        p.verifica_pagine(self.testa + "\f2. impegnare euro 1.234,56", 123456, "12", "2026-12-11", "determina")
        p.verifica_pagine(self.testa + "2026 123456 voce 1.234,56", 123456, "12", "2026-12-11", "visto")

    def test_evita_associazioni_ambigue(self):
        for documento in [
            self.testa + "impegnare 1.234,56",
            self.testa + "\fimpegnare 1.234,55",
            self.testa + "\fimpegnare 1.234,56 e 1.234,56",
            self.testa.replace("12 del", "13 del") + "\fimpegnare 1.234,56",
        ]:
            with self.assertRaises(ValueError):
                p.verifica_pagine(documento, 123456, "12", "2026-12-11", "determina")

    def test_sostituzione_pdf(self):
        with self.assertRaises(ValueError):
            p.verifica_pdf(b"%PDF-1.4", {"sha256": "0"*64}, "12", "2026-12-11", "visto")
