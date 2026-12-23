import copy
from datetime import datetime, timezone
import io
import json
from contextlib import redirect_stdout
from pathlib import Path
import tempfile
import unittest

import redazione
from redazione import (bozza_da, candidati, chiave, componi, lista, luoghi_ammessi, particolari, raggruppa,
                       riepilogo, schede_simili, testate, uuid7)
from registro import DATI, EDIZIONE

ADESSO = datetime.now(timezone.utc)
RACCORDO = json.loads((DATI / "cronacaLuoghi.json").read_text(encoding="utf-8"))
# Le prove usano poche schede di gennaio e febbraio 2026, così le nuove edizioni non le influenzano.
POCHE = dict(EDIZIONE, schede=EDIZIONE["schede"][:4])
LUOGHI = {s["evento"]["event_id"]: RACCORDO[s["evento"]["event_id"]] for s in POCHE["schede"]}
A = "https://www.lameziaterme.it/esempio-vetrina-infranta-edicola/"
B = "https://www.corrieredilamezia.it/2026/12/20/vetrina-infranta-edicola-lamezia/"
BOZZA = dict(titolo="Vetrina infranta in un’edicola", descrizione="Le cronache riferiscono danni alla vetrina di un’edicola.",
             dal="2026-12-20", voci=["I01"], luogo="gorizia", riservatezza_verificata=True,
             fonti=[dict(url=A, pubblicata="2026-12-20"), dict(url=B, pubblicata="2026-12-21")])


def prova(**modifiche):
    return componi({**copy.deepcopy(BOZZA), **modifiche}, POCHE, LUOGHI, ADESSO)


class Schede(unittest.TestCase):
    def test_compila_una_scheda_valida_senza_toccare_l_archivio(self):
        prima = json.dumps(POCHE)
        nuova, luoghi, scheda = prova()
        self.assertEqual(json.dumps(POCHE), prima)
        self.assertEqual(len(nuova["schede"]), len(POCHE["schede"]) + 1)
        self.assertEqual(luoghi[scheda["evento"]["event_id"]], "gorizia")
        self.assertEqual(scheda["evento"]["temporal"], dict(start="2026-12-20", precision="exact_date"))
        self.assertEqual(uuid7()[14], "7")

    def test_un_errore_elenca_tutte_le_mancanze(self):
        with self.assertRaises(ValueError) as caso:
            prova(voci=["ZZ9"], luogo="altrove", riservatezza_verificata=False, sviluppi="Un arresto.",
                  descrizione="Fermato un 42enne residente al civico 12.", fonti=BOZZA["fonti"][:1])
        for atteso in ("fuori catalogo", "luogo sconosciuto", "riservatezza_verificata", "fase", "età", "civico",
                       "due testate"):
            self.assertIn(atteso, str(caso.exception))

    def test_date_e_fonti_incoerenti(self):
        for modifiche in (dict(dal="2024-12-31"), dict(dal="2999-12-23"), dict(al="2026-12-20"), dict(dal="ieri"),
                          dict(fonti=[BOZZA["fonti"][0], dict(url=B + "?utm=1", pubblicata="2026-12-21")]),
                          dict(fonti=[BOZZA["fonti"][0], dict(url="https://altra.test/x", pubblicata="2026-12-21")]),
                          dict(fonti=[BOZZA["fonti"][0], dict(url=B, pubblicata="2026-12-19")])):
            with self.subTest(modifiche=modifiche), self.assertRaises(ValueError):
                prova(**modifiche)

    def test_un_possibile_doppione_richiede_una_scelta_esplicita(self):
        nuova, luoghi, prima = prova()
        altra = {**copy.deepcopy(BOZZA), "titolo": "Danni a un’edicola", "dal": "2026-12-21",
                 "fonti": [dict(url=A + "seguito/", pubblicata="2026-12-21"), dict(url=B + "seguito/", pubblicata="2026-12-21")]}
        with self.assertRaisesRegex(ValueError, "possibile doppione"):
            componi(altra, nuova, luoghi, ADESSO)
        altra["distinta_da"] = [prima["evento"]["event_id"]]
        self.assertEqual(len(componi(altra, nuova, luoghi, ADESSO)[0]["schede"]), len(nuova["schede"]) + 1)

    def test_aggiornare_conserva_identita_e_fonti(self):
        for scheda in EDIZIONE["schede"][::4]:
            e = scheda["evento"]
            bozza = bozza_da(scheda, RACCORDO[e["event_id"]])
            with self.assertRaisesRegex(ValueError, "riservatezza_verificata"):
                componi(bozza, EDIZIONE, RACCORDO, ADESSO)
            bozza["riservatezza_verificata"] = True
            bozza["distinta_da"] = [s["evento"]["event_id"] for s in EDIZIONE["schede"]]
            nuova, luoghi, rifatta = componi(bozza, EDIZIONE, RACCORDO, ADESSO)
            self.assertEqual({**rifatta["evento"], "updated_at": e["updated_at"]}, e)
            self.assertEqual({**rifatta, "evento": e}, scheda)
            self.assertEqual((len(nuova["schede"]), luoghi), (len(EDIZIONE["schede"]), RACCORDO))

    def test_testi_pubblicati_senza_particolari_personali(self):
        for scheda in EDIZIONE["schede"]:
            e = scheda["evento"]
            for campo in ("title", "summary", "procedural_summary"):
                self.assertEqual(particolari(e.get(campo) or ""), [], e["title"])
        for testo in ("un 42enne", "un uomo di 42 anni", "i coniugi A. B.", "al civico 7", "auto AB 123 CD"):
            self.assertTrue(particolari(testo), testo)
        self.assertEqual(particolari("condanna di 13 anni in primo grado, Statale 280"), [])

    def test_elenchi_letti_dal_sito(self):
        self.assertGreaterEqual(len(testate()), 11)
        self.assertLessEqual(set(RACCORDO.values()), set(luoghi_ammessi()))


