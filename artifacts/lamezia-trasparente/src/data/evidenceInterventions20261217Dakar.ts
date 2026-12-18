import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_17_DAKAR: readonly EvidenceIntervention[] = [
  {
    "id": "dakar-progep-operation-quartier-propre-2015",
    "title": "Dakar: Opération Quartier Propre — manutenzione partecipata e prevenzione degli allagamenti",
    "authority": "Agence de Développement Municipal (ADM), comuni partecipanti dell'area di Dakar e organizzazioni comunitarie, con Banca Mondiale e Trinity College Dublin",
    "territory": "Pikine, Guédiawaye e parte di Hann Bel Air, area periurbana di Dakar",
    "country": "Senegal",
    "implementationYear": "Settembre 2015–2016; intervento di 12 mesi, follow-up novembre 2016",
    "problem": "Accumulo di rifiuti negli spazi pubblici e ostruzione del drenaggio meteorico, con vulnerabilità agli allagamenti e problemi di manutenzione collettiva.",
    "measure": "Organizzazioni comunitarie già attive ricevono materiali di pulizia, accompagnamento leggero alla progettazione di attività locali e riconoscimenti pubblici con premi in natura di modesto valore al raggiungimento di standard di pulizia.",
    "mechanism": "Mobilitare reti associative esistenti, incentivare la cura dei beni collettivi e prevenire ostruzioni del drenaggio; il contributo separato di materiali, accompagnamento e riconoscimenti non è identificato.",
    "population": "160 quartieri e relative organizzazioni, 80 trattamento e 80 controllo; 2.400 famiglie alla baseline, 2.285 seguite al follow-up; 2.271 nelle regressioni aggiustate della Tabella 4.",
    "primaryArea": "ambiente_clima_energia",
    "secondaryAreas": [
      "rifiuti_pulizia_urbana",
      "partecipazione_democrazia_locale",
      "salute_pubblica_locale"
    ],
    "interventionTypes": [
      "partecipazione_codesign",
      "partnership_pubblico_privato_terzo_settore",
      "nudging_comunicazione",
      "servizio_diretto"
    ],
    "tools": [
      "piani di azione di quartiere",
      "lettere di impegno con i sindaci",
      "materiali di pulizia",
      "facilitatori sociali",
      "valutazione a sei e dodici mesi",
      "riconoscimenti e premi in natura"
    ],
    "territorialScale": "Subcomunale, 160 quartieri in otto comuni dell'area PROGEP",
    "interventionStatus": "Sperimentazione storica conclusa nel 2016; pubblicazione scientifica finale 2024. Prosecuzione del medesimo modello nel 2026 non verificata.",
    "evaluationMethod": "Cluster RCT con sorteggio pubblico stratificato per raggruppamenti di quartieri e fasi infrastrutturali; analisi con controlli baseline, effetti fissi di gruppo e rilevatore, errori standard clusterizzati per quartiere, q-value FDR per esiti multipli. Registro AEARCTR-0000754.",
    "comparator": "Quartieri senza l'offerta OQP, ma nell'area del programma infrastrutturale PROGEP; esposizione indiretta possibile tramite collaborazione tra organizzazioni.",
    "outcomes": [
      "percezione della pulizia del quartiere",
      "attività di pulizia delle organizzazioni",
      "formazione sulla prevenzione delle inondazioni",
      "esperienza dichiarata di allagamenti",
      "salute autodichiarata"
    ],
    "results": "Articolo finale 2024, Tabella 4: quartiere giudicato pulito o molto pulito +12,3 pp (SE 2,3 pp; q=0,001; controllo 35,9%); allagamento nella stagione più recente −2,1 pp (SE 1,0 pp; p<0,05 nominale, q=0,054; controllo 9,5%); nella stagione precedente −1,6 pp (SE 1,5 pp; q=0,220; non significativo). La Tabella 4 distingue le stagioni; il testo narrativo contiene un riferimento discordante a quella precedente. Tabella 5: +26,9 pp di organizzazioni che indicano la pulizia tra le tre attività principali (q=0,014); +5,3 pp di famiglie raggiunte da formazione (q=0,048). Tabella 8: −2,0 pp di malattia autodichiarata negli ultimi 30 giorni (q=0,010); non identificato un meccanismo causale mediato dagli allagamenti. La nota alla Tabella 4 definisce la media di controllo come baseline, mentre l'introduzione descrive i rapporti percentuali come riferiti all'endline; privilegiare le differenze assolute. Non prova di riduzione di danni idraulici oggettivamente misurati.",
    "effectSize": "+12,3 pp nella pulizia percepita (circa +34% rispetto alla media del controllo; IC95% normale approssimato 7,8–16,8 pp). Allagamenti dichiarati nella stagione più recente −2,1 pp (circa −22% relativo), non significativo al 5% dopo correzione FDR.",
    "evidenceStrength": "moderata",
    "costsRequirements": "Materiali e premi in natura, facilitatori, verifiche e organizzazione locale. Costo incrementale complessivo e rapporto costi-benefici non verificati; non attribuire all'OQP il budget dell'intero PROGEP.",
    "limitations": [
      "Outcome principali autodichiarati; impossibile escludere effetti di percezione o desiderabilità sociale.",
      "Attrition 115/2.400 famiglie (4,8%); analisi aggiustate su 2.271.",
      "Contaminazione tra quartieri possibile; infrastrutture realizzate in fasi diverse.",
      "Effetto sugli allagamenti sensibile alla specificazione e alla correzione per confronti multipli; precedente stagione non significativa. Il testo dell'articolo e la Tabella 4 discordano sulla stagione: usare la tabella.",
      "Non isolati effetti delle componenti, non verificata persistenza; nessuna replica dei microdati.",
      "La specificazione alternativa di Lin non conferma la robustezza dell'effetto sugli allagamenti nella stagione più recente (nota 10, p. 834). Gli autori riportano conferma di riproducibilità computazionale da DIME Analytics; non replicata in questa verifica."
    ],
    "unintendedEffects": "Nessun chiaro spiazzamento delle altre attività delle organizzazioni rilevato dagli autori, ma potenza limitata. Possibili rischi di diseguaglianza tra quartieri con diverse capacità associative, sostituzione di servizi ordinari e sicurezza dei volontari da prevenire nell'adattamento.",
    "primarySource": {
      "label": "ADM, Banca Mondiale e Trinity College Dublin — rapporto attuativo OQP, marzo 2018",
      "url": "https://documents1.worldbank.org/curated/en/627991552660848272/pdf/PROGEP-OQP-impact-evaluation-final-policy-report-March-2018.pdf"
    },
    "evaluationStudies": [
      {
        "label": "Newman et al. (2024), articolo peer-reviewed",
        "url": "https://doi.org/10.1093/wber/lhae011",
        "doi": "10.1093/wber/lhae011",
        "citation": "Newman, C., Mitchell, T., Holmlund, M. e Fernandez, C. (2024). Group Incentives for the Public Good: A Field Experiment on Improving the Urban Environment. The World Bank Economic Review 38(4), 824–845."
      },
      {
        "label": "Articolo finale integrale, repository Banca Mondiale",
        "url": "https://documents1.worldbank.org/curated/en/099623410292410615/pdf/IDU-1ef99893-1a74-4de6-b0d5-f55456fe3c57.pdf",
        "citation": "Newman et al. (2024), pp. 834–835 e 840, Tabelle 4, 5 e 8."
      },
      {
        "label": "Tabella 4 originale dell'articolo finale",
        "url": "https://academic.oup.com/view-large/490498466",
        "citation": "Tabella 4, colonne 2, 4 e 6; q-value FDR."
      },
      {
        "label": "Working paper originale, 2019",
        "url": "https://documents1.worldbank.org/curated/en/217571576600422423/pdf/Group-Incentives-for-the-Public-Good-A-Field-Experiment-on-Improving-the-Urban-Environment.pdf",
        "citation": "World Bank Policy Research Working Paper 9087, dicembre 2019; versione precedente, non replica indipendente."
      }
    ],
    "lastVerifiedAt": "2026-12-17",
    "transferabilityItaly": "Trasferibile il principio di collaborazione civica aggiuntiva con materiali, facilitazione e standard verificabili, previa verifica di competenze, sicurezza, responsabilità e disciplina dei rifiuti. Non trasferire automaticamente le stime né affidare interventi idraulici a volontari.",
    "lameziaAdaptation": "Integrare nel monitoraggio territoriale mappe ufficiali di rischio, registro delle manutenzioni e segnalazioni di ostruzione; sperimentare con associazioni attività sicure di cura superficiale degli spazi e comunicazione preventiva, mantenendo pulizia tecnica di caditoie, condotte e corsi d'acqua agli operatori qualificati. Il Comune documenta il piano alluvioni e il geoportale (https://www.comune.lamezia-terme.cz.it/it/news/mitigazione-e-gestione-del-rischio-alluvioni); non accertata la disponibilità dei dati di manutenzione granulari.",
    "implementability": "medio_termine",
    "capacityDataNeeds": [
      "inventario delle opere di drenaggio e competenze",
      "mappe ufficiali di pericolosità e dati di precipitazione",
      "registri di pulizia e ispezioni georeferenziate",
      "indicatori oggettivi di ostruzione e allagamento",
      "accordi con associazioni, formazione e sicurezza",
      "comparatore e protocollo di valutazione"
    ],
    "tags": [
      "Dakar",
      "PROGEP",
      "OQP",
      "drenaggio meteorico",
      "allagamenti",
      "manutenzione partecipata",
      "cluster RCT"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-17",
        "note": "Parallel Search discovery; rapporto attuativo e working paper originali verificati anche visivamente; Tabella 4 finale verificata direttamente presso l'editore, incluso q-value e incongruenza narrativa sulla stagione. Dedup mirata codice, PR e moduli, non esaustiva."
      },
      {
        "date": "2026-12-17",
        "note": "Ulteriore verifica della versione editoriale integrale depositata dalla Banca Mondiale, comprese immagini delle Tabelle 4, 5 e 8; aggiunti q-value, chiarimenti sulla baseline e specificazione di robustezza."
      }
    ]
  }
];
