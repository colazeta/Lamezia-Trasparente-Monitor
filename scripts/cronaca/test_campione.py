"""Esempi inventati, senza richieste HTTP né dati di lettori o persone citate."""
from collections import Counter
import csv
from datetime import date
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import Mock, patch
from urllib.error import HTTPError, URLError

from archivi import FONTI, analizza, endpoint, mesi, ritenta, valuta
from campione import controlla, estrai, salva
from indicatori import minimo, rapporto, stime
from scoperta import traccia

AL = date(2026, 12, 20)
MESE = "2026-12"


def esempio(titolo, i=1):
    return dict(id=i, date="2026-12-10T12:00:00", link=f"https://{FONTI[0]}/prova-{i}/",
                title=dict(rendered=titolo), excerpt=dict(rendered="<p></p>"))


def esamina(titolo):
    r = esempio(titolo)
    return traccia(r, FONTI[0], MESE, 1, valuta(r, FONTI[0], MESE, AL))


class Scoperta(unittest.TestCase):
    def test_pilota(self):
        for titolo, canale in (
            ("Incendio a Lamezia", "base"),
            ("Automezzo in fiamme a Lamezia", "lessico"),
            ("Operazione &#8217;ndrangheta a Lamezia", "lessico"),
            ("Lite a Lamezia, interviene la Polizia", "lessico"),
            ("Lite politica a Lamezia", "esclusa"),
            ("Rogo a San Teodoro", "toponimo"),
            ("Incendio nell’area ex SIR", "toponimo"),
            ("Incendio a S. Eufemia", "toponimo"),
            ("Incendio a Santeufemia", "toponimo"),
            ("Furto in piazza Mazzini", "toponimo"),
            ("Furto a Tropea con supporto della GdF di Lamezia", "base"),
            ("Convegno a Lamezia sulla violenza di genere", "base"),
            ("Raffiche di vento a Lamezia", "base"),
            ("Scuola primaria, furto di materiale", "esclusa"),
            ("Rogo a Bella", "esclusa"),
            ("Rione Bella, mezzo in fiamme", "entrambi"),
            ("Lamezia, operaio caduto da un’impalcatura", "lessico"),
            ("Lamezia, autodemolizione in area demaniale, sequestro", "lessico"),
            ("Apre una nuova autodemolizione a Lamezia", "esclusa"),
        ):
            with self.subTest(titolo=titolo):
                self.assertEqual(esamina(titolo)["canale"], canale)

    def test_ruoli_e_cautele(self):
        self.assertIn("autorita", esamina("Furto a Tropea, GdF di Lamezia")["avvisi"])
        self.assertIn("riservatezza", esamina("Sambiase, furto con minore e civico")["avvisi"])
        self.assertIn("origine_incerta", esamina("Rogo a San Teodoro")["avvisi"])
        self.assertEqual(esamina("Furto in piazza Mazzini")["coda"], "verifica_luogo")
        self.assertEqual(esamina("Raffiche di vento a Lamezia")["coda"], "contesto")
        self.assertEqual(esamina("Lamezia, assoluzione per fatti del 2020")["coda"], "sviluppi")
        self.assertEqual(esamina("Lamezia, assoluzione per un fatto del 2025")["canale"], "esito")
        self.assertEqual(esamina("Arresto a Lamezia, luogo del fatto ignoto")["motivo"], "senza_tema")
        self.assertEqual(esamina("Furto fuori regione")["motivo"], "senza_luogo")
        r = esamina("Tre furti e due incendi a Lamezia, via Riservata")
        self.assertTrue({"url", "titolo", "estratto", "codici", "event_id", "geometry"}.isdisjoint(r))
        self.assertNotIn("riservata", json.dumps(r).lower())

    def test_supplemento_non_ricampiona(self):
        for titolo in ("Lamezia, area occupata abusivamente e sequestrata",
                       "Sequestro di terreno demaniale a Lamezia",
                       "Case popolari a Lamezia, intervento per evitare occupazioni"):
            r = esamina(titolo)
            self.assertEqual(r["canale"], "esclusa")
            self.assertTrue(r["supplemento"])
        self.assertFalse(esamina("Lamezia, bando alloggi e case popolari")["supplemento"])
        self.assertFalse(esamina("Terreno demaniale sequestrato a Tropea")["supplemento"])
        self.assertFalse(esamina("Lamezia, nuova cartuccia per stampante")["supplemento"])
        self.assertFalse(esamina("Lamezia, dibattito sui prodotti non a norma")["supplemento"])
        self.assertEqual(esamina("Sambiase, sequestro di una cartuccia calibro 12")["supplemento"],
                         "verifica_munizione")
        self.assertEqual(esamina("S. Eufemia, reflui fognari nel torrente")["supplemento"],
                         "verifica_reflui")
        self.assertEqual(esamina("Lamezia, sequestrati prodotti non sicuri")["coda"], "contesto")

    def test_esclusi_validi_non_contano_come_selezioni(self):
        righe = [esempio("Lamezia, in fiamme"), esempio("Risultati sportivi", 2),
                 esempio("Lamezia, furto", 3), esempio("Lamezia, furto", 3), {}]
        raccolta = []
        info, base = analizza(FONTI[0], MESE, AL,
                              lambda *_: dict(total=5, pages=1, rows=righe),
                              osserva=lambda *args: raccolta.append(traccia(*args)))
        self.assertEqual((info["lette"], info["selezionate"], len(base)), (3, 1, 1))
        self.assertEqual(info["stato"], "parziale")
        self.assertEqual([r["canale"] for r in raccolta], ["lessico", "esclusa", "base"])

    def test_sospensione_e_data_limite(self):
        self.assertIn("before=2026-12-21", endpoint(FONTI[0], MESE, 1, fino=AL))
        self.assertIn("before=2026-12-01", endpoint(FONTI[0], "2026-11", 1, fino=AL))
        for status in (403, 429):
            def leggi(*_):
                raise HTTPError("", status, "", {}, None)
            v, _ = analizza(FONTI[0], MESE, AL, leggi)
            self.assertEqual((v["stato"], v["errori"]), ("parziale", [f"HTTP_{status}"]))

    @patch("archivi.time.sleep")
    def test_solo_errori_transitori(self, pausa):
        for errore in (TimeoutError(), URLError(TimeoutError()), HTTPError("", 503, "", {}, None)):
            lettura = Mock(side_effect=[errore, "pagina"])
            self.assertEqual(ritenta(lettura), "pagina")
            self.assertEqual(lettura.call_count, 2)
        for stato in (401, 403, 429, 503):
            headers = {"Retry-After": "100"} if stato == 503 else {}
            lettura = Mock(side_effect=HTTPError("", stato, "", headers, None))
            with self.assertRaises(HTTPError):
                ritenta(lettura)
            self.assertEqual(lettura.call_count, 1)
        lettura = Mock(side_effect=URLError("host non disponibile"))
        with self.assertRaises(URLError):
            ritenta(lettura)
        self.assertEqual(lettura.call_count, 1)
        self.assertEqual(pausa.call_count, 3)


