import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_11_ITALY_PNRR_PROCUREMENT: readonly EvidenceIntervention[] = [
  {
    "id": "italy-municipal-pnrr-performance-procurement-2021",
    "title": "Italia: gestione per obiettivi e qualificazione degli appalti comunali di lavori pubblici nel PNRR",
    "authority": "Comuni italiani soggetti attuatori; Governo italiano e Unione europea per il quadro PNRR; stazioni appaltanti qualificate",
    "territory": "Italia, amministrazioni comunali; caso di attuazione locale di un programma nazionale/europeo",
    "country": "Italia",
    "implementationYear": "Dal 2021; gare osservate 2016–2023; revisione dicembre 2023",
    "problem": "Ritardi e mancata aggiudicazione dei lavori pubblici; difficoltà di coordinamento, monitoraggio e capacità amministrativa.",
    "measure": "Applicazione agli appalti comunali PNRR di milestone e target, monitoraggio, condizionalità finanziaria, qualificazione e centralizzazione delle gare, assistenza e anticipazioni ai contraenti.",
    "mechanism": "Scadenze verificabili e rischio di perdita del finanziamento incentivano la conclusione delle procedure; competenze specialistiche riducono frizioni; anticipazioni di liquidità possono accelerare l'apertura dei cantieri. I canali sono inferiti da variazioni istituzionali, non randomizzati separatamente.",
    "population": "Tabella 4.1: 178.513 contratti non PNRR, 6.275 PNRR rimasti attivi, 20.158 successivamente rimossi dal Piano; gare sopra 40.000 euro pubblicate 2016–2023. Modello principale: 192.756 osservazioni, 140.653 per giorni di aggiudicazione.",
    "primaryArea": "procurement_spesa_pubblica",
    "secondaryAreas": [
      "capacita_amministrativa_personale",
      "trasparenza_integrita_anticorruzione"
    ],
    "interventionTypes": [
      "modifica_organizzativa_processo",
      "regolazione",
      "procurement_contract_design",
      "incentivo_economico",
      "formazione_capacity_building"
    ],
    "tools": [
      "milestone e target",
      "condizionalità dei finanziamenti",
      "stazioni appaltanti qualificate",
      "monitoraggio CUP/CIG e avanzamento",
      "anticipazioni contrattuali"
    ],
    "territorialScale": "Multicomunale nazionale; unità di analisi contratto di lavori pubblici.",
    "interventionStatus": "Effettivamente applicato dai comuni nell'ambito PNRR; periodo storico valutato. Non è una riforma autonoma del singolo comune; non verificato lo stato finale di ciascun progetto.",
    "evaluationMethod": "Studio comparativo non randomizzato: regressioni a livello di contratto con effetti fissi Comune×anno di pubblicazione, controlli contrattuali, pesi propensity score ATT, controllo del tempo di osservazione; per spillover su appalti non PNRR, secondo stadio DiD a intensità continua con verifica dei pre-trend. Errori cluster per Comune.",
    "comparator": "Contratti non PNRR dello stesso Comune e anno, comparabili nelle caratteristiche osservate; distinzione fra PNRR attivi e rimossi dal Piano nel dicembre 2023.",
    "outcomes": [
      "probabilità di aggiudicazione",
      "giorni di aggiudicazione fra gare aggiudicate",
      "apertura dei cantieri",
      "avanzamento stimato mediante input di lavoro",
      "effetti sugli appalti ordinari"
    ],
    "results": "Tab. 6.1: probabilità di aggiudicazione stimata 88% contro 69%; vantaggio di circa dieci giorni fra gare aggiudicate. Tab. 6.2: maggiore probabilità di avvio, ma effetto non significativo allo stadio di avanzamento ≥75%. Non dimostrata accelerazione fino al collaudo. Nessuna evidenza di spiazzamento delle gare ordinarie. Discrezionalità procedurale non appare il principale canale.",
    "effectSize": "Tab. 6.1 baseline PNRR attivi: +19 pp aggiudicazione (SE 0,01 in proporzioni), −10,22 giorni (SE 1,52), entrambi p<0,01. Tab. 6.2: +7 pp avvio, +5 pp avanzamento ≥25%, +3 pp ≥50% (tutti p<0,01), +1 pp ≥75% (non significativo). Indicatori di progresso stimati tramite input di lavoro, non SAL certificati. Definanziati: −2 pp ≥75% (p<0,01), possibile selezione.",
    "evidenceStrength": "moderata",
    "costsRequirements": "Non identificato il costo incrementale netto della governance. Richiede personale, competenze di gara, cronoprogrammi realistici, monitoraggio fisico e finanziario, coordinamento con stazioni qualificate e verifica del regime legale vigente; anticipazioni implicano fabbisogno di liquidità.",
    "limitations": [
      "Assegnazione non randomizzata; differenze non osservate fra contratti possono permanere dopo ponderazione ed effetti fissi.",
      "Separazione dei canali basata su ipotesi istituzionali e confronti fra capoluoghi e non capoluoghi; non stime sperimentali indipendenti.",
      "Misura di avanzamento basata su input di lavoro stimati, meno precisa verso fine lavori; non misura qualità, collaudo o impatto sociale.",
      "Occasional paper Banca d’Italia, non verificata peer review; microdati non replicati. Non stima specifica di Lamezia."
    ],
    "unintendedEffects": "Progetti rimossi dal PNRR mostrano progressione relativamente sfavorevole; possibile selezione e incertezza finanziaria. Nessuno spiazzamento rilevato sugli appalti ordinari; non dimostrata assenza di rischi di integrità, qualità o costi. Monitorare anche varianti, sospensioni e concorrenza.",
    "primarySource": {
      "label": "Comune di Lamezia Terme — Attuazione misure PNRR, esempio istituzionale di attuazione comunale",
      "url": "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr"
    },
    "evaluationStudies": [
      {
        "label": "Banca d’Italia — QEF 1016, giugno 2026",
        "url": "https://www.bancaditalia.it/pubblicazioni/qef/2026-1016/index.html?com.dotmarketing.htmlpage.language=1",
        "doi": "10.32057/0.QEF.2026.1016",
        "citation": "Accetturo, A., Baltrunaite, A., Lazzaro, E., Mancini, A. (2026). Do incentives and organizational innovations affect the performance of public administrations? Lessons from the Italian NRRP. QEF 1016, Tabelle 4.1, 6.1, 6.2, sezioni 5–9. PDF originale: https://www.bancaditalia.it/pubblicazioni/qef/2026-1016/QEF_1016_26.pdf?language_id=1"
      },
      {
        "label": "Italia Domani — Relazione sullo stato di attuazione del PNRR, sezione I",
        "url": "https://www.italiadomani.gov.it/content/dam/sogei-ng/documenti/Sezione%20I_III%20Relazione%20def.pdf",
        "citation": "Documentazione istituzionale sul modello per milestone e target, non valutazione indipendente."
      }
    ],
    "lastVerifiedAt": "2026-12-11",
    "transferabilityItaly": "Elevata rilevanza istituzionale; trasferire la gestione per fasi e obiettivi verificabili ai lavori ordinari, non le deroghe o condizioni speciali PNRR senza verifica normativa. Distinguere accelerazione di gara ed esecuzione.",
    "lameziaAdaptation": "Partire dall'elenco istituzionale PNRR (Via delle Rose, San Teodoro, Marinella, piste ciclabili) senza assumere stato attuale. Collegare CUP a CIG, fonte di finanziamento storicizzata, atti di gara, consegna lavori, SAL certificati, varianti, sospensioni, ultimazione, collaudo e apertura al pubblico; confrontare coorti omogenee PNRR/non PNRR. Non attribuire al Comune gli effetti medi nazionali.",
    "implementability": "medio_termine",
    "capacityDataNeeds": [
      "CUP e CIG con relazione uno-a-molti",
      "ANAC BDNCP, OpenCUP, atti comunali, dati ReGiS accessibili",
      "date previste ed effettive per fase, SAL, importi e varianti",
      "classificazione lavori, valore, complessità e stazione appaltante",
      "tracciamento fonti e revisioni, controllo qualità e integrità"
    ],
    "tags": [
      "Italia",
      "PNRR",
      "appalti",
      "lavori pubblici",
      "milestone",
      "capacità amministrativa",
      "CUP",
      "CIG",
      "ATT",
      "difference-in-differences"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-11",
        "note": "Parallel Search discovery ed espansione; studio originale Banca d’Italia verificato testualmente, Tab. 6.1 anche visivamente; screenshot Tab. 6.2 non accessibile, verificata testualmente. Fonte comunale e documentazione Italia Domani. Deduplicazione mirata tramite aggregatore, modulo appalti associati, ricerche PR e codice per autori/DOI/programma; non esaustiva. Distinto dal caso Unioni di Comuni per trattamento e studio."
      }
    ]
  }
];
