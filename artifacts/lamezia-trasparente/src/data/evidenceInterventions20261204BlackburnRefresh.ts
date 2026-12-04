import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_04_BLACKBURN_REFRESH: readonly EvidenceIntervention[] = [
  {
    "id": "blackburn-darwen-refresh-free-leisure-2008",
    "title": "Blackburn with Darwen — Accesso gratuito agli impianti sportivi e accompagnamento all'attività fisica",
    "authority": "Blackburn with Darwen Borough Council e NHS (Primary Care Trust)",
    "territory": "Blackburn with Darwen, Inghilterra",
    "country": "Regno Unito",
    "implementationYear": "2008 (luglio; estensione alle fasce di età adulte entro aprile 2009)",
    "problem": "Bassa partecipazione all'attività fisica e disuguaglianze socioeconomiche; costo di accesso e altre barriere alla fruizione degli impianti.",
    "measure": "Programma re:fresh: accesso gratuito a piscine e palestre comunali per circa il 90% degli orari di apertura di nove impianti, accompagnato da promozione, operatori di comunità e supporto individuale.",
    "mechanism": "Rimuovere la barriera economica e facilitare la partecipazione di persone inattive attraverso orientamento, motivazione, volontari e attività di prova.",
    "population": "Persone che vivono, lavorano o sono registrate presso un medico di base nel borough; estensione progressiva agli adulti. Popolazione territoriale 147.489 secondo lo studio; survey nazionale 1.763.780 adulti, non tutti locali o beneficiari.",
    "primaryArea": "salute_pubblica_locale",
    "secondaryAreas": [
      "welfare_inclusione_servizi_sociali",
      "capacita_amministrativa_personale"
    ],
    "interventionTypes": [
      "incentivo_economico",
      "servizio_diretto",
      "partnership_pubblico_privato_terzo_settore",
      "nudging_comunicazione"
    ],
    "tools": [
      "tariffe di accesso agevolate",
      "health trainers",
      "operatori e volontari di comunità",
      "promozione del servizio",
      "sistema informativo delle presenze"
    ],
    "territorialScale": "Comunale; nove strutture nella configurazione storica",
    "interventionStatus": "Intervento valutato 2008–2014; nel 2016 introduzione di tariffa £1. Pagina ufficiale Move More for Less documenta un'offerta successiva fino a marzo 2026; non confermata la prosecuzione di quelle specifiche condizioni a dicembre 2026.",
    "evaluationMethod": "Serie temporale interrotta (14 trimestri pre e 26 post, dati amministrativi 2005–2014, regressione log-lineare con correzione Newey-West e stagionalità); difference-in-differences con Active People Survey, 2005–2007 vs 2008–2014, pesi e covariate; comparatori alternativi e data di avvio 2009 in sensibilità.",
    "comparator": "Per le presenze: proiezione della tendenza pre-intervento; per la partecipazione: resto dell'Inghilterra, con analisi di sensibilità rispetto ad altri enti deprivati.",
    "outcomes": [
      "accessi a piscine e palestre",
      "quota di adulti con almeno una sessione moderata di palestra o nuoto di 30 minuti nelle ultime quattro settimane",
      "quota di adulti con sport o attività ricreativa moderata per almeno 30 minuti in almeno 12 giorni nelle ultime quattro settimane",
      "eterogeneità socioeconomica"
    ],
    "results": "Aumento di accessi e partecipazione complessiva; miglioramenti più marcati nei gruppi socioeconomici svantaggiati. Per l'attività fisica generale non significativo nei gruppi più avvantaggiati. Non identificato separatamente l'effetto della gratuità rispetto all'accompagnamento; non misurati esiti clinici.",
    "effectSize": "Higgerson et al. (2018): ITS RR 1,64 (IC95% 1,43–1,89), +26.400 accessi/trimestre stimati nel 2008–2014, non utenti distinti. DiD palestra/nuoto +3,9 punti percentuali (IC95% 3,6–4,1); attività fisica generale +1,9 pp (1,7–2,1); gruppo routine/manuale +3,6 pp (3,3–3,8) per attività fisica generale e +4,7 pp (4,4–5,0) per palestra/nuoto. IC come pubblicati, non replicati indipendentemente.",
    "evidenceStrength": "moderata",
    "costsRequirements": "2008–2014: £6 milioni di contributo NHS oltre £22 milioni di finanziamento ordinario comunale per gli impianti; outreach circa £2 milioni nel periodo (non sommare automaticamente alle altre voci). Cinque FTE health trainers, due FTE operatori di comunità. Costo-efficacia non stabilita.",
    "limitations": [
      "Un solo ente trattato; cambiamenti locali concomitanti e trend controfattuali non garantiti.",
      "Serie delle presenze senza controllo esterno; accessi non equivalgono a persone uniche.",
      "Survey telefonica autoriferita con tasso di risposta 27,1–27,8%; possibili errori di registrazione e selezione.",
      "Pacchetto congiunto, impossibile isolare il contributo della tariffa; trasferibilità condizionata alla vicinanza e capacità degli impianti.",
      "Costi-benefici, esiti clinici e persistenza dopo la modifica tariffaria non dimostrati; microdati non rianalizzati."
    ],
    "unintendedEffects": "Possibili congestione, sostituzione di attività già praticate, riduzione dei ricavi e accesso diseguale; non quantificati come effetti causali nello studio. Monitorare anche utenti paganti, capacità e distribuzione dei benefici.",
    "primarySource": {
      "label": "BwD Leisure — Move More for Less (offerta successiva); programma storico attestato anche da verbale Joint Council/PCT Partnership Board 25 giugno 2008 e coautore del Council",
      "url": "https://bwdleisure.com/movemoreforless/"
    },
    "evaluationStudies": [
      {
        "label": "Higgerson et al. (2018) — articolo originale",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5868528/",
        "citation": "Higgerson J, Halliday E, Ortiz-Nunez A, Brown R, Barr B. Impact of free access to leisure facilities and community outreach on inequalities in physical activity: a quasi-experimental study. Journal of Epidemiology & Community Health 72:252–258. https://jech.bmj.com/content/72/3/252",
        "doi": "10.1136/jech-2017-209882"
      }
    ],
    "lastVerifiedAt": "2026-12-04",
    "transferabilityItaly": "Buona per il principio di agevolazioni e accompagnamento; richiede verifica della concessione, del bilancio, della capacità e coordinamento con ASP e realtà sportive. Non estrapolare i coefficienti inglesi.",
    "lameziaAdaptation": "Partire dalla piscina comunale di via Giovanni De Sensi (scheda del Comune https://comune.lamezia-terme.cz.it/it/vivere/702730, aggiornata 20 giugno 2024); verificare tariffario e concessione vigenti, presenze e fasce sottoutilizzate; testare accessi agevolati e accompagnamento per persone inattive, con ASP e associazioni sportive, confrontando partecipazione e costi con fasce o gruppi comparabili. Nessuna criticità di accesso locale accertata.",
    "implementability": "medio_termine",
    "capacityDataNeeds": [
      "tariffe e concessioni vigenti",
      "presenze distinte da utenti unici e capacità per fascia",
      "baseline di attività fisica, accessibilità e indicatori socioeconomici aggregati",
      "costi marginali e ricavi persi, comparatori e valutazione a 6–12 mesi"
    ],
    "tags": [
      "re:fresh",
      "Blackburn with Darwen",
      "attività fisica",
      "sport",
      "equità",
      "tariffe",
      "difference-in-differences"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-04",
        "note": "Discovery ed espansione tramite Parallel Search; verifica testuale dei risultati e metodi su fonti originali BMJ e PMC tramite Parallel Fetch (accesso browser bloccato), fonte istituzionale BwD Leisure verificata direttamente; verbale storico indicizzato, accesso PDF non riuscito. Verifica diretta dei 77 moduli di main e ricerca PR per territorio, programma e DOI: nessun equivalente identificato. Classificazione moderata, effetti e costi storici distinti dall'offerta successiva."
      }
    ]
  }
];
