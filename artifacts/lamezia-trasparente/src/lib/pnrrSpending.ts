import type { PnrrViewProject } from "@/data/lameziaPnrr";
import type { ContractReferences } from "./contractIndex";
import {
  isCancelled,
  type Journeys,
  type JourneyEvent,
} from "./contractJourney";
import { awardTotals } from "./contractProcess";

// Individually identified decisions, never an estimate of cumulative expenditure.
// Amounts include VAT. Dates refer to publication or entry in the general register.
export const nikeSurveyLiquidation = {
  cup: "C86F24000150006",
  date: "2026-12-11",
  title: "Asilo nido Nike",
  scope: "Indagini e rilievi per la progettazione · CIG B4A8CE6CE1",
  amount: 5490,
  source: "Albo 2026/4080 · Registro generale 2011/2026",
  url: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292547?p_p_state=pop_up",
} as const;

export const pnrrLiquidations = [
  nikeSurveyLiquidation,
  {
    cup: "C81B21003550001",
    date: "2026-12-10",
    title: "San Pietro Lametino · Infrastrutture e aree verdi",
    scope:
      "Secondo stato di avanzamento delle infrastrutture e primo delle aree verdi",
    amount: 64816.16,
    source: "Albo 2026/4043 · Determina 1999",
    url: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/291879?p_p_state=pop_up",
  },
  {
    cup: "C86F24000150006",
    date: "2026-05-19",
    title: "Asilo nido Nike",
    scope: "Primo stato di avanzamento dei lavori",
    amount: 117580.1,
    source: "Registro generale 747/2026 · Pagina 6",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-nike/lavori-relativi-all-intervento-di-realizzazione-asilo-nido-nike-liquidazione-sal-n-1-atto-n-78-del-18-05-2026.pdf#page=6",
  },
  {
    cup: "C81B21003510001",
    date: "2025-07-30",
    title: "Riqualificazione del quartiere Anzaro",
    scope: "Anticipo contrattuale",
    amount: 941483.69,
    source: "Registro generale 1336/2025 · Pagina 6",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/pinqua/2390-anzaro/copia_attoesecutivo_n_1336_prop_2025_2213_1.pdf#page=6",
  },
  {
    cup: "C83I22000170006",
    date: "2026-07-16",
    title: "Stadio Rocco Riga",
    scope: "Stato finale dei lavori e svincolo delle ritenute",
    amount: 51909.88,
    source: "Registro generale 1129/2026 · Pagina 6",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/dd-approvazione-e-liquidazione-sato-finale-lavori.pdf#page=6",
  },
  {
    cup: "C81B21003550001",
    date: "2026-06-22",
    title: "San Pietro Lametino · Riqualificazione del centro storico",
    scope: "Parco · quarto stato di avanzamento del primo stralcio",
    amount: 540606.4,
    source: "Registro generale 969/2026 · P7M · Pagina 7",
    url: "https://comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/pinqua/2387-san-pietro-lametino/20-attoesecutivo_n_969_prop_2026_1729_1-pdf.pdf.p7m",
  },
  {
    cup: "C86F24000150006",
    date: "2026-05-26",
    title: "Asilo nido Nike",
    scope: "Progettazione dell’asilo",
    amount: 173178.41,
    source: "Registro generale 790/2026 · Pagina 6",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-nike/liquidazione-dei-servizi-di-progettazione-intervento-asilo-nido-nike-atto-n-82-del-25-05-2026.pdf#page=6",
  },
  {
    cup: "C86F24000180006",
    date: "2026-05-19",
    title: "Asilo nido Estia",
    scope: "Primo stato di avanzamento dei lavori",
    amount: 148509.75,
    source: "Registro generale 746/2026 · Pagina 9",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-estia/liquidazione-sal-1-atto-n-74-del-14-05-2026.pdf#page=9",
  },
  {
    cup: "C83I22000170006",
    date: "2026-04-27",
    title: "Stadio Rocco Riga",
    scope: "Saldo per direzione lavori e coordinamento della sicurezza",
    amount: 20920.24,
    source: "Registro generale 629/2026 · Pagina 5",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/dd-incarico-tecnico-di-direttore-dei-lavori-cse-liquidazione-saldo.pdf#page=5",
  },
  {
    cup: "C86F24000180006",
    date: "2026-04-24",
    title: "Asilo nido Estia",
    scope: "Progettazione dell’asilo",
    amount: 175356.67,
    source: "Registro generale 617/2026 · Pagina 8",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-estia/liquidazione-progettazione-atto-n-59-del-21-04-2026.pdf#page=8",
  },
  {
    cup: "C81B21003550001",
    date: "2026-04-17",
    title: "San Pietro Lametino · Riqualificazione del centro storico",
    scope: "Parco · terzo stato di avanzamento del primo stralcio",
    amount: 553148.0,
    source: "Registro generale 578/2026 · P7M · Pagina 7",
    url: "https://comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/pinqua/2387-san-pietro-lametino/17-attoesecutivo_n_578_prop_2026_1047_1-pdf.pdf.p7m",
  },
  {
    cup: "C83I22000170006",
    date: "2026-04-16",
    title: "Stadio Rocco Riga",
    scope: "Quarto stato di avanzamento dei lavori",
    amount: 220616.0,
    source: "Registro generale 574/2026 · Pagina 5",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/dd-approvazione-e-liquidazione-iv-sal.pdf#page=5",
  },
  {
    cup: "C86F24000180006",
    date: "2026-04-08",
    title: "Asilo nido Estia",
    scope: "Rimozione della linea del gas",
    amount: 3432.23,
    source: "Registro generale 516/2026 · Pagina 8",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-estia/liquidazione-servizio-di-rimozione-linea-gas-atto-n-40-del-02-04-2026.pdf#page=8",
  },
  {
    cup: "C86F24000150006",
    date: "2026-04-02",
    title: "Asilo nido Nike",
    scope: "Rimozione della linea del gas · CIG B86BF75EDD",
    amount: 3432.23,
    source: "Registro generale 507/2026 · Pagina 7",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-nike/liquidazione-servizio-di-rimozione-linea-gas-atto-n-39-del-01-04-2026.pdf#page=7",
  },
  {
    cup: "C86F24000150006",
    date: "2026-04-02",
    title: "Asilo nido Nike",
    scope: "Rimozione della linea del gas · CIG B86BDBA14E",
    amount: 3432.23,
    source: "Registro generale 506/2026 · Pagina 7",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-nike/liquidazione-servizio-di-rimozione-linea-gas-atto-n-38-del-01-04-2026.pdf#page=7",
  },
  {
    cup: "C81B21003550001",
    date: "2026-03-31",
    title: "San Pietro Lametino · Riqualificazione del centro storico",
    scope: "Scuola · secondo stato di avanzamento del secondo stralcio",
    amount: 140153.6,
    source: "Registro generale 487/2026 · P7M · Pagina 7",
    url: "https://comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/pinqua/2387-san-pietro-lametino/16-attoesecutivo_n_487_prop_2026_881_1-pdf.pdf.p7m",
  },
  {
    cup: "C83I22000170006",
    date: "2026-03-31",
    title: "Stadio Rocco Riga",
    scope: "Secondo acconto per il servizio di collaudo",
    amount: 7612.8,
    source: "Registro generale 479/2026 · Pagina 4",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/rriga/sito-pnrr-riga-08-04-2026/dd-servizi-professionali-afferenti-il-collaudo-liquidazione-2-acconto.pdf#page=4",
  },
  {
    cup: "C85E24000220006",
    date: "2026-03-25",
    title: "Mensa scolastica Ardito – Don Bosco",
    scope: "Secondo stato di avanzamento dei lavori",
    amount: 95101.6,
    source: "Registro generale 417/2026 · Pagina 5",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/dd-approvazione-e-liquidazione-2-sal.pdf#page=5",
  },
  {
    cup: "C85E24000220006",
    date: "2026-03-17",
    title: "Mensa scolastica Ardito – Don Bosco",
    scope: "Primo stato di avanzamento dei lavori",
    amount: 126183.2,
    source: "Registro generale 380/2026 · Pagina 6",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/dd-approvazione-e-liquidazione-1-sal.pdf#page=6",
  },
  {
    cup: "C88C22000350006",
    date: "2026-03-12",
    title: "Stadio G. Renda · Tribune e impianti",
    scope: "Quarto stato di avanzamento dei lavori",
    amount: 261439.75,
    source: "Registro generale 369/2026 · Pagina 5",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/dd-approvazione-e-liquidazione-4-sal.pdf#page=5",
  },
  {
    cup: "C83I22000170006",
    date: "2026-03-02",
    title: "Stadio Rocco Riga",
    scope: "Terzo stato di avanzamento dei lavori",
    amount: 165754.6,
    source: "Registro generale 301/2026 · Pagina 5",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/rriga/sito-pnrr-riga-08-04-2026/dd-approvazione-e-liquidazione-3-sal.pdf#page=5",
  },
  {
    cup: "C81B21003550001",
    date: "2026-01-30",
    title: "San Pietro Lametino · Riqualificazione del centro storico",
    scope: "Parco · secondo stato di avanzamento",
    amount: 491037.8,
    source: "Registro generale 111/2026 · P7M · Pagina 7",
    url: "https://comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/pinqua/2387-san-pietro-lametino/14-determina_n_13_prop_2026_262_2-pdf.pdf.p7m",
  },
  {
    cup: "C88C22000350006",
    date: "2025-12-15",
    title: "Stadio G. Renda · Tribune e impianti",
    scope: "Terzo stato di avanzamento dei lavori",
    amount: 137287.01,
    source: "Registro generale 2167/2025 · Pagina 4",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/dd-approvazione-e-liquidazione-3-sal.pdf#page=4",
  },
  {
    cup: "C81B21003550001",
    date: "2025-10-23",
    title: "San Pietro Lametino · Riqualificazione del centro storico",
    scope: "Anticipo contrattuale sui lavori",
    amount: 1062830.99,
    source: "Registro generale 1791/2025 · Pagina 7",
    url: "https://comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/pinqua/2387-san-pietro-lametino/09-copia-atto-esecutivo-n-1791-del-23-10-2025.pdf#page=7",
  },
  {
    cup: "C87H21000530001",
    date: "2025-10-15",
    title: "San Teodoro · Alloggi parcheggio, lotto 3",
    scope: "Anticipo sui servizi tecnici · fattura 09/2025",
    amount: 9760.0,
    source: "Registro generale 1766/2025 · Pagina 6",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/pinqua/2396-san-teodoro-lotto-3/copia_attoesecutivo_n_1766_prop_2025_3076_1.pdf#page=6",
  },
  {
    cup: "C87H21000530001",
    date: "2025-10-09",
    title: "San Teodoro · Alloggi parcheggio, lotto 3",
    scope: "Anticipo sui servizi tecnici · fattura FPA 4/25",
    amount: 3891.79,
    source: "Registro generale 1734/2025 · Pagina 6",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/pinqua/2396-san-teodoro-lotto-3/copia_attoesecutivo_n_1734_prop_2025_3026_2.pdf#page=6",
  },
  {
    cup: "C86F24000180006",
    date: "2025-09-15",
    title: "Asilo nido Estia",
    scope: "Anticipo contrattuale sui lavori",
    amount: 176954.36,
    source: "Registro generale 1631/2025 · Pagina 7",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/realizzazione-asilo-nido-estia/liquidazione-anticipazione-lavori-attoesecutivo_n_1631_prop_2025_2806_1.pdf#page=7",
  },
  {
    cup: "C85E22000130006",
    date: "2025-09-04",
    title: "Nido d’infanzia Ligea",
    scope: "Secondo stato di avanzamento dei lavori",
    amount: 216735.2,
    source: "Registro generale 1546/2025 · Pagina 5",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/intervento-di-realizzazione-asilo-dinfanzia-ligea/copia_attoesecutivo_n_1546_prop_2025_2616_1.pdf#page=5",
  },
  {
    cup: "C83I22000170006",
    date: "2025-08-18",
    title: "Stadio Rocco Riga",
    scope: "Secondo stato di avanzamento dei lavori",
    amount: 164745.9,
    source: "Registro generale 1474/2025 · Pagina 4",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/rriga/dd-approvazione-e-liquidazione-2-sal.pdf#page=4",
  },
  {
    cup: "C85E22000130006",
    date: "2025-08-07",
    title: "Nido d’infanzia Ligea",
    scope: "Progettazione esecutiva",
    amount: 58264.7,
    source: "Registro generale 1414/2025 · Pagina 7",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/intervento-di-realizzazione-asilo-dinfanzia-ligea/attoesecutivo_n_1414_prop_2025_2419_2.pdf#page=7",
  },
  {
    cup: "C85E24000220006",
    date: "2025-08-07",
    title: "Mensa scolastica Ardito – Don Bosco",
    scope: "Anticipo sui lavori e saldo della progettazione esecutiva",
    amount: 106819.89,
    source: "Registro generale 1413/2025 · Pagina 6",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr-mensa/dd-n-297-del-25-07-2025-liquidazione-anticipo-oe.pdf#page=6",
  },
  {
    cup: "C83I22000170006",
    date: "2025-07-08",
    title: "Stadio Rocco Riga",
    scope: "Primo stato di avanzamento dei lavori",
    amount: 108834.0,
    source: "Registro generale 1148/2025 · Pagina 4",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/stadio-riga/dd-liquidazione-1-sal-oe.pdf#page=4",
  },
  {
    cup: "C86F24000150006",
    date: "2025-07-08",
    title: "Asilo nido Nike",
    scope: "Anticipo contrattuale sui lavori",
    amount: 173925.62,
    source: "Registro generale 1137/2025 · Pagina 6",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/realizzazione-asilo-nido-nike/copia_attoesecutivo_n_1137_prop_2025_2053_1.pdf#page=6",
  },
  {
    cup: "C88C22000350006",
    date: "2025-05-23",
    title: "Stadio G. Renda · Tribune e impianti",
    scope: "Secondo stato di avanzamento dei lavori",
    amount: 126523.68,
    source: "Registro generale 817/2025 · Pagina 4",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/grenda/dd-approvazione-e-liquidazione-2-sal.pdf#page=4",
  },
  {
    cup: "C88I21000370001",
    date: "2025-05-19",
    title: "Rigenerazione urbana · Servizi sociali, culturali e sportivi",
    scope: "Anticipo contrattuale sui lavori",
    amount: 1490919.72,
    source: "Registro generale 763/2025 · Pagina 10",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/miglioramento-della-qualit-del-decoro-urbano-e-del-tessuto-sociale-e-amb-anche-mediante-interventi-di-ristrutt-di-edilizia-immobili-con-riferimento-allo-sviluppo-dei-servizi-sociali-culturali-e-sportivi/19-liquidazione-anticipazione-contrattuale-attoesecutivo_n_763_prop_2025_1399_2.pdf#page=10",
  },
  {
    cup: "C81B21003450001",
    date: "2025-03-28",
    title: "San Teodoro · Parco urbano, lotto 4",
    scope: "Rilievo topografico con tecnologia LiDAR",
    amount: 5612.0,
    source: "Registro generale 441/2025 · Pagina 7",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/pinqua/2401-aree-verdi-lotto-4/copia_attoesecutivo_n_441_prop_2025_838_1.pdf#page=7",
  },
  {
    cup: "C88I21000370001",
    date: "2025-03-28",
    title: "Rigenerazione urbana · Servizi sociali, culturali e sportivi",
    scope: "Verifica del progetto esecutivo",
    amount: 63444.01,
    source: "Registro generale 423/2025 · Pagina 6",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/miglioramento-della-qualit-del-decoro-urbano-e-del-tessuto-sociale-e-amb-anche-mediante-interventi-di-ristrutt-di-edilizia-immobili-con-riferimento-allo-sviluppo-dei-servizi-sociali-culturali-e-sportivi/17-liquidazione-servizio-verifica-progetto-esecutivo-cup-c88i2100037000-attoesecutivo_n_423_prop_2025_793_1.pdf#page=6",
  },
  {
    cup: "C88I21000370001",
    date: "2025-02-03",
    title: "Rigenerazione urbana · Servizi sociali, culturali e sportivi",
    scope: "Verifica del progetto definitivo",
    amount: 63444.03,
    source: "Registro generale 144/2025 · Pagina 6",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/miglioramento-della-qualit-del-decoro-urbano-e-del-tessuto-sociale-e-amb-anche-mediante-interventi-di-ristrutt-di-edilizia-immobili-con-riferimento-allo-sviluppo-dei-servizi-sociali-culturali-e-sportivi/15-liquidazione-servizio-di-verifica-progetto-definitivo-attoesecutivo_n_144_prop_2025_279_1.pdf#page=6",
  },
  {
    cup: "C88C22000350006",
    date: "2024-12-30",
    title: "Stadio G. Renda · Tribune e impianti",
    scope: "Primo stato di avanzamento dei lavori",
    amount: 179821.73,
    source: "Registro generale 1897/2024 · Pagina 5",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/grenda/dd-approvazione-e-liquidazione-1-sal-oe.pdf#page=5",
  },
  {
    cup: "C85E22000130006",
    date: "2024-12-24",
    title: "Nido d’infanzia Ligea",
    scope: "Primo stato di avanzamento dei lavori",
    amount: 248684.15,
    source: "Registro generale 1876/2024 · Pagina 5",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/intervento-di-realizzazione-asilo-dinfanzia-ligea/attoesecutivo_n_1876_prop_2024_3117_1.pdf#page=5",
  },
  {
    cup: "C88I21000370001",
    date: "2024-09-26",
    title: "Rigenerazione urbana · Servizi sociali, culturali e sportivi",
    scope: "Indagini strutturali e geotecniche",
    amount: 42636.01,
    source: "Registro generale 1279/2024 · Pagina 10",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/miglioramento-della-qualit-del-decoro-urbano-e-del-tessuto-sociale-e-amb-anche-mediante-interventi-di-ristrutt-di-edilizia-immobili-con-riferimento-allo-sviluppo-dei-servizi-sociali-culturali-e-sportivi/liquidazione-servizi-di-indagini-strutturali-geotecniche-e-attoesecutivo_n_1279_prop_2024_1913_1.pdf#page=10",
  },
  {
    cup: "C85E22000130006",
    date: "2024-07-10",
    title: "Nido d’infanzia Ligea",
    scope: "Anticipo contrattuale sui lavori",
    amount: 250416.58,
    source: "Registro generale 972/2024 · Pagina 5",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/intervento-di-realizzazione-asilo-dinfanzia-ligea/attopubblicato_2024_3_972.pdf#page=5",
  },
  {
    cup: "C82C22000050006",
    date: "2024-06-26",
    title: "Scuola di via delle Rose",
    scope: "Rimozione della linea del gas",
    amount: 3880.09,
    source: "Registro generale 894/2024 · Pagina 7",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/dellintervento-di-demolizione-e-ricostruzione-del-plesso-scolastico-di-via-delle-rose-appartenente-allistituto-comprensivo-nicotera-costabile/14-liquidazione-servizio-di-rimozione-linea-gas-determina_2024_3_894.pdf#page=7",
  },
  {
    cup: "C88I21000370001",
    date: "2024-06-26",
    title: "Rigenerazione urbana · Servizi sociali, culturali e sportivi",
    scope: "Pubblicazione dell’esito di gara",
    amount: 1028.6,
    source: "Registro generale 890/2024 · Pagina 4",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/miglioramento-della-qualit-del-decoro-urbano-e-del-tessuto-sociale-e-amb-anche-mediante-interventi-di-ristrutt-di-edilizia-immobili-con-riferimento-allo-sviluppo-dei-servizi-sociali-culturali-e-sportivi/09-liquidazione-pubblicita-esiti-gara-determina_2024_3_890.pdf#page=4",
  },
  {
    cup: "C82C22000050006",
    date: "2024-05-13",
    title: "Scuola di via delle Rose",
    scope: "Progettazione della scuola",
    amount: 132287.96,
    source: "Registro generale 640/2024 · Pagina 9",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/dellintervento-di-demolizione-e-ricostruzione-del-plesso-scolastico-di-via-delle-rose-appartenente-allistituto-comprensivo-nicotera-costabile/12-liquidazione-servizi-di-progettazione-determina_2024_3_640.pdf#page=9",
  },
  {
    cup: "C85E22000130006",
    date: "2024-03-11",
    title: "Nido d’infanzia Ligea",
    scope: "Progettazione definitiva",
    amount: 97572.3,
    source: "Registro generale 328/2024 · Pagina 7",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/intervento-di-realizzazione-asilo-dinfanzia-ligea/attopubblicato_2024_3_328.pdf#page=7",
  },
  {
    cup: "C88I21000370001",
    date: "2023-09-07",
    title: "Rigenerazione urbana · Servizi sociali, culturali e sportivi",
    scope: "Pubblicazione del bando di gara",
    amount: 1065.2,
    source: "Registro generale 914/2023 · Pagina 3",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/miglioramento-della-qualit-del-decoro-urbano-e-del-tessuto-sociale-e-amb-anche-mediante-interventi-di-ristrutt-di-edilizia-immobili-con-riferimento-allo-sviluppo-dei-servizi-sociali-culturali-e-sportivi/08-liquidazione-pubblicazione-bando-gara-determina_2023_3_914.pdf#page=3",
  },
  {
    cup: "C88I21000370001",
    date: "2023-08-01",
    title: "Rigenerazione urbana · Servizi sociali, culturali e sportivi",
    scope: "Verifica del progetto di fattibilità tecnica ed economica",
    amount: 31317.08,
    source: "Registro generale 810/2023 · Pagina 3",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/miglioramento-della-qualit-del-decoro-urbano-e-del-tessuto-sociale-e-amb-anche-mediante-interventi-di-ristrutt-di-edilizia-immobili-con-riferimento-allo-sviluppo-dei-servizi-sociali-culturali-e-sportivi/07-liquidazione-servizio-verifica-pfte-determina_2023_3_810.pdf#page=3",
  },
];

