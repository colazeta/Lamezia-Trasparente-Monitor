import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_03_NYC_TURN_CALMING: readonly EvidenceIntervention[] = [
  {
    "id": "nyc-turn-traffic-calming-intersections-2016",
    "title": "New York — Ridisegno delle svolte agli incroci per la sicurezza dei pedoni",
    "authority": "New York City Department of Transportation (NYC DOT)",
    "territory": "New York City",
    "country": "Stati Uniti",
    "implementationYear": "2016 (avvio del programma; analisi 2015–2019)",
    "problem": "Rischio di investimento dei pedoni durante le svolte dei veicoli agli incroci, in particolare quando la geometria consente svolte veloci o tagli di traiettoria.",
    "measure": "Turn Calming Program, parte di Vision Zero: delimitatori flessibili, cordoli, segnaletica e altri elementi fisici per guidare la traiettoria di svolta; configurazioni diverse per tipo di intersezione.",
    "mechanism": "Indurre svolte più lente e controllate e migliorare la visibilità dei pedoni mediante la geometria stradale, anziché affidarsi esclusivamente al controllo sanzionatorio.",
    "population": "Utenti stradali, soprattutto pedoni e ciclisti. Studio sul turn calming: 978 siti, 457 trattati nel periodo 2015–2019 e 521 trattati successivamente nel 2020–2023; 58.680 sito-mese.",
    "primaryArea": "mobilita_spazio_pubblico",
    "secondaryAreas": [
      "salute_pubblica_locale",
      "sicurezza_urbana_prevenzione",
      "urbanistica_rigenerazione"
    ],
    "interventionTypes": [
      "infrastruttura_fisica",
      "targeting_data_analytics"
    ],
    "tools": [
      "segnaletica orizzontale",
      "cordoli e delineatori",
      "dati georeferenziati sugli incidenti",
      "rilievi della geometria stradale"
    ],
    "territorialScale": "Comunale; singole intersezioni",
    "interventionStatus": "Programma operativo: NYC DOT riporta 1.236 intersezioni migliorate al 31 dicembre 2025 e pianificazione della fase 11.",
    "evaluationMethod": "Esperimento naturale, staggered difference-in-differences con regressione logistica a effetti fissi di sito e tempo. Outcome binario per sito-mese entro 100 piedi (circa 30,5 m). Analisi separate per tre tipologie di intervento e verifiche di sensibilità. Analisi di sensibilità spaziale bayesiana e stime group-time ATT di Callaway–Sant’Anna, con risultati sostanzialmente simili secondo gli autori.",
    "comparator": "Intersezioni identificate per la stessa tipologia di intervento e trattate soltanto nel 2020–2023, dunque non ancora trattate nel periodo di osservazione 2015–2019.",
    "outcomes": [
      "presenza mensile di incidenti con lesioni a pedoni",
      "presenza mensile di incidenti mortali per pedoni",
      "incidenti con lesioni o morte di ciclisti",
      "eterogeneità per lunghezza dei tratti stradali"
    ],
    "results": "Associazione favorevole per il turn calming sugli incidenti con pedoni feriti o deceduti; per ciclisti e per le altre due misure studiate (attraversamenti ad alta visibilità e speed humps) gli intervalli includono il valore nullo. Associazione più marcata nel quartile di tratti stradali più lunghi. I dati amministrativi DOT sul programma sono separati dalle stime della ricerca.",
    "effectSize": "Roberts et al., Tab. 2: OR 0,82 (IC95% 0,72–0,92) per incidenti con pedoni feriti o deceduti; OR 0,84 (0,74–0,95) per lesioni; OR 0,20 (0,08–0,47) per decessi. Tab. 3: quartile tratti più lunghi OR 0,70 (0,55–0,88) per lesioni o decessi. Si tratta di odds di almeno un evento per sito-mese, non percentuali di riduzione del conteggio cittadino degli incidenti o dei decessi. Eventi mortali rari. Per ciclisti feriti o deceduti OR 0,89 (0,74–1,07); per pedoni feriti o deceduti: attraversamenti ad alta visibilità OR 0,94 (0,49–1,80), speed humps OR 0,91 (0,80–1,02). Tab. 1: 112 sito-mese con decessi pedonali su 58.680 (0,19%), non 112 persone distinte.",
    "evidenceStrength": "moderata",
    "costsRequirements": "Interventi fisici relativamente leggeri secondo gli autori, ma costo unitario e beneficio monetario netto non quantificati nella valutazione citata; servono progettazione, installazione, manutenzione, verifica di accessibilità e transito dei mezzi di soccorso.",
    "limitations": [
      "Timing di installazione non randomizzato; possibile selezione residua, regressione verso la media e interventi concomitanti.",
      "Modello a effetti fissi con adozione scaglionata: possibili problemi di eterogeneità temporale degli effetti; non equivale a randomizzazione.",
      "Dati di polizia, mancata osservazione di molti quasi incidenti e collisioni minori; outcome binario, non tassi per flusso pedonale.",
      "Decessi rari e generalizzabilità limitata a una città; stima del sottogruppo per lunghezza non costituisce soglia operativa causale.",
      "Non replicati indipendentemente i calcoli sui microdati."
    ],
    "unintendedEffects": "Non quantificati spostamento del traffico, effetti su bus e mezzi di soccorso, accessibilità o manutenzione; valutare localmente prima di estendere il programma.",
    "primarySource": {
      "label": "NYC DOT — Turn Calming Program, configurazioni, localizzazioni e stato del programma",
      "url": "https://www.nyc.gov/html/dot/html/pedestrians/turn-calming.shtml"
    },
    "evaluationStudies": [
      {
        "label": "Roberts et al. (2025) — articolo originale, Injury Prevention",
        "url": "https://injuryprevention.bmj.com/content/31/5/420.full",
        "citation": "Roberts LE et al. (2025). Physical environmental roadway interventions and injury and death for vulnerable road users: a natural experiment in New York City. Injury Prevention 31(5), 420–423. Tabelle 2–3.",
        "doi": "10.1136/ip-2023-045219"
      }
    ],
    "lastVerifiedAt": "2026-12-03",
    "transferabilityItaly": "Buona per il principio di progettazione delle svolte, condizionata alla geometria locale, alle norme italiane vigenti, alle competenze dell'ente proprietario e alla verifica tecnica. Non trasferire direttamente le configurazioni o le dimensioni statunitensi.",
    "lameziaAdaptation": "Integrare nel PGTU (https://www.comune.lamezia-terme.cz.it/it/page/161099) un inventario georeferenziato dei conflitti pedone-veicolo in svolta; selezionare pochi incroci con evidenza di criticità, verificare visibilità e traiettorie dei mezzi, sperimentare configurazioni reversibili autorizzate e confrontare velocità di svolta, precedenze e incidenti con incroci comparabili. Nessun incrocio locale identificato come critico senza dati.",
    "implementability": "medio_termine",
    "capacityDataNeeds": [
      "dati incidenti georeferenziati e dinamica del sinistro",
      "flussi pedonali e veicolari, velocità di svolta e geometria",
      "competenza tecnica, verifica normativa e accessibilità",
      "costi di installazione e manutenzione, comparatori e monitoraggio pluriennale"
    ],
    "tags": [
      "New York",
      "Vision Zero",
      "sicurezza pedonale",
      "incroci",
      "turn calming",
      "difference-in-differences"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-03",
        "note": "Parallel Search discovery ed espansione; verifica dei risultati e del metodo nel testo originale indicizzato dall'editore BMJ e fonte NYC DOT; accesso diretto HTML/PDF BMJ non riuscito, nessuna verifica visiva. Deduplica mediante ricerche PR per trattamento/autori/DOI e lettura dei moduli NYC e Pasos Seguros pertinenti; scansione totale non completata. Distinto dalle speed cameras e da Safe Routes to School. Successiva estrazione diretta riuscita dai testi originali BMJ e manoscritto PMC via Parallel Fetch; Tabelle 1–3 verificate testualmente, incluse analisi di sensibilità e risultati nulli; nessun controllo visivo. Completata successivamente la scansione diretta per termini e DOI su tutti i 77 moduli importati dall'aggregatore di main, senza riscontri equivalenti. Segnalata nella PR una possibile duplicazione preesistente delle speed cameras, separata da questo intervento."
      }
    ]
  }
];
