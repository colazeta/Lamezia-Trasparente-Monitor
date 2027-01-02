import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_29_EMILIA_ROMAGNA_GREEN_GRANTS: readonly EvidenceIntervention[] = [
  {
    "id": "emilia-romagna-green-municipalities-waste-tax-relief",
    "title": "Incentivi ai comuni virtuosi, riduzione TARI e riscossione",
    "authority": "Regione Emilia-Romagna, ATERSIR e comuni beneficiari",
    "territory": "Emilia-Romagna",
    "country": "Italia",
    "implementationYear": "2016–2018 (regime storico valutato)",
    "problem": "Produzione di rifiuto residuo e difficoltà di riscossione della tassa rifiuti.",
    "measure": "Contributi del Fondo d'ambito ai comuni virtuosi, destinati alla riduzione del carico tariffario degli utenti, nel regime storico 2016–2018.",
    "mechanism": "Trasferimento condizionato alla performance ambientale comunale; soglia storica di rifiuto residuo pro capite inferiore al 70% della media regionale dell'anno precedente. Non è una tariffazione puntuale individuale.",
    "population": "Comuni e utenze beneficiarie: 71, 83 e 95 comuni rispettivamente nelle annualità riportate nella tabella 1 dello studio.",
    "primaryArea": "fiscalita_entrate_riscossione",
    "secondaryAreas": [
      "rifiuti_pulizia_urbana",
      "ambiente_clima_energia"
    ],
    "interventionTypes": [
      "incentivo_economico",
      "regolazione"
    ],
    "tools": [
      "Fondo d'ambito",
      "agevolazione tariffaria finanziata",
      "misurazione dei rifiuti residui",
      "rendicontazione fiscale"
    ],
    "territorialScale": "regionale e comunale",
    "interventionStatus": "attuato nel periodo 2016–2018; disciplina successivamente modificata",
    "evaluationMethod": "Difference-in-differences con adozione scaglionata (Callaway–Sant'Anna) e matching con comuni di regioni confinanti; 976 osservazioni comunali-anno, 2013–2018.",
    "comparator": "Comuni comparabili di regioni confinanti non beneficiari; analisi alternativa con confronto interno alla regione.",
    "outcomes": [
      "Rapporto riscossioni di competenza / accertamenti TARI",
      "Accertamenti e riscossioni",
      "Placebo IMU"
    ],
    "results": "ATT aggregato +0,064 nel rapporto di riscossione; accertamenti inferiori e riscossioni sostanzialmente stabili. Coorte 2016 positiva; coorti 2017 e 2018 non statisticamente significative. Confronto interno alla regione +0,048; nessun risultato analogo per IMU. Il modello TWFE non restituisce la stessa evidenza positiva significativa.",
    "effectSize": "+6,4 punti percentuali (SE 0,02; p<0,01) nel rapporto di riscossione; coorte 2016 +7,9 punti; analisi alternativa interna +4,8 punti. Non incremento relativo del gettito o misura diretta dell'evasione.",
    "evidenceStrength": "moderata",
    "costsRequirements": "Circa 5 milioni di euro annui per l'incentivo specifico nel regime analizzato; agevolazione media pro capite pari a 6,86, 4,21 e 3,77 euro nelle tre annualità. Richiede fondo, dati ambientali e contabilità omogenea.",
    "limitations": [
      "Selezione dei comuni in funzione della performance ambientale; matching e pretrend (p=0,447) non eliminano ogni confondente.",
      "Eterogeneità tra coorti e sensibilità allo stimatore; nessuna replica indipendente dei microdati effettuata.",
      "Rapporto influenzato dal denominatore; non prova crescita degli incassi né riduzione del tax gap.",
      "Regime storico regionale, non automaticamente applicabile in Calabria."
    ],
    "unintendedEffects": "Non documentati nello studio come effetti causali; possibili rischi da monitorare: incentivi distorti nella misurazione dei rifiuti e distribuzione diseguale delle agevolazioni.",
    "primarySource": {
      "label": "ATERSIR – finanziamenti e agevolazioni del servizio rifiuti",
      "url": "https://www.atersir.it/servizio-rifiuti/finanziamenti-e-agevolazioni"
    },
    "evaluationStudies": [
      {
        "label": "Fiscal Studies – valutazione empirica",
        "url": "https://doi.org/10.1111/1475-5890.70026",
        "citation": "Giacobbe, Mosca, Ordine e Rose (2026), Fiscal Studies, doi:10.1111/1475-5890.70026",
        "doi": "10.1111/1475-5890.70026"
      }
    ],
    "lastVerifiedAt": "2026-12-29",
    "transferabilityItaly": "Media: esperienza italiana, subordinata alla disciplina vigente di finanziamento, tariffazione e competenza dell'autorità d'ambito.",
    "lameziaAdaptation": "Costruire baseline su accertamenti e incassi TARI per competenza, residui, rifiuto residuo pro capite e costo del servizio. Simulare una riduzione finanziata, non uno sconto privo di copertura, e valutarla con comparatori prima di estenderla.",
    "implementability": "strutturale",
    "capacityDataNeeds": [
      "Accertamenti e incassi TARI per anno e coorte",
      "Rifiuti residui pro capite e costo del servizio",
      "Copertura finanziaria e verifica normativa",
      "Comuni comparabili e pretrend"
    ],
    "tags": [
      "TARI",
      "riscossione",
      "Fondo d’ambito",
      "comuni virtuosi",
      "difference-in-differences"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-29",
        "note": "Prima acquisizione; Parallel Search e verifica articolo originale e fonte istituzionale. Distinto dai casi PAYT già censiti. Deduplicazione su 77 moduli, 3 moduli di aggiornamento e PR aperte."
      }
    ]
  }
];