type Project = Pick<
  PnrrViewProject,
  "cup" | "key" | "mission" | "importoFinanziato"
>;
type Contract = {
  cig: string;
  id: number;
  title: string;
  type?: string;
  cpv?: string | null;
  awardAmount?: number;
  events: JourneyEvent[];
};
export type ProjectSpending = {
  status: "unavailable" | "unmatched" | "available";
  contracts: Contract[];
  awards: ReturnType<typeof awardTotals>;
  acts: typeof pnrrLiquidations;
  hasLiquidation: boolean;
};

function exactCup(value?: string | null) {
  const code = value?.trim().toUpperCase();
  return code && /^[A-Z0-9]{15}$/.test(code) ? code : null;
}

function citesLiquidation(contract: Contract) {
  return contract.events.some((event) => event.kinds.includes("liquidation"));
}

// Join once, before filtering. Removing rows must never resolve an ambiguous CUP.
export function linkPnrrSpending(
  projects: Project[],
  journeys?: Journeys,
  refs: ContractReferences = {},
) {
  const counts = new Map<string, number>();
  for (const project of projects) {
    const cup = exactCup(project.cup);
    if (cup) counts.set(cup, (counts.get(cup) ?? 0) + 1);
  }
  const byCup = new Map<string, Contract[]>();
  for (const [cig, journey] of Object.entries(journeys ?? {})) {
    const cup = exactCup(journey.cup);
    const ref = refs[cig];
    if (
      !cup ||
      counts.get(cup) !== 1 ||
      !/^[A-Z0-9]{10}$/.test(cig) ||
      ref?.discrepancies?.some((note) => /\bCUP\b/i.test(note)) ||
      (journey.project && exactCup(journey.project.cup) !== cup)
    )
      continue;
    const entries = byCup.get(cup) ?? [];
    entries.push({
      cig,
      id: journey.id,
      title:
        journey.headline ||
        journey.anacTitle ||
        ref?.cpvDescription ||
        "Scheda del contratto",
      type: ref?.contractType,
      cpv: ref?.cpvCode,
      awardAmount:
        !isCancelled(journey) &&
        (journey.awardAmount ?? 0) > 0 &&
        Number.isFinite(journey.awardAmount)
          ? journey.awardAmount
          : undefined,
      events: journey.events
        .filter(
          (e) =>
            !e.context &&
            (e.kinds.includes("liquidation") || e.kinds.includes("payment")),
        )
        .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")),
    });
    byCup.set(cup, entries);
  }
  const result = new Map<string, ProjectSpending>();
  for (const project of projects) {
    const cup = exactCup(project.cup);
    const unique = cup && counts.get(cup) === 1;
    const contracts = (unique ? (byCup.get(cup) ?? []) : []).sort(
      (a, b) => (b.awardAmount ?? 0) - (a.awardAmount ?? 0),
    );
    const acts = unique
      ? pnrrLiquidations.filter((act) => act.cup === cup)
      : [];
    result.set(project.key, {
      status: !unique ? "unmatched" : journeys ? "available" : "unavailable",
      contracts,
      awards: awardTotals(contracts),
      acts,
      hasLiquidation: acts.length > 0 || contracts.some(citesLiquidation),
    });
  }
  return result;
}

