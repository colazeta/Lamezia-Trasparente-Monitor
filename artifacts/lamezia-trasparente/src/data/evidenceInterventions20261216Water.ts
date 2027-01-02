import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_16_WATER: readonly EvidenceIntervention[] = [
  {
    "id": "la-laguna-teidagua-smart-water-meter-feedback-2011",
    "title": "La Laguna: telelettura idrica, feedback sui consumi e avvisi personalizzati",
    "authority": "Comune di San Cristóbal de La Laguna e società mista Teidagua",
    "territory": "San Cristóbal de La Laguna, Tenerife",
    "country": "Spagna",
    "implementationYear": "Dal 2011; panel di valutazione 2010–2019",
    "problem": "Scarsità idrica, sottoregistrazione dovuta all'invecchiamento dei contatori e informazioni tardive sui consumi domestici.",
    "measure": "Sostituzione progressiva dei vecchi misuratori con dispositivi digitali; successiva installazione di antenne di telelettura, comunicazione agli utenti e accesso a consumi quasi in tempo reale con soglie di allerta configurabili.",
    "mechanism": "Separare l'effetto meccanico della misurazione dalla risposta comportamentale alla disponibilità di informazioni e notifiche tempestive.",
    "population": "Panel non bilanciato di 51.674 utenze domestiche, 37.751 sostituzioni del contatore e 19.569 utenze con antenna e comunicazione nel periodo; 11.054 di queste registrate al portale nel 2019.",
    "primaryArea": "ambiente_clima_energia",
    "secondaryAreas": [
      "digitalizzazione_servizi_online",
      "capacita_amministrativa_personale"
    ],
    "interventionTypes": [
      "infrastruttura_digitale",
      "infrastruttura_fisica",
      "informazione_trasparenza",
      "nudging_comunicazione"
    ],
    "tools": [
      "contatori digitali",
      "antenne di telelettura",
      "portale utenti",
      "lettera informativa",
      "allarmi personalizzati"
    ],
    "territorialScale": "Comunale, utenze residenziali del gestore",
    "interventionStatus": "Attuazione storica documentata; pagina comunale aggiornata maggio 2025 conferma Teidagua come gestore. Copertura della telelettura nel 2026 non verificata.",
    "evaluationMethod": "Event study per sostituzione misuratori; difference-in-differences con effetti fissi di utenza, anno ed età del misuratore per attivazione antenna e lettera; test pre-trend e placebo. Non RCT: assegnazione antenna basata anche sulla posizione del misuratore.",
    "comparator": "Utenze con misuratore digitale senza antenna nel periodo o con antenna installata in altro anno; per l'effetto meccanico, utenze sostituite in anni diversi.",
    "outcomes": [
      "consumo annuo misurato in m³",
      "effetto comportamentale dell'accesso a informazioni",
      "eterogeneità per consumi precedenti"
    ],
    "results": "Sostituzione vecchio contatore: consumo registrato circa +6%, non aumento necessariamente reale. Tabella 1: antenna e accesso alle informazioni −1,826 m³/utenza/anno (SE 0,584, p<0,01; 304.691 osservazioni), circa −2%; placebo anticipati non significativi. Tabella 3: sotto mediana iniziale +5,543 m³; sopra mediana −13,492 m³ (entrambi p<0,01). Tabella 2: utenti registrati con allarme −8,402 m³, ma adesione endogena: meccanismo suggestivo, non causalmente isolato.",
    "effectSize": "−1,826 m³ annui per utenza in media, circa −2%; IC95% normale approssimato da SE: −2,97 a −0,68 m³. Aumento misurato di circa 6% dopo sostituzione dei vecchi contatori distinto dall'effetto informativo.",
    "evidenceStrength": "moderata",
    "costsRequirements": "Costo incrementale e rapporto costi-benefici non verificati; necessari misuratori compatibili, connettività, portale, assistenza utenti, sicurezza e manutenzione.",
    "limitations": [
      "Assegnazione non randomizzata e ipotesi trend paralleli; test placebo non dimostrano assenza di confondimento variabile nel tempo.",
      "Modello a effetti fissi con adozione scaglionata: possibili problemi di ponderazione con effetti eterogenei.",
      "Selezione dei misuratori compatibili; escluso circa 20% della popolazione servita. Registrazione e allarmi endogeni.",
      "Manoscritto accettato consultato in trascrizione HTML dell'autore; PDF non accessibile direttamente. Nessuna replica sui microdati."
    ],
    "unintendedEffects": "Aumento stimato dei consumi tra utenti inizialmente sotto la mediana; possibile aumento delle bollette per correzione della sottoregistrazione, non quantificato. Rischi di esclusione digitale e privacy; nessuna stima causale delle perdite della rete pubblica.",
    "primarySource": {
      "label": "Comune di La Laguna — Servicio de Agua, Teidagua (maggio 2025)",
      "url": "https://www.lalaguna.es/servicios/servicios-municipales/servicio-de-agua/"
    },
    "evaluationStudies": [
      {
        "label": "Daminato et al. (2021), articolo originale",
        "url": "https://doi.org/10.1016/j.reseneeco.2021.101221",
        "doi": "10.1016/j.reseneeco.2021.101221",
        "citation": "Daminato, C., Diaz-Farina, E., Filippini, M. e Padrón-Fumero, N. (2021). The impact of smart meters on residential water consumption: Evidence from a natural experiment in the Canary Islands. Resource and Energy Economics 64, 101221."
      },
      {
        "label": "Manoscritto accettato caricato dall'autore, tabelle 1–3",
        "url": "https://www.researchgate.net/publication/348684418_The_Impact_of_Smart_Meters_on_Residential_Water_Consumption_Evidence_from_a_Natural_Experiment_in_the_Canary_Islands",
        "citation": "Versione 12 gennaio 2021, testo e tabelle originali."
      }
    ],
    "lastVerifiedAt": "2026-12-16",
    "transferabilityItaly": "Elevata per il principio di feedback tempestivo, subordinata alle competenze del gestore e dell'ente d'ambito; non trasferire automaticamente stime o costi.",
    "lameziaAdaptation": "Con Sorical e ARRICAL verificare copertura e funzionalità della telelettura; utilizzare MySorical e canali alternativi per un pilota di feedback e allarmi; misurare consumi a contatore invariato, accuratezza, accessibilità e perdite pubbliche separatamente. Fonte locale: https://www.soricalspa.com/servizi-commerciali/autolettura-del-contatore/",
    "implementability": "medio_termine",
    "capacityDataNeeds": [
      "copertura e data di sostituzione dei misuratori",
      "consumi pseudonimizzati per periodo e coorte",
      "adozione del portale e recapiti autorizzati",
      "bilanci idrici per distretto e registro guasti distinti",
      "protocollo valutativo e tutela dei dati"
    ],
    "tags": [
      "Tenerife",
      "Teidagua",
      "acqua",
      "smart metering",
      "telelettura",
      "difference-in-differences"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-16",
        "note": "Parallel Search discovery, fonte comunale e studio originale in HTML dell'autore, tabelle 1–3 verificate testualmente. Dedup mirata codice, PR, base e daily, non esaustiva."
      }
    ]
  },
  {
    "id": "el-alto-ccqq-sewerage-connection-campaign-2018",
    "title": "El Alto: Conéctate a la Ciudad Que Queremos — accompagnamento agli allacci fognari",
    "authority": "Ministero boliviano dell'Ambiente e dell'Acqua, UCP, gestore pubblico EPSAS, governo locale e organizzazioni territoriali; supporto BID e AECID",
    "territory": "El Alto, Distretto 8, 31 quartieri",
    "country": "Bolivia",
    "implementationYear": "2018 (11 settimane; follow-up settembre–ottobre 2019)",
    "problem": "Abitazioni non allacciate alla fognatura pur raggiunte dalla rete; barriere economiche, informative e organizzative.",
    "measure": "Campagna partecipata con comunicazione di massa, eventi educativi e culturali, incontri e visite domiciliari per facilitare gli allacci privati.",
    "mechanism": "Rendere comprensibili i passaggi tecnici, aumentare consapevolezza e motivazione, collegare famiglie e operatori locali; contributo separato delle componenti non identificato.",
    "population": "1.467 proprietà non allacciate all'inizio; 1.317 osservate al follow-up; 31 quartieri randomizzati (20 trattamento e 11 confronto).",
    "primaryArea": "salute_pubblica_locale",
    "secondaryAreas": [
      "ambiente_clima_energia",
      "housing_politiche_abitative",
      "partecipazione_democrazia_locale"
    ],
    "interventionTypes": [
      "nudging_comunicazione",
      "informazione_trasparenza",
      "partecipazione_codesign",
      "servizio_diretto",
      "partnership_pubblico_privato_terzo_settore"
    ],
    "tools": [
      "visite domiciliari",
      "teatro e fiere informative",
      "materiali audiovisivi",
      "coinvolgimento associazioni di quartiere e fornitori"
    ],
    "territorialScale": "Subcomunale, distretto urbano; programma locale di un intervento nazionale",
    "interventionStatus": "Campagna conclusa nel 2018; progetto IDB BO-L1034 chiuso; working paper luglio 2026.",
    "evaluationMethod": "Cluster RCT stratificato per numero di immobili non allacciati; ITT sui casi osservati, regressione OLS con controlli baseline e wild cluster bootstrap, preregistrazione AEARCTR-0003666.",
    "comparator": "Quartieri con comunicazione di massa; alcuni ricevono tardivamente visite ed eventi in misura ridotta. Non comparatore completamente non esposto.",
    "outcomes": [
      "allaccio fognario dichiarato",
      "allaccio di tutti i bagni",
      "qualità e costo dell'allaccio",
      "conoscenze manutentive",
      "diarrea infantile dichiarata"
    ],
    "results": "Tabella 3: allaccio +11,2 pp (SE 3,2 pp, p<0,01; controllo 43,7%); tutti i bagni +10 pp (p<0,01); cucina e lavanderia non significativi. Nei campioni con dati di allaccio: tempo −1,794 mesi (p<0,10), costo +241,106 bolivianos (p<0,05), verifica tecnica +11,2 pp (p<0,10), indice problemi −0,149 (p<0,05). Questi esiti condizionati all'allaccio possono risentire della selezione post-trattamento. Nessun effetto significativo su conoscenza manutentiva o diarrea infantile.",
    "effectSize": "+11,2 punti percentuali di allacci a circa 16 mesi, +26% relativo; IC95% normale approssimato +4,9–17,5 pp, non intervallo bootstrap ufficiale.",
    "evidenceStrength": "moderata",
    "costsRequirements": "Appendice G: costo allocato da budget, non consuntivo, 60.472 USD; circa 96 allacci incrementali stimati su 855 proprietà trattate osservate, 631 USD per allaccio incrementale; 461 USD considerando solo eventi e visite. Non prova di superiorità economica rispetto a sussidi; costo fisico medio dichiarato circa 170 USD, non comprensivo di tutti gli oneri.",
    "limitations": [
      "31 cluster, attrition complessiva 10,2%, tasso di risposta circa 3 pp inferiore nel trattamento; possibile selezione.",
      "Outcome primario autodichiarato, non verifica tecnica universale; controlli parzialmente esposti e spillover possibili.",
      "Pacchetto indivisibile, esiti di qualità/costo condizionati all'allaccio e non automaticamente causali per la popolazione.",
      "Working paper, peer review non accertata; potenza ridotta per salute e nessuna replica dei microdati."
    ],
    "unintendedEffects": "Maggiore costo dichiarato di allaccio nei campioni osservati; possibili barriere distributive per famiglie vulnerabili. Nessuna riduzione della diarrea infantile dimostrata; effetti di lungo termine non verificati.",
    "primarySource": {
      "label": "BID — progetto BO-L1034, programma acqua e fognatura periurbana",
      "url": "https://www.iadb.org/en/project/BO-L1034"
    },
    "evaluationStudies": [
      {
        "label": "Martinez et al. (2026), working paper originale",
        "url": "https://publications.iadb.org/publications/english/document/Flushing-out-Barriers-to-Sewerage-Connections-Results-from-a-Cluster-Randomized-Trial-in-El-Alto-Bolivia.pdf",
        "doi": "10.18235/0014479",
        "citation": "Martinez, S., Mecerreyes, C., Sanchez-Decotto, M. e Vidal Fuertes, C. (2026). Flushing Out Barriers to Sewerage Connections: Results from a Cluster Randomized Trial in El Alto, Bolivia. IDB-WP-01787, luglio, tabella 3 e appendice G."
      },
      {
        "label": "BID — nota attuativa 2020, Box 1",
        "url": "https://publications.iadb.org/publications/english/document/The-Last-Mile-Challenge-of-Sewage-Services-in-Latin-America-and-the-Caribbean.pdf?download=true",
        "citation": "Sturzenegger, Vidal e Martinez (2020). The Last Mile Challenge of Sewage Services in Latin America and the Caribbean, IDB-TN-2017. Documentazione del programma e collaborazione locale; non replica indipendente."
      }
    ],
    "lastVerifiedAt": "2026-12-16",
    "transferabilityItaly": "Applicabile al problema dell'ultimo miglio laddove esistano deficit di allaccio verificati, con gestore, ente d'ambito, disciplina scarichi e supporto economico appropriato; non assumere analoghe condizioni in Italia.",
    "lameziaAdaptation": "Mappare con Sorical e ARRICAL gli immobili raggiungibili ma non allacciati, identificare barriere tecniche e amministrative; solo ove documentate, sperimentare sportello tecnico, visite volontarie e accompagnamento alle pratiche. Verificare tecnicamente allacci e sostenibilità economica, pubblicando soltanto aggregati.",
    "implementability": "medio_termine",
    "capacityDataNeeds": [
      "copertura georeferenziata della rete fognaria",
      "allacci attivi e potenziali aggregati",
      "diagnosi ostacoli e costi privati",
      "accordo con gestore ed ente d'ambito",
      "indicatori verificati di allaccio, costi e qualità"
    ],
    "tags": [
      "El Alto",
      "EPSAS",
      "fognatura",
      "ultimo miglio",
      "cluster RCT",
      "edutainment"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-16",
        "note": "Parallel Search discovery; paper originale tabella 3 e appendice G verificate anche visivamente; fonte BID attuativa. Dedup mirata codice, PR, base e daily, non esaustiva."
      }
    ]
  }
];
