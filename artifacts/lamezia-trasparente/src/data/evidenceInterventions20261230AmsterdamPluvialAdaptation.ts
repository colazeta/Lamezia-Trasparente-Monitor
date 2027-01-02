import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_30_AMSTERDAM_PLUVIAL_ADAPTATION = [
  {
    "id": "amsterdam-scheldebuurt-pluvial-flood-adaptation",
    "title": "Adattamento del quartiere alle piogge intense mediante drenaggio e infrastrutture verdi",
    "authority": "Comune di Amsterdam e Waternet",
    "territory": "Amsterdam, Scheldebuurt / Rivierenbuurt (area postale 1078)",
    "country": "Paesi Bassi",
    "implementationYear": "Novembre 2018 – gennaio 2022",
    "problem": "Danni da piogge intense nelle aree residenziali urbanizzate.",
    "measure": "Riqualificazione coordinata della rete di drenaggio e degli spazi pubblici, con interventi di ritenzione e verde urbano.",
    "mechanism": "Aumentare capacità di raccolta, infiltrazione e accumulo delle acque meteoriche, riducendo l'esposizione delle abitazioni.",
    "population": "Abitazioni assicurate nell'area postale trattata; residenti del quartiere.",
    "primaryArea": "ambiente_clima_energia",
    "secondaryAreas": [
      "urbanistica_rigenerazione",
      "mobilita_spazio_pubblico"
    ],
    "interventionTypes": [
      "infrastruttura_fisica",
      "modifica_organizzativa_processo"
    ],
    "tools": [
      "adeguamento fognario",
      "infrastrutture verdi",
      "coordinamento lavori stradali e idrici",
      "monitoraggio danni assicurati"
    ],
    "territorialScale": "Quartiere; una singola area postale trattata",
    "interventionStatus": "Interventi eseguiti nel periodo 2018–2022; valutazione pubblicata il 3 novembre 2025.",
    "evaluationMethod": "Difference-in-differences con effetti fissi di area e mese; pioggia oraria massima superiore a 2 mm/h e ritardo di due giorni per le denunce; escluso il cantiere. Modello 1: 2007–15 marzo 2024, 1.416 osservazioni; modello 2: dal 2016, 536 osservazioni e covariate di quartiere. Tabella 4.",
    "comparator": "Area postale adiacente 1079, non sottoposta al medesimo pacchetto di riqualificazione.",
    "outcomes": [
      "Valore giornaliero dei danni da pioggia intensa assicurati nelle abitazioni"
    ],
    "results": "Gli autori riportano una diminuzione statisticamente significativa dei danni assicurati nelle due specificazioni principali. Il disegno con due sole aree e la sensibilità agli eventi estremi impongono cautela; non costituisce una stima del beneficio sociale complessivo.",
    "effectSize": "−1.375 e −5.648 euro per giorno di pioggia nelle due specificazioni riportate (p<0,05 secondo gli autori); non sono risparmi annui, né effetti generalizzabili a Lamezia. Il 21,7% è un calcolo illustrativo limitato ai giorni con danni assicurati superiori a 2.500 euro, non una riduzione percentuale complessiva.",
    "evidenceStrength": "da_verificare",
    "costsRequirements": "Costi incrementali e rapporto benefici/costi non verificati; occorrono progettazione idraulica, coordinamento con gestore del servizio, manutenzione e monitoraggio.",
    "limitations": [
      "Una sola unità territoriale trattata e una di confronto: le osservazioni giornaliere non moltiplicano le unità indipendenti di trattamento.",
      "Sensibilità a eventi estremi del 2010 nell'area di confronto; periodo post-intervento di circa due anni.",
      "Dati assicurativi residenziali, non tutti i danni o le perdite pubbliche e produttive; stazione meteorologica a distanza dall'area.",
      "Pacchetto congiunto di misure: impossibile isolare il contributo di ciascuna.",
      "Microdati non pubblici per ragioni di riservatezza: replica indipendente non effettuata."
    ],
    "unintendedEffects": "Non quantificati in modo verificato; valutare manutenzione, spostamento del deflusso e costi di cantiere prima di trasferire la misura.",
    "primarySource": {
      "label": "Amsterdam Weerproof — Rivierenbuurt",
      "url": "https://weerproof.nl/rivierenbuurt/"
    },
    "evaluationStudies": [
      {
        "label": "Articolo originale peer-reviewed, NHESS, 2025",
        "url": "https://nhess.copernicus.org/articles/25/4283/2025/index.html",
        "citation": "Ooms, V., Endendijk, T., Aerts, J. C. J. H., Botzen, W. J. W., & Robinson, P. J. (2025). Assessing effects of nature-based and other municipal adaptation measures on insured heavy rain damages. Natural Hazards and Earth System Sciences, 25.",
        "doi": "10.5194/nhess-25-4283-2025"
      }
    ],
    "lastVerifiedAt": "2026-12-30",
    "transferabilityItaly": "Pertinente per riqualificazioni integrate di strade e drenaggio; trasferibilità condizionata a idrologia, competenze, assetto della rete e verifica tecnica locale.",
    "lameziaAdaptation": "Censire criticità di drenaggio stradale e punti di allagamento; valutare un progetto pilota con comparatori, dati prima/dopo e indicatori di danno. Nessun beneficio locale assunto né competenza inferita.",
    "implementability": "strutturale",
    "capacityDataNeeds": [
      "Inventario caditoie, rete meteorica e quote stradali",
      "Dati pluviometrici locali e segnalazioni georeferenziate",
      "Progetti, costi e cronologia manutenzione",
      "Comparatore e dati danni aggregati con garanzie privacy"
    ],
    "tags": [
      "piogge intense",
      "allagamenti pluviali",
      "drenaggio urbano",
      "infrastrutture verdi",
      "difference-in-differences"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-30",
        "note": "Prima acquisizione; fonti originali verificate, stime riportate ma forza da verificare per limiti del disegno e assenza di replica indipendente. PR draft, non pubblicabile come evidenza consolidata."
      }
    ]
  }
] as const satisfies readonly EvidenceIntervention[];