export type PnrrSpending = ReturnType<typeof linkPnrrSpending>;

export function summarisePnrr(projects: Project[], index: PnrrSpending) {
  let known = 0,
    cents = 0,
    linked = 0;
  const contracts: Contract[] = [];
  const acts: typeof pnrrLiquidations = [];
  for (const project of projects) {
    const amount = project.importoFinanziato;
    if (amount != null && Number.isFinite(amount)) {
      known++;
      cents += Math.round(amount * 100);
    }
    const row = index.get(project.key);
    if (row?.contracts.length) {
      linked++;
      contracts.push(...row.contracts);
    }
    if (row) acts.push(...row.acts);
  }
  return {
    count: projects.length,
    known,
    amount: known ? cents / 100 : null,
    linked,
    cigs: contracts.length,
    awards: awardTotals(contracts),
    withLiquidation: contracts.filter(citesLiquidation).length,
    acts: acts.sort((a, b) => b.date.localeCompare(a.date)),
  };
}

export function pnrrByMission(projects: Project[], index: PnrrSpending) {
  const groups = new Map<string, Project[]>();
  for (const project of projects) {
    const mission = project.mission || "Missione non indicata";
    const group = groups.get(mission) ?? [];
    group.push(project);
    groups.set(mission, group);
  }
  return [...groups]
    .map(([mission, group]) => ({
      mission,
      ...summarisePnrr(group, index),
    }))
    .sort((a, b) => a.mission.localeCompare(b.mission));
}
