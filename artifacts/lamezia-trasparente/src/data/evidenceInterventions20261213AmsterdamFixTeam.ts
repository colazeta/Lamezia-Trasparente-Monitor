import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_13_AMSTERDAM_FIX_TEAM: readonly EvidenceIntervention[] = [
  {
    "id": "amsterdam-fix-team-energy-poverty-2018",
    "title": "Amsterdam: squadre domiciliari per piccoli interventi di efficienza energetica",
    "authority": "Gemeente Amsterdam; FIXbrigade nata da Jungle Amsterdam; organizzazioni territoriali e partner del servizio energetico municipale",
    "territory": "Amsterdam",
    "country": "Paesi Bassi",
    "implementationYear": "Dal 2018; valutazione con rilevazioni dicembre 2022–marzo 2023",
    "problem": "Povertà energetica di famiglie a basso reddito in abitazioni inefficienti, discomfort termico e preoccupazioni per le bollette.",
    "measure": "Visite domiciliari gratuite di tecnici e apprendisti che installano piccoli dispositivi per l’efficienza, riparano spifferi e verificano ventilazione e riscaldamento.",
    "mechanism": "Riduzione delle dispersioni e miglioramento del comfort attraverso installazione diretta, anziché solo consigli. Formazione pratica degli operatori; il risparmio monetario può essere attenuato dal recupero di comfort precedentemente sacrificato.",
    "population": "Famiglie a basso reddito in abitazioni inefficienti; per il Fix Team 83 trattate e 35 controlli nell’analisi descrittiva del comfort (118 nel modello aggiustato).",
    "primaryArea": "ambiente_clima_energia",
    "secondaryAreas": [
      "welfare_inclusione_servizi_sociali",
      "housing_politiche_abitative",
      "sviluppo_economico_commercio_lavoro"
    ],
    "interventionTypes": [
      "servizio_diretto",
      "infrastruttura_fisica",
      "formazione_capacity_building",
      "partnership_pubblico_privato_terzo_settore"
    ],
    "tools": [
      "visite domiciliari",
      "paraspifferi e pellicole isolanti",
      "bilanciamento idraulico e manutenzione della ventilazione",
      "formazione tecnica supervisionata"
    ],
    "territorialScale": "Comunale, con squadre di quartiere",
    "interventionStatus": "Intervento storico effettivamente realizzato. La pagina municipale attuale documenta il servizio gratuito tramite sei partner; non si assume identità di assetto contrattuale con quello valutato.",
    "evaluationMethod": "Croon et al. (2025): valutazione osservazionale ex post, gruppi non randomizzati, imputazione multipla e propensity score matching, modelli ordered probit e GLM con covariate familiari e abitative.",
    "comparator": "Famiglie in attesa della prima visita, confrontate con famiglie già assistite; rilevazioni nello stesso inverno 2022–2023. Utrecht e Arnhem sono altri interventi, non il controllo di Amsterdam.",
    "outcomes": [
      "comfort abitativo percepito",
      "preoccupazione per le bollette",
      "bolletta mensile stimata",
      "comportamenti di risparmio"
    ],
    "results": "Il Fix Team è associato a comfort maggiore e minori preoccupazioni finanziarie; non emerge una riduzione statisticamente significativa della bolletta stimata né un cambiamento dei comportamenti di risparmio. Non prova superiorità causale sugli altri modelli.",
    "effectSize": "Tabella 5: comfort β=+0,338 (SE 0,133; p=0,011; N=118); preoccupazione bollette β=−0,428 (SE 0,153; p=0,005; N=109); bolletta stimata β=−0,059 (p=0,656; N=97); comportamento β=−0,127 (p=0,374; N=104). Coefficienti di modello, non punti percentuali o risparmi in euro.",
    "evidenceStrength": "limitata",
    "costsRequirements": "Tabella 1: formazione operatori 26 settimane, 2–6 visite (media 3), circa 6 ore per visita. Servizio gratuito per famiglie. Costo unitario completo e rapporto costi-benefici non verificati.",
    "limitations": [
      "Selezione non randomizzata e possibile confondimento residuo nonostante matching e controlli.",
      "Esiti prevalentemente autoriferiti; bolletta stimata, non misurazione amministrativa longitudinale dei consumi.",
      "Campione ristretto e follow-up medio di 134 giorni per i trattati complessivi; persistenza non accertata.",
      "Differenze tra città, destinatari e intensità impediscono di attribuire il divario tra programmi alla sola tipologia di intervento."
    ],
    "unintendedEffects": "Possibile rebound dovuto al recupero del comfort, non direttamente dimostrato; rischio di ridurre ventilazione o occultare difetti strutturali se gli interventi non sono tecnicamente supervisionati. Non dimostrati effetti occupazionali.",
    "primarySource": {
      "label": "Gemeente Amsterdam — Gratis hulp aan huis om energie te besparen",
      "url": "https://www.amsterdam.nl/gratis-hulp-aan-huis-om-energie-te-besparen?vkurl=energiehulp"
    },
    "evaluationStudies": [
      {
        "label": "Croon et al. (2025), Energy Research & Social Science",
        "url": "https://doi.org/10.1016/j.erss.2024.103807",
        "doi": "10.1016/j.erss.2024.103807",
        "citation": "Croon, T.M. et al. (2025). Energy coaching and ‘fix team’ retrofitting to mitigate energy poverty: An ex-post analysis of treatment and interaction effects. Energy Research & Social Science, 119, 103807. Tabelle 1 e 5."
      },
      {
        "label": "TNO — articolo integrale",
        "url": "https://publications.tno.nl/publication/34643451/SZPAfTdJ/croon-2025-energy.pdf",
        "citation": "Versione editoriale, Tabelle 1 e 5 verificate visivamente."
      },
      {
        "label": "Casa reale neerlandese — documentazione istituzionale FIXbrigade",
        "url": "https://www.koninklijkhuis.nl/actueel/nieuws/2023/09/28/koningin-maxima-op-werkbezoek-bij-de-fixbrigade",
        "citation": "28 settembre 2023: origine nel 2018, servizio gratuito e formazione."
      }
    ],
    "lastVerifiedAt": "2026-12-13",
    "transferabilityItaly": "Trasferibile il servizio di supporto tecnico domiciliare attraverso Comune, Ambito sociale e partner qualificati, previo consenso e verifica delle competenze, sicurezza, proprietà e protezione dei dati. Non trasferire coefficienti o tempi di lavoro automaticamente.",
    "lameziaAdaptation": "Pilotare visite e piccoli interventi reversibili per abitazioni vulnerabili, includendo protezione dal caldo estivo, ventilazione e rinvio dei problemi strutturali a tecnici abilitati. Confrontare consulenza standard e installazione diretta con assegnazione scaglionata, mantenendo l’accesso agli aiuti ordinari.",
    "implementability": "medio_termine",
    "capacityDataNeeds": [
      "dati aggregati su vulnerabilità energetica e abitazioni",
      "consenso e criteri di accesso",
      "tecnici qualificati, materiali e assicurazione",
      "consumi reali pre/post normalizzati per meteo e tariffe",
      "misure di comfort estivo e invernale, umidità e ventilazione",
      "costi incrementali, comparatore e follow-up"
    ],
    "tags": [
      "Paesi Bassi",
      "Amsterdam",
      "FIXbrigade",
      "povertà energetica",
      "micro-riqualificazione",
      "comfort termico",
      "matching"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-13",
        "note": "Parallel Search discovery ed espansione; articolo integrale TNO, Tabelle 1 e 5 controllate visivamente; fonti municipale e istituzionale originali verificate. Deduplicazione mirata tramite aggregatore, base, daily e ricerche GitHub per Amsterdam, Fixbrigade, Croon e DOI. Evidenza limitata: associazioni aggiustate, non effetto causale accertato; nessun risparmio monetario significativo per il Fix Team."
      }
    ]
  }
];