class Coda(unittest.TestCase):
    citata = EDIZIONE["schede"][0]["evento"]["sources"][0]["url"]

    def rss(self, *url):
        return dict(da_verificare=[dict(url=u, pubblicata="2026-12-20", gia_citata=False, suggerimenti=["I01"]) for u in url])

    def test_esclude_citate_e_scartate_e_unisce_i_canali(self):
        archivio = [dict(chiave=chiave(A), testata="www.lameziaterme.it", pubblicata="2026-12-20", gia_citata=False,
                         id_post=7, codici=["I01"], confronti=[])]
        righe = candidati(self.rss(A, B, self.citata), archivio, None, {chiave(B): {}})
        self.assertEqual([r["url"] for r in righe], [A])
        self.assertEqual(candidati(None, archivio)[0]["url"], "https://www.lameziaterme.it/?p=7")

    def test_raggruppa_testate_diverse_e_le_mette_per_prime(self):
        sola = "https://www.lameziaterme.it/albero-caduto-strada-provinciale/"
        righe = candidati(self.rss(sola, A, B))
        gruppi = raggruppa(righe)
        self.assertEqual([len(g) for g in gruppi], [2, 1])
        testo = lista(righe)
        self.assertLess(testo.index("Più testate"), testo.index("Una sola testata"))
        self.assertIn(B, testo)

    def test_segnala_uno_sviluppo_su_una_scheda_esistente(self):
        giuste = altre = 0
        for scheda in EDIZIONE["schede"]:
            for f in scheda["evento"]["sources"]:
                trovate = schede_simili([dict(url=f["url"], data=f["published_at"],
                                              parole=redazione.parole(redazione.urlsplit(f["url"]).path))])
                if trovate:
                    citano = [s["evento"]["event_id"] for s in EDIZIONE["schede"]
                              if f["url"] in {x["url"] for x in s["evento"]["sources"]}]
                    giuste, altre = giuste + (trovate[0][3] in citano), altre + (trovate[0][3] not in citano)
        # Controllo interno sulle fonti già lette, non una stima su notizie nuove.
        self.assertGreater(giuste, 5 * altre)

    def test_la_lista_non_finisce_nel_repository(self):
        with self.assertRaisesRegex(ValueError, "esterno al progetto"):
            redazione.main(["coda", "--out", str(DATI / "lista.md")])

    def test_scarti(self):
        with tempfile.TemporaryDirectory() as cartella:
            prima, redazione.SCARTI = redazione.SCARTI, Path(cartella) / "scarti.json"
            try:
                redazione.SCARTI.write_text("{}")
                with redirect_stdout(io.StringIO()):
                    redazione.main(["scarta", A, "--motivo", "altro-comune"])
                salvati = json.loads(redazione.SCARTI.read_text())
                self.assertEqual(list(salvati), [chiave(A)])
                self.assertNotIn("lameziaterme", redazione.SCARTI.read_text())
                for errata in ("cand_abc", "http://x.test/a", A + "?p=1"):
                    with self.assertRaises(ValueError):
                        redazione.main(["scarta", errata, "--motivo", "altro-comune"])
            finally:
                redazione.SCARTI = prima


class Riepilogo(unittest.TestCase):
    def test_conta_senza_rivelare_collegamenti(self):
        voci = [dict(chiave=chiave(u), testata="www.lameziaterme.it", pubblicata=g, gia_citata=c)
                for u, g, c in ((A, "2026-12-20", False), (A + "b/", "2026-12-19", True), (A + "c/", "2026-12-21", False))]
        testo = riepilogo(dict(canali={"www.lameziaterme.it": "ok", "cityonelamezia.it": "TimeoutError"}, da_verificare=voci),
                          scarti={chiave(A + "c/"): {}})
        self.assertIn("**1 pubblicazione da leggere.**", testo)
        self.assertIn("20/12/2026", testo)
        self.assertIn("Copertura incompleta: cityonelamezia.it", testo)
        for vietato in ("https://", "cand_", "vetrina"):
            self.assertNotIn(vietato, testo)

    def test_archivi_parziali_e_assenza_di_esiti(self):
        spoglio = dict(verifiche=[dict(testata="cityonelamezia.it", mese="2026-12", lette=0, stato="parziale",
                                       errori=["HTTP_503"])])
        self.assertIn("incompleto (HTTP_503)", riepilogo(archivi=[], spoglio=spoglio))
        self.assertIn("Nessun esito", riepilogo())


if __name__ == "__main__":
    unittest.main()