class Campione(unittest.TestCase):
    def setUp(self):
        self.righe, self.finestre = [], []
        for h in FONTI:
            for m in mesi(AL):
                n = 300 if m.endswith("-01") else 0
                self.finestre.append(dict(testata=h, mese=m, attese=n, lette=n,
                                          selezionate=40 if n else 0, errori=[],
                                          stato="riscontro" if n else "vuoto"))
                for i in range(n):
                    k = int(m[:4]) * 1000 + i
                    self.righe.append(dict(testata=h, mese=m, pubblicata=m+"-01",
                                           id_post=k, chiave=f"{h}-{k}", supplemento="",
                                           canale="base" if i < 40 else "esclusa",
                                           motivo="senza_luogo" if i % 2 else "senza_tema"))

    def test_quote_pesi_e_ordine_cieco(self):
        blocco = self.righe[:300]
        self.assertEqual(list(estrai(blocco)), list(estrai(reversed(blocco))))
        with TemporaryDirectory() as td:
            out = Path(td) / "privato"
            self.assertEqual(salva(out, self.righe, self.finestre, AL), 1280)
            def apri(nome):
                with (out / nome).open() as f:
                    return list(csv.DictReader(f))
            righe = apri("campione.csv")
            self.assertEqual(Counter(r["gruppo"] for r in righe), {"P": 240, "E": 800, "D": 240})
            self.assertEqual(len({r["chiave"] for r in righe}), 1280)
            for r in righe:
                if r["gruppo"] == "D":
                    self.assertEqual(r["peso"], "")
                else:
                    self.assertAlmostEqual(float(r["peso"]), int(r["N"])/int(r["n"]))
            a, b = apri("lettura_A.csv"), apri("lettura_B.csv")
            self.assertEqual((len(a), len(b)), (1280, 256))
            self.assertTrue({r["id_cieco"] for r in b} < {r["id_cieco"] for r in a})
            self.assertFalse({"gruppo", "seconda", "canale", "peso", "motivo_filtro"} & set(a[0]))
            with self.assertRaises(FileExistsError):
                salva(out, self.righe, self.finestre, AL)

    def test_stop_per_duplicati_o_lacune(self):
        with self.assertRaises(ValueError):
            controlla(self.righe, self.finestre[:-1], AL)
        with self.assertRaises(ValueError):
            controlla(self.righe + [self.righe[0]], self.finestre, AL)
        with self.assertRaises(ValueError):
            list(estrai(self.righe[:159]))
        self.finestre[0]["stato"] = "parziale"
        with TemporaryDirectory() as td:
            out = Path(td) / "audit"
            with self.assertRaises(ValueError):
                salva(out, self.righe, self.finestre, AL)
            self.assertEqual(list(out.iterdir()), [out / "copertura.json"])

    def test_incertezza_e_diagnostici(self):
        x = stime([(100, ["Y", "U"]), (200, ["N", "N"])])
        self.assertAlmostEqual(x["quota_Y"], 1/6)
        self.assertAlmostEqual(x["quota_Y_se_ogni_U_utile"], 1/3)
        self.assertEqual(minimo(10, 10, 4, .025), 4)
        self.assertEqual(minimo(10, 2, 0, .025), 0)
        self.assertGreater(stime([(1000, ["N"] * 100)])["intervallo_95_quota_Y"][1], 0)

    def test_confronto_solo_su_coppie_complete(self):
        dati = [dict(gruppo=k, testata="test", pubblicata="2025-01-01", id_post=i,
                     id_cieco=k, N=5, n=1, seconda="True", esito=e)
                for i, (k, e) in enumerate(zip("PED", "YNU"))]
        risultato = rapporto(dati, dati, dati[::-1])
        self.assertEqual(risultato["accordo"]["kappa"], 1)
        self.assertNotIn("D", risultato)
        self.assertEqual(risultato["conteggi"]["D"]["U"], 1)
        self.assertNotIn("accordo", rapporto(dati, dati))
        with self.assertRaises(ValueError):
            rapporto(dati, dati[:-1])
        with self.assertRaises(ValueError):
            rapporto(dati, dati, dati + dati[:1])
        with self.assertRaises(ValueError):
            rapporto(dati, dati, [{**r, "esito": ""} for r in dati])
