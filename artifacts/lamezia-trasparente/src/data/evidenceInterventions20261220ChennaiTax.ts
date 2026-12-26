import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_20_CHENNAI_TAX: readonly EvidenceIntervention[] = [
  {
    "id": "chennai-property-tax-reassessment-public-private-2023",
    "title": "Chennai: accertamento immobiliare tramite ispettori pubblici e operatori esterni",
    "authority": "Greater Chennai Corporation (GCC), con Governo del Tamil Nadu e ricercatori",
    "territory": "Chennai, Tamil Nadu",
    "country": "India",
    "implementationYear": "2023 (sperimentazione aprile–3 giugno; outcome fiscali 2023–2024)",
    "problem": "Immobili potenzialmente sottovalutati e capacità ispettiva limitata; scelta tra gestione interna e affidamento esterno.",
    "measure": "Riesame delle caratteristiche immobiliari da parte di ispettori municipali o di tre imprese esterne; contratti a tariffa fissa o con incentivo; selezione iniziale attraverso dati GIS e autodichiarazioni.",
    "mechanism": "Conoscenza locale, esperienza tecnica, maggiore capacità di accedere agli immobili e tempo dedicato alla verifica; sono meccanismi supportati da analisi accessorie, non isolati causalmente.",
    "population": "199 wards randomizzati; circa 279.000 immobili individuati inizialmente; 206.257 osservazioni nell'analisi principale (prima lista di strade trattabili e controlli).",
    "primaryArea": "fiscalita_entrate_riscossione",
    "secondaryAreas": [
      "capacita_amministrativa_personale",
      "procurement_spesa_pubblica",
      "digitalizzazione_servizi_online"
    ],
    "interventionTypes": [
      "enforcement_controllo",
      "modifica_organizzativa_processo",
      "targeting_data_analytics",
      "procurement_contract_design"
    ],
    "tools": [
      "GIS e autodichiarazioni per individuare discrepanze",
      "ispezioni e misurazioni",
      "contratti a tariffa fissa o incentivata",
      "archivi delle somme dovute e dei pagamenti",
      "rilevazioni indipendenti di accuratezza"
    ],
    "territorialScale": "Città, con randomizzazione per ward e segmento stradale.",
    "interventionStatus": "Sperimentazione effettivamente avviata nell'aprile 2023 e interrotta il 3 giugno 2023 dopo proteste e sensibilità politiche. Non risulta dimostrata l'adozione a regime della configurazione migliore.",
    "evaluationMethod": "RCT a due stadi: assegnazione dei 199 wards a operatori pubblici (25%), privati a tariffa fissa (50%) o incentivata (25%); randomizzazione di segmenti stradali all'interno dei wards. Analisi ITT con effetti fissi di ward e SE cluster; stime IV/2SLS per l'effetto del riesame effettuato. Working paper non peer-reviewed.",
    "comparator": "Segmenti non assegnati al riesame e assegnazione a operatori privati; confronto tra i due tipi di contratto privato.",
    "outcomes": [
      "probabilità di riesame completato",
      "imposta richiesta per immobile",
      "imposta effettivamente versata",
      "accuratezza rispetto a rilevazione indipendente"
    ],
    "results": "Manoscritto novembre 2025, Tabella 2: ITT imposta versata +1.869,38 rupie per immobile assegnato al pubblico contro +797,01 al privato rispetto al controllo; differenza significativa (p arrotondato 0,00). Imposta richiesta +2.867,13 vs +1.454,73 rupie. Completamento ad aprile 2024: effetti +47,1 vs +37,7 punti percentuali; p della differenza 0,050. IV: incassi +3.964,66 vs +2.116,19 rupie. Tabella 4 (1.481 osservazioni, immobili riesaminati): errore assoluto normalizzato superiore di 0,156 per i privati; confronto condizionato al riesame, potenziale selezione. Non risultano differenze statisticamente significative tra i contratti privati fissi e incentivati sugli outcome principali.",
    "effectSize": "ITT incassi: differenza pubblico–privato +1.072,37 rupie per immobile assegnato (1.869,38−797,01); circa 2,35 volte l'effetto del privato. IV: +3.964,66 vs +2.116,19 rupie, circa 69,3% vs 37,0% della media del controllo (5.721,16 rupie); valori ricalcolati dalla Tabella 2, non incrementi dell'intero gettito cittadino.",
    "evidenceStrength": "moderata",
    "costsRequirements": "449 giornate-persona pubbliche e 808 private riportate nello studio; non costituiscono un confronto completo dei costi economici. Tre imprese partecipanti; necessari personale formato, dati interoperabili, procedure e controlli di qualità. Nessuna stima verificata di beneficio netto trasferibile.",
    "limitations": [
      "Working paper; versione integrale novembre 2025 verificata, versione NBER agosto 2026 verificata tramite abstract ma PDF non accessibile.",
      "Interruzione precoce, noncompliance e orizzonte breve; effetti ITT validi per l'offerta nel contesto studiato, IV subordinato alle relative ipotesi.",
      "Solo tre imprese hanno accettato i prezzi; risultati non generalizzabili a ogni affidamento.",
      "Verifica di accuratezza su immobili riesaminati e raggiunti, con possibile selezione; non equivale a verifica indipendente di ogni accertamento.",
      "Divergenza nel titolo della colonna 1 della Tabella 2 (aprile 2023) rispetto alla nota/testo (agosto 2023); utilizzato il dato aprile 2024 della colonna 2.",
      "Il sistema tributario indiano non coincide con IMU/TARI; non inferire evasione o illegittimità da una discrepanza GIS."
    ],
    "unintendedEffects": "Interruzione per proteste e sensibilità politiche; ritardo di circa 16 mesi nei pagamenti ai fornitori riportato dagli autori. Costi di contestazione, fiducia e distribuzione dei carichi non identificati causalmente.",
    "primarySource": {
      "label": "Greater Chennai Corporation — atti del Consiglio del 2 marzo 2023, p. 98, gare per riesame con tariffa fissa e incentivata",
      "url": "https://chennaicorporation.gov.in/council/resolution/Council%20Resolution%2002.03.2023.pdf#page=98"
    },
    "evaluationStudies": [
      {
        "label": "Duflo, Hanna, Olken e Tandon — manoscritto integrale novembre 2025",
        "url": "https://remahanna.scholars.harvard.edu/sites/g/files/omnuum3176/files/2025-11/TNPT_Paper.pdf",
        "citation": "The Limits of Government Outsourcing: Property Tax Re-Assessments in India, novembre 2025, sezioni 2.2, 4.2–4.3 e Tabelle 2, 4, 7."
      },
      {
        "label": "NBER Working Paper 35610 (agosto 2026), stessa ricerca; abstract",
        "url": "https://www.nber.org/papers/w35610",
        "doi": "10.3386/w35610",
        "citation": "Duflo, E., Hanna, R., Olken, B. A., & Tandon, S. (2026). The Limits of Government Outsourcing: Property Tax Re-Assessments in India."
      }
    ],
    "lastVerifiedAt": "2026-12-20",
    "transferabilityItaly": "Trasferibile il metodo di confronto tra assetti organizzativi, non la formula fiscale o gli effetti quantitativi. Verificare competenze, disciplina tributaria, protezione dei dati e diritti dei contribuenti.",
    "lameziaAdaptation": "Il Comune documentava nel 2021 accertamenti elaborati internamente e supporto esterno per stampa, imbustamento e rendicontazione (https://www.comune.lamezia-terme.cz.it/it/news/tributi-comunali-avviso); non prova l'assetto attuale. Censire funzioni interne ed esterne, misurare somme effettivamente riscosse al netto di annullamenti, costi, tempi, accuratezza e reclami. Pilotare controlli di qualità su campioni e confronti tra workflow omogenei, nel rispetto delle competenze. Pubblicare solo statistiche aggregate.",
    "implementability": "medio_termine",
    "capacityDataNeeds": [
      "inventario delle funzioni e contratti",
      "dati tributari e catastali con accessi autorizzati",
      "pagamenti, annullamenti, rettifiche e ricorsi",
      "campioni di verifica indipendente",
      "costi completi, tempi, formazione e misure privacy"
    ],
    "tags": [
      "India",
      "Chennai",
      "fiscalità immobiliare",
      "RCT",
      "outsourcing",
      "capacità amministrativa",
      "accuratezza",
      "GIS"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-20",
        "note": "Discovery Parallel Search e web; verifica diretta del manoscritto novembre 2025 (Tabelle 2 e 4 anche visivamente), abstract NBER 2026 e atti GCC p. 98. Deduplicazione su base/daily, ricerche codice/PR e confronto con caso italiano già registrato; scansione completa dei moduli non riuscita per limite chiamate. Stime ITT privilegiate, IV e limiti esplicitati; nessuna replica sui microdati."
      }
    ]
  }
];
