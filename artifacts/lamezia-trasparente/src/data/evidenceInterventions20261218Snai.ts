import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_18_SNAI: readonly EvidenceIntervention[] = [
  {
    "id": "italy-snai-inner-areas-local-development-2014",
    "title": "Strategia nazionale per le aree interne (SNAI) – investimenti territoriali e sviluppo delle attività economiche",
    "authority": "Dipartimento per le politiche di coesione, Regioni ed enti locali delle aree-progetto, mediante strategie d'area e accordi di programma quadro",
    "territory": "Aree interne italiane; ciclo 2014–2020",
    "country": "Italia",
    "implementationYear": "2014 (avvio della strategia); primi pagamenti nei comuni valutati dal 2018",
    "problem": "Distanza dai servizi essenziali, fragilità economica e spopolamento dei territori periferici.",
    "measure": "Programmi territoriali integrati per migliorare servizi essenziali, accessibilità e sviluppo locale, definiti attraverso strategie d'area e finanziamenti nazionali ed europei.",
    "mechanism": "La combinazione di investimenti pubblici, servizi e sostegno all'economia locale può ridurre vincoli di accessibilità e favorire la permanenza o l'apertura di unità produttive; la capacità amministrativa può condizionare l'attuazione.",
    "population": "72 aree e 1.060 comuni nel rapporto istituzionale 2020 (circa 1,9 milioni di residenti); Monturano et al. analizzano 19 aree, 269 comuni che avevano ricevuto pagamenti entro il 2020. I perimetri e i periodi dei due studi differiscono.",
    "primaryArea": "sviluppo_economico_commercio_lavoro",
    "secondaryAreas": [
      "capacita_amministrativa_personale",
      "mobilita_spazio_pubblico",
      "welfare_inclusione_servizi_sociali",
      "istruzione_giovani",
      "salute_pubblica_locale"
    ],
    "interventionTypes": [
      "incentivo_economico",
      "servizio_diretto",
      "infrastruttura_fisica",
      "modifica_organizzativa_processo",
      "partecipazione_codesign"
    ],
    "tools": [
      "Strategie d'area",
      "Accordi di programma quadro (APQ)",
      "Fondi nazionali ed europei",
      "Monitoraggio dei pagamenti e degli interventi"
    ],
    "territorialScale": "Intercomunale e regionale, con coordinamento nazionale",
    "interventionStatus": "Ciclo 2014–2020 oggetto delle valutazioni; strategia proseguita nella programmazione 2021–2027. Non verificato lo stato puntuale di ciascun progetto.",
    "evaluationMethod": "Monturano et al.: difference-in-differences con adozione scaglionata, event study Sun-Abraham e stime alternative, panel 2014–2020. Mariani (QEF 992): DiD per coorti e periodi su panel 2014–2023 (unità locali e occupazione fino al 2022), analisi di eterogeneità. Articolo finale di Mariani del 2026: stessa linea di ricerca, non replica indipendente.",
    "comparator": "Monturano et al.: comuni trattati più tardi (2020) nel periodo precedente il trattamento; Mariani: comuni ammissibili non finanziati, con controlli alternativi basati sui trattati più tardi.",
    "outcomes": [
      "Numero di unità locali produttive",
      "Occupazione",
      "Popolazione e migrazione",
      "Mercato abitativo",
      "Ricadute sui comuni limitrofi"
    ],
    "results": "Monturano et al.: ATT medio +4,23 unità locali (p=0,001); somma degli effetti nei due periodi +8,46 (p=0,002), non numero di nuove imprese distinte. Nessun effetto significativo sui flussi migratori netti; analisi spaziali compatibili con ricadute positive nei comuni vicini. Mariani, QEF 992, tabella 5: ATT in log delle unità locali 0,022 (SE 0,008), circa +2,2%; occupazione 0,010 (SE 0,011), popolazione 0,000 (SE 0,002), abitazioni 0,006 (SE 0,020), non significativi. Eterogeneità favorevole in aree con maggiore capacità amministrativa e specializzazione produttiva; non prova causale dell'effetto della capacità amministrativa. La versione editoriale 2026 enfatizza l'eterogeneità territoriale; coefficienti qui riportati riferiti al QEF 2025.",
    "effectSize": "ATT medio +4,23 unità locali per comune (Monturano et al.); circa +2,2% di unità locali (Mariani, QEF 992). IC95% nominale approssimato per il secondo effetto: +0,6%–+3,8%. Esiti occupazionali e demografici non significativi; non stimato un effetto specifico per Lamezia.",
    "evidenceStrength": "moderata",
    "costsRequirements": "Rapporto SNAI 2020: circa 1,179 miliardi di euro programmati, non spesa effettiva. Monturano et al.: circa 29 milioni di pagamenti entro 2020 nei 19 territori studiati, su circa 390 milioni programmati. Necessari coordinamento intercomunale, progettazione, capacità di spesa e monitoraggio. Nessun costo per unità locale addizionale affidabile ricavato.",
    "limitations": [
      "Assegnazione e tempi di attuazione non randomizzati; identificazione condizionata alle ipotesi dei disegni DiD.",
      "Campioni e orizzonti temporali diversi: risultati non aggregabili in una singola stima.",
      "Unità locali non equivalgono a nuove imprese giuridiche né a posti di lavoro; possibile minore cessazione oltre a nuove aperture.",
      "Effetti sulla demografia e sull'occupazione non dimostrati nel periodo osservato.",
      "Non verificata integralmente la versione editoriale Mariani 2026; numeri dal QEF originale 2025, non attribuiti all'articolo finale.",
      "Non replicati i risultati sui microdati; deduplicazione mirata non esaustiva."
    ],
    "unintendedEffects": "Possibile concentrazione dei benefici nei territori già dotati di capacità amministrativa, eterogeneità settoriale e spostamento delle attività. Le analisi di Monturano et al. suggeriscono ricadute positive sui comuni limitrofi, ma non escludono ogni forma di spiazzamento.",
    "primarySource": {
      "label": "Dipartimento per le politiche di coesione — Strategia nazionale aree interne",
      "url": "https://www.politichecoesione.governo.it/it/politica-di-coesione/strategie-tematiche-e-territoriali/strategie-territoriali/strategia-nazionale-aree-interne-snai/"
    },
    "evaluationStudies": [
      {
        "label": "Monturano, Resce e Ventura — Short-term Impact of Financial Support to Inner Areas",
        "url": "https://link.springer.com/article/10.1007/s40797-025-00313-w",
        "citation": "Italian Economic Journal 12 (2026), 217–256; online 22 febbraio 2025",
        "doi": "10.1007/s40797-025-00313-w"
      },
      {
        "label": "Mariani — valutazione SNAI, QEF 992, Banca d'Italia",
        "url": "https://www.bancaditalia.it/pubblicazioni/qef/2025-0992/index.html?com.dotmarketing.htmlpage.language=1",
        "citation": "Banca d'Italia, Questioni di economia e finanza n. 992, 22 dicembre 2025, tabella 5",
        "doi": "10.32057/0.QEF.2025.992"
      },
      {
        "label": "Mariani — Where do place-based policies work? Evidence from Italy’s Inner Areas Strategy",
        "url": "https://doi.org/10.1016/j.regsciurbeco.2026.104252",
        "citation": "Regional Science and Urban Economics 121 (2026), 104252; versione editoriale della stessa ricerca, metadati e abstract verificati, testo completo non verificato",
        "doi": "10.1016/j.regsciurbeco.2026.104252"
      }
    ],
    "lastVerifiedAt": "2026-12-18",
    "transferabilityItaly": "Elevata pertinenza istituzionale per comuni ammissibili e sistemi territoriali; non implica ammissibilità automatica né trasferibilità delle stime a un comune polo. Lamezia non appartiene ai 14 comuni dell'area Reventino-Savuto 2014–2020.",
    "lameziaAdaptation": "Monitorare i progetti dell'area Reventino-Savuto, i collegamenti verso il polo lametino, i pagamenti, l'accessibilità dei servizi e le unità locali produttive. Valutare forme di cooperazione intercomunale e regionale senza presumere l'accesso diretto di Lamezia ai finanziamenti SNAI. Scheda istituzionale: https://politichecoesione.governo.it/it/politica-di-coesione/strategie-tematiche-e-territoriali/strategie-territoriali/strategia-nazionale-aree-interne-snai/le-aree-interne-2014-2020/strategie-darea/regioni-del-sud/regione-calabria/area-reventino-savuto/",
    "implementability": "strutturale",
    "capacityDataNeeds": [
      "Perimetri ufficiali delle aree e APQ",
      "CUP, risorse programmate, pagamenti, milestone e stato dei progetti",
      "Unità locali e addetti ISTAT-ASIA per comune/settore",
      "Dati su accessibilità, mobilità e migrazione",
      "Comparatori territoriali e capacità amministrativa misurabile"
    ],
    "tags": [
      "SNAI",
      "aree interne",
      "sviluppo locale",
      "unità locali",
      "capacità amministrativa",
      "Reventino-Savuto",
      "difference-in-differences"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-18",
        "note": "Discovery Parallel Search, verifica fonti originali Monturano et al. e QEF 992, fonti istituzionali SNAI e scheda Reventino-Savuto. Versione editoriale Mariani 2026 verificata nei metadati e abstract; non duplicata. Deduplicazione mirata; nessuna replica microdati."
      }
    ]
  }
];
