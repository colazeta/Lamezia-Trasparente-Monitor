import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_15_ACCESS: readonly EvidenceIntervention[] = [
  {
    "id": "barcelona-amunt-integrated-inclusion-2022",
    "title": "Barcellona: AMUNT! — sportello unico, accompagnamento e comunicazione per l'accesso ai servizi sociali",
    "authority": "Ajuntament de Barcelona, Ministero spagnolo dell'Inclusione, Sicurezza sociale e Migrazioni",
    "territory": "Barcellona",
    "country": "Spagna",
    "implementationYear": "2022–2023 (intervento principale novembre 2022–settembre 2023)",
    "problem": "Bassa adesione ai servizi di inclusione e frammentazione dei percorsi di assistenza per i beneficiari del reddito minimo.",
    "measure": "Punto di accesso unico, diagnosi individuale, orientamento verso servizi esistenti, accompagnamento continuativo. Una seconda sperimentazione di reclutamento valuta separatamente SMS personalizzati e motivazionali.",
    "mechanism": "Riduzione degli ostacoli informativi e organizzativi e coordinamento multidisciplinare; la comunicazione chiara può aumentare l'adesione volontaria.",
    "population": "Beneficiari dell'Ingreso Mínimo Vital: RCT principale 1.183 persone (750 trattamento, 433 controllo); RCT reclutamento distinto 500 assegnati, 446 con SMS ricevuto (225 trattamento, 221 controllo).",
    "primaryArea": "welfare_inclusione_servizi_sociali",
    "secondaryAreas": [
      "capacita_amministrativa_personale",
      "sviluppo_economico_commercio_lavoro"
    ],
    "interventionTypes": [
      "servizio_diretto",
      "modifica_organizzativa_processo",
      "nudging_comunicazione",
      "informazione_trasparenza"
    ],
    "tools": [
      "sportello unico",
      "diagnosi e percorso individualizzato",
      "coordinamento servizi sociali e lavoro",
      "SMS e telefonate"
    ],
    "territorialScale": "Comunale, pilota su beneficiari selezionati.",
    "interventionStatus": "Pilota concluso; valutazioni datate aprile e giugno 2024 (edizione non take-up 2025). Continuazione nel 2026 non verificata.",
    "evaluationMethod": "Due RCT distinti con assegnazione individuale: stima dell'offerta del percorso integrato, e regressioni di probabilità lineare per il reclutamento con e senza controlli. Il secondo esclude 54 SMS non recapitati dopo randomizzazione; non ITT sull'intero campione assegnato.",
    "comparator": "Servizi comunali ordinari accessibili anche ai controlli nel primo RCT; SMS amministrativo standard e telefonata identica nel secondo.",
    "outcomes": [
      "adesione ai servizi ordinari",
      "occupazione, formazione, salute e benessere",
      "accettazione del progetto e appuntamenti"
    ],
    "results": "RCT principale, tabella 10: adesione aggregata +6,8 pp (SE 3,0 pp; p<0,05; media controllo 50,8%); assistenza sociale +5,4 pp (p<0,10), lavoro −0,1 pp e formazione −2,2 pp non significativi. Nessun miglioramento robusto degli esiti occupazionali o di benessere; salute mentale suggestiva. RCT SMS, tabelle 7–10: accettazione AMUNT +7 pp con controlli (media controllo 14%), +6 pp senza controlli (p<0,10); presenza all'appuntamento +9 pp con controlli (+8 senza), accettazione appuntamento +9 pp (+8 senza); risposta telefonica non significativa.",
    "effectSize": "Incremento relativo stimato dell'adesione aggregata +13,4% rispetto al controllo; SMS +50% circa nella specificazione aggiustata (+42% circa senza controlli). Effetti assoluti distinti: +6,8 pp e +7 pp, su popolazioni e outcome diversi.",
    "evidenceStrength": "moderata",
    "costsRequirements": "Bando municipale 1 agosto 2022: finanziamento ministeriale complessivo previsto 9.319.398,05 EUR, di cui massimale del bando azioni di inclusione 1.636.356,59 EUR; non costi effettivi né costo incrementale per adesione. SMS personalizzato non richiede necessariamente maggior costo di invio, ma richiede anagrafiche aggiornate e capacità di risposta.",
    "limitations": [
      "Solo 1.183 consensi contro 2.000 previsti; trasferibilità limitata ai partecipanti.",
      "Effetti prevalentemente sull'accesso, non sulle condizioni economiche finali; test multipli e survey incomplete.",
      "Secondo RCT: 54/500 SMS non ricevuti; differenza di recapito non significativa, ma esclusione post-assegnazione; stima di adesione meno robusta senza controlli.",
      "Rapporti istituzionali, non replica indipendente sui microdati."
    ],
    "unintendedEffects": "Non valutati sistematicamente: rischi di esclusione digitale, sovraccarico degli sportelli, divulgazione involontaria di informazioni su benefici sociali; monitorare mancato recapito, accessi alternativi e capacità di presa in carico.",
    "primarySource": {
      "label": "Ministero spagnolo — scheda istituzionale AMUNT!",
      "url": "https://www.inclusion.gob.es/web/policy-lab/w/programa-amunt-proyecto-de-acompanamiento-social-y-adhesion-a-itinerarios-de-inclusion"
    },
    "evaluationStudies": [
      {
        "label": "Inclusion Policy Lab — valutazione originale AMUNT!",
        "url": "https://www.inclusion.gob.es/documents/384697/5167464/20240813+-+Informe+Ayto.+Barcelona+-+Amunt%21_EN.pdf/2f87e1c3-2dca-2a0d-ffe9-98b373c3deec?t=1726658718842",
        "citation": "Ministero spagnolo dell'Inclusione, Inclusion Policy Lab, Barcelona City Council – Pilot project for the socio-labor inclusion of MIS beneficiaries: AMUNT!, giugno 2024, tabella 10 e conclusioni."
      },
      {
        "label": "Inclusion Policy Lab — RCT non take-up",
        "url": "https://www.inclusion.gob.es/documents/4913549/0/20240813-%2BInforme%2BAyto.%2BBCN%2BTake-up_EN.pdf/22af48c2-0b9e-b31d-3ff5-5201919e8e42?t=1773834005778",
        "citation": "General Secretariat for Inclusion (2025), Social Support and Inclusion Adherence Pathways Project. Non take-up program, rapporto datato aprile 2024, tabelle 6–10."
      }
    ],
    "lastVerifiedAt": "2026-12-15",
    "transferabilityItaly": "Elevata per comunicazione chiara e coordinamento dei servizi comunali; non equivalenza tra reddito minimo spagnolo e misure italiane. Verificare base giuridica, minimizzazione, sicurezza delle comunicazioni e competenze dei partner.",
    "lameziaAdaptation": "Ambito territoriale sociale: mappare il percorso da potenziale avente diritto a presa in carico; testare messaggi chiari, non stigmatizzanti, con canali alternativi e identica assistenza. Valutare sportello integrato con servizi sociali e lavoro; misurare adesioni e risultati finali separatamente.",
    "implementability": "medio_termine",
    "capacityDataNeeds": [
      "dati aggregati su contatti e adesione per fase",
      "elenchi legittimamente utilizzabili e recapiti aggiornati",
      "capacità di presa in carico e accesso non digitale",
      "protocollo di valutazione e protezione dati"
    ],
    "tags": [
      "Barcellona",
      "AMUNT",
      "non take-up",
      "sportello unico",
      "RCT",
      "SMS",
      "inclusione"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-15",
        "note": "Discovery Parallel Search; verificati rapporti originali e visivamente tabelle 10 (AMUNT) e 6–8 (SMS), fonti ministeriali e comunali; due RCT in un solo record con outcome distinti. Dedup mirata codice, PR, base e daily, non esaustiva."
      }
    ]
  },
  {
    "id": "trieste-habitat-microaree-2006",
    "title": "Trieste: Habitat Microaree — presidi sociosanitari e portierato sociale di prossimità",
    "authority": "Comune di Trieste, azienda sanitaria territoriale (oggi ASUGI), ATER Trieste",
    "territory": "Trieste, otto microaree originarie",
    "country": "Italia",
    "implementationYear": "2006 (avvio 1 gennaio)",
    "problem": "Disagio sociale, ostacoli all'accesso ai servizi territoriali e ricoveri potenzialmente evitabili.",
    "measure": "Equipe multiprofessionali di prossimità con servizi sociali, sanitari e abitativi; orientamento, accompagnamento, sostegno domiciliare, pianificazione dimissioni e partecipazione comunitaria.",
    "mechanism": "Presenza fisica nei quartieri, coordinamento dei servizi, identificazione precoce dei bisogni e facilitazione dell'accesso alle prestazioni appropriate.",
    "population": "Otto microaree con 11.380 residenti all'avvio; coorte analizzata di 16.256 residenti stabili (6.963 microaree e 9.293 fuori microarea).",
    "primaryArea": "salute_pubblica_locale",
    "secondaryAreas": [
      "welfare_inclusione_servizi_sociali",
      "housing_politiche_abitative",
      "partecipazione_democrazia_locale"
    ],
    "interventionTypes": [
      "servizio_diretto",
      "modifica_organizzativa_processo",
      "partecipazione_codesign",
      "partnership_pubblico_privato_terzo_settore"
    ],
    "tools": [
      "presidi di quartiere",
      "equipe multiprofessionali",
      "portierato sociale",
      "raccordo con assistenza sanitaria e housing"
    ],
    "territorialScale": "Subcomunale, microaree svantaggiate.",
    "interventionStatus": "Programma documentato dal 2006; ATER descrive i portierati nel 2023–2024. Determina comunale 1640/2024 attesta appalto per 1 dicembre 2023–30 novembre 2026; rinnovo successivo non verificato.",
    "evaluationMethod": "Coorte retrospettiva, propensity score matching su deprivazione, età, sesso, comorbidità e consumo farmaci; regressione Cox e logistica ordinale aggiustate. Follow-up 2008–2015, non RCT.",
    "comparator": "Residenti fuori microarea selezionati per similarità osservabile e prossimità; esclusi residenti con alternanza di esposizione.",
    "outcomes": [
      "primo ricovero ospedaliero",
      "ricoveri urgenti e programmati",
      "ricoveri ripetuti",
      "accessi al pronto soccorso"
    ],
    "results": "Primo ricovero per tutte le cause HR 0,95 (IC95% 0,91–0,99); primo ricovero urgente complessivo HR 0,95 (0,90–1,01), non significativo. Donne: ricovero urgente per disturbi mentali HR 0,39 (0,18–0,82); psicosi HR 0,15 (0,05–0,51); ricoveri multipli per tutte le cause OR 0,93 (0,89–0,98). Uomini: ricoveri programmati per malattie circolatorie HR 1,37 (1,08–1,74). Nessun calo robusto generalizzato degli accessi PS.",
    "effectSize": "Hazard di primo ricovero complessivo inferiore del 5% in termini relativi, non riduzione assoluta dei ricoveri; stime specifiche per diagnosi e sesso esplorative, soggette a confronti multipli.",
    "evidenceStrength": "limitata",
    "costsRequirements": "Equipe, locali, coordinamento sanitario-sociale e dati amministrativi. Determina 1640 del 2 luglio 2024 attesta appalto 2023–2026 di 1.340.801 EUR IVA inclusa; non costo storico dello studio né costo complessivo interistituzionale. Nessuna valutazione costi-benefici accertata.",
    "limitations": [
      "Residenza come proxy di trattamento; non tutti i residenti partecipano.",
      "Espansione a tre altre microaree nel 2009–2012 può contaminare il comparatore.",
      "Confondimento residuo e selezione dei residenti stabili; differenze demografiche dopo matching; nessun controllo di trend paralleli.",
      "Molti outcome per diagnosi e sesso; nessuna prova di riduzione causale dei ricoveri o di risparmio netto."
    ],
    "unintendedEffects": "Aumento associato dei ricoveri programmati circolatori negli uomini; può riflettere migliore accesso o altri fattori, non automaticamente danno. Rischi di stigmatizzazione geografica e mancata copertura di residenti mobili.",
    "primarySource": {
      "label": "ATER Trieste — Portierati sociali nell'ambito Habitat Microaree",
      "url": "https://www.trieste.aterfvg.it/it/ater-trieste-5057/progetti-innovativi-14890/progetto-habitat-portierati-sociali-e-microaree-5172/portierati-sociali-ater-182754"
    },
    "evaluationStudies": [
      {
        "label": "Castriotta et al. (2020) — studio originale BMJ Open",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7413194/",
        "doi": "10.1136/bmjopen-2020-036857",
        "citation": "Castriotta L et al. Measuring the impact of a social programme on healthcare: a 10-year retrospective cohort study in Trieste, Italy. BMJ Open 2020;10:e036857. Tabelle 2–4 e figure 1–4."
      }
    ],
    "lastVerifiedAt": "2026-12-15",
    "transferabilityItaly": "Modello già italiano: accordi Comune/ASP/ente di edilizia residenziale pubblica, integrazione con servizi territoriali esistenti, verifica delle competenze e delle risorse. Non attribuire al Comune competenze cliniche.",
    "lameziaAdaptation": "Selezionare microaree sulla base di indicatori aggregati di accessibilità, domanda sociale e patrimonio pubblico; valutare presidi condivisi con ASP Catanzaro, ATERP Calabria e Ambito sociale. Raccordare all'Atlante territoriale solo dati aggregati, senza pubblicare indirizzi o dati sanitari individuali; predisporre comparatori e valutare accesso, qualità e appropriatezza, non semplicemente meno ricoveri.",
    "implementability": "strutturale",
    "capacityDataNeeds": [
      "inventario presidi e accessibilità territoriale",
      "accordo interistituzionale e personale",
      "indicatori aggregati deprivazione e utilizzo servizi",
      "protocollo di valutazione, protezione dati e soglie anti-reidentificazione"
    ],
    "tags": [
      "Trieste",
      "Habitat Microaree",
      "portierato sociale",
      "prossimità",
      "sanità territoriale",
      "matching"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-15",
        "note": "Discovery Parallel Search; verifica studio BMJ Open integrale, fonti ATER, ASUGI e determina 1640/2024 (https://bandieconcorsi.comune.trieste.it/contenuti/allegati/Determina%20n.%201640%20dd.%2002.07.2024.pdf). Dedup mirata, non esaustiva. Evidenza limitata, conservati esiti nulli e sfavorevoli."
      }
    ]
  }
];
