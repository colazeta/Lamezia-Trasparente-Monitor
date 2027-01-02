import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_31_CHILE_LIGHTING: readonly EvidenceIntervention[] = [
  {
    "id": "chile-public-lighting-replacement-2016-2018",
    "title": "Cile: rinnovo dell'illuminazione pubblica e sicurezza urbana",
    "authority": "Ministerio de Energía, Subsecretaría de Energía e municipalità partecipanti",
    "territory": "101 municipalità cilene trattate; 244 non trattate nel campione",
    "country": "Cile",
    "implementationYear": "2016–2018 (programma lanciato nel 2015; valutazione 2015–2019)",
    "problem": "Illuminazione pubblica da ammodernare e sicurezza degli spazi pubblici.",
    "measure": "Sostituzione degli apparecchi di illuminazione pubblica nell'ambito del programma nazionale 200.000 luminarias; il numero nel nome del programma è un obiettivo, non il totale consuntivo accertato.",
    "mechanism": "Migliorare visibilità e qualità dell'illuminazione; eventuale deterrenza e controllo informale sono meccanismi ipotizzati, non isolati empiricamente.",
    "population": "Residenti e utenti degli spazi pubblici di 345 municipalità analizzate; 101 trattate (12 nel 2016, 72 nel 2017, 17 nel 2018).",
    "primaryArea": "sicurezza_urbana_prevenzione",
    "secondaryAreas": [
      "ambiente_clima_energia",
      "mobilita_spazio_pubblico"
    ],
    "interventionTypes": [
      "infrastruttura_fisica"
    ],
    "tools": [
      "Sostituzione apparecchi di illuminazione",
      "Registri amministrativi di implementazione",
      "Statistiche municipali e di sicurezza"
    ],
    "territorialScale": "Programma nazionale con attuazione municipale; analisi a livello di municipalità.",
    "interventionStatus": "Sostituzioni documentate nello studio per il periodo 2016–2018; stato attuale del programma e consuntivo nazionale non verificati.",
    "evaluationMethod": "Studio osservazionale con confronto pre/post (2015 e 2019), stratificazione e matching per propensity score su covariate osservate. Non randomizzato; non equivale a una sperimentazione controllata.",
    "comparator": "244 municipalità non interessate dall'ammodernamento nel periodo analizzato; confronti aggiustati mediante propensity score.",
    "outcomes": [
      "Tassi di reati registrati in spazio pubblico per 10.000 abitanti",
      "Categorie di disordine registrato, definite secondo la classificazione cilena"
    ],
    "results": "Associazione negativa statisticamente significativa per la categoria surprise robbery in tutte le specificazioni riportate; riduzioni anche per alcune categorie di disordine. Nessuna riduzione statisticamente significativa al 5% dei reati aggregati o delle rapine violente. Non si dimostra un effetto generale sulla criminalità.",
    "effectSize": "Surprise robbery: differenze stimate da −1,67 a −2,50 episodi per 10.000 abitanti (tab. 3), pari a −19,93% / −29,84% rispetto alla media 2015 di 8,38 (tab. 4). Intervallo tra specificazioni, non intervallo di confidenza; nessuna stima trasferibile a Lamezia.",
    "evidenceStrength": "da_verificare",
    "costsRequirements": "Costo consuntivo per municipalità e risparmio energetico effettivo non accertati. Per l'adattamento occorrono inventario, titolarità e contratto di gestione, verifiche illuminotecniche, costi e manutenzione.",
    "limitations": [
      "Possibile confondimento non osservato e selezione delle municipalità; il propensity score non elimina questi rischi.",
      "Solo un anno pre e uno post nel confronto degli esiti; non si verifica robustamente la dinamica antecedente e successiva.",
      "Denunce e registrazioni possono risentire di variazioni nella rilevazione; eterogeneità attuativa.",
      "Gli autori non distinguono nuove installazioni da ammodernamenti di sistemi esistenti.",
      "Categorie di reato e disordine dipendono dal contesto giuridico cileno; non equivalgono automaticamente alle fattispecie italiane.",
      "Microdati non riprodotti indipendentemente; gli autori indicano disponibilità su richiesta."
    ],
    "unintendedEffects": "Non verificati sistematicamente; le stime per rapine violente non mostrano un miglioramento significativo. Monitorare localmente abbagliamento, inquinamento luminoso, costi e possibili spostamenti di eventi; non sono effetti accertati del programma.",
    "primarySource": {
      "label": "Ministerio de Energía de Chile — lancio del programma, 19 maggio 2015",
      "url": "https://energia.gob.cl/noticias/se-lanza-programa-de-recambio-masivo-de-alumbrado-publico"
    },
    "evaluationStudies": [
      {
        "label": "Frontiers in Sociology — articolo originale, tabelle 3 e 4",
        "url": "https://doi.org/10.3389/fsoc.2025.1541359",
        "doi": "10.3389/fsoc.2025.1541359",
        "citation": "Cadena-Urzúa, P., Guardiola, J. e Montes, F. (2025). The impact of public lighting improvement on crimes and incivilities reduction in Chile. Frontiers in Sociology, 10, 1541359."
      }
    ],
    "lastVerifiedAt": "2026-12-31",
    "transferabilityItaly": "Trasferibile il processo di inventario, ammodernamento e valutazione comparativa; non le percentuali di riduzione dei reati. Verificare norme tecniche, competenze, inquinamento luminoso e governance contrattuale.",
    "lameziaAdaptation": "Censire guasti, tecnologia, tempi di ripristino e percorsi pedonali; definire priorità tecniche e di accessibilità con gestore e uffici competenti. Se si attua un rinnovo programmato, usare un rollout scaglionato con comparatori e indicatori predefiniti su qualità del servizio, consumi, fruibilità e, ove disponibili e aggregati, sicurezza. Nessuna efficacia locale presunta.",
    "implementability": "medio_termine",
    "capacityDataNeeds": [
      "Inventario GIS e titolarità dei punti luce",
      "Ticket guasti, tempi di ripristino, consumi e costi",
      "Misure illuminotecniche, baseline e comparatori",
      "Dati aggregati di sicurezza ove disponibili e legittimamente utilizzabili"
    ],
    "tags": [
      "Cile",
      "illuminazione pubblica",
      "sicurezza urbana",
      "propensity score matching",
      "valutazione osservazionale"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-31",
        "note": "Discovery Parallel Search, verifica articolo originale e fonte ministeriale; tabelle 3–4 controllate, nessuna replica indipendente. Candidato da verificare, PR draft; distinta da Newark e Philadelphia."
      }
    ]
  }
];
