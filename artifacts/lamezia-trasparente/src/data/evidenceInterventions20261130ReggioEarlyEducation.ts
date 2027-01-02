import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_11_30_REGGIO_EARLY_EDUCATION: readonly EvidenceIntervention[] = [
  {
    "id": "reggio-emilia-municipal-early-childhood-education-1963",
    "title": "Servizi educativi comunali 0–6 di Reggio Emilia: accesso e risultati a lungo termine",
    "authority": "Comune di Reggio Emilia, Istituzione Scuole e Nidi d'infanzia",
    "territory": "Reggio Emilia (comparazioni con Parma e Padova)",
    "country": "Italia",
    "implementationYear": "1963 (scuole dell'infanzia); 1971 (nidi)",
    "problem": "Accesso all'educazione della prima infanzia e sviluppo cognitivo, relazionale e sociale.",
    "measure": "Rete municipale di scuole 3–6 e nidi 0–3 con progetto pedagogico integrato, formazione permanente, lavoro collegiale e partecipazione delle famiglie.",
    "mechanism": "Accesso a esperienze educative strutturate, relazioni tra pari e adulti, apprendimento attraverso ambienti e attività esplorative; collaborazione tra famiglie e operatori. I singoli meccanismi non sono isolati causalmente.",
    "population": "Bambini 0–6; valutazione retrospettiva 2012 su cinque coorti (6, 18, 30, 40, 50 anni); Tabella 9: 1.486 persone a Reggio Emilia, 1.211 a Parma, 1.322 a Padova (4.019 complessive; numerosità effettiva variabile per modello).",
    "primaryArea": "istruzione_giovani",
    "secondaryAreas": [
      "welfare_inclusione_servizi_sociali",
      "capacita_amministrativa_personale",
      "partecipazione_democrazia_locale"
    ],
    "interventionTypes": [
      "servizio_diretto",
      "formazione_capacity_building",
      "modifica_organizzativa_processo",
      "partecipazione_codesign"
    ],
    "tools": [
      "nidi e scuole dell'infanzia",
      "coordinamento pedagogico",
      "formazione permanente",
      "atelier e ambienti educativi",
      "partecipazione delle famiglie"
    ],
    "territorialScale": "Comunale; valutazione comparativa intercomunale",
    "interventionStatus": "Servizi attivi: il portale comunale documenta iscrizioni e servizi 2026–2027. La valutazione riguarda coorti storiche, non il servizio attuale.",
    "evaluationMethod": "Studio non randomizzato su coorti e città; OLS con covariate, propensity score e kernel matching, difference-in-differences e matched DiD. Correzione stepdown per confronti multipli. Manoscritto d'autore pubblicato in PMC, riferito all'articolo Research in Economics 2018, Tabelle 9, 19–23 e discussione.",
    "comparator": "Nessuna frequenza di scuola dell'infanzia oppure frequenza di altri programmi a Reggio Emilia, Parma e Padova; per i nidi anche confronto condizionato alla successiva frequenza prescolare.",
    "outcomes": [
      "ore lavorate settimanali in età adulta",
      "occupazione",
      "istruzione",
      "partecipazione elettorale",
      "salute",
      "indicatori cognitivi e socio-emotivi"
    ],
    "results": "Risultati favorevoli soprattutto rispetto alla mancata frequenza prescolare, in particolare nella coorte dei quarantenni. Non emerge una superiorità sistematica del metodo Reggio rispetto ad altre scuole dell'infanzia; esiti nei bambini e adolescenti prevalentemente non robusti. Le stime di lungo termine non identificano automaticamente il contributo dei nidi 0–3.",
    "effectSize": "Tab. 22, quarantenni, Reggio vs nessuna scuola prescolare nella stessa città: OLS con tutte le covariate +7,39 ore lavorate/settimana (p stepdown 0,04); propensity score +7,43 ore (p stepdown 0,08). Matching con non frequentanti di Parma: +32 pp per aver mai votato alle comunali (p stepdown 0,01); confronto con Padova +41 pp (p stepdown riportato 0,00, arrotondato). I confronti DiD per voto comunale non sono significativi dopo correzione. Nessun effetto occupazionale binario robusto in Tab. 22. Non sono stime causali certe né previsioni locali.",
    "evidenceStrength": "limitata",
    "costsRequirements": "Personale educativo qualificato, coordinamento, spazi e capacità di gestione; costi incrementali e costo-efficacia non identificati nello studio. Comune: 24,4 milioni EUR per l'intero sistema 0–6 nel comunicato del 1 settembre 2026, non costo del trattamento storico.",
    "limitations": [
      "Selezione non randomizzata della frequenza, possibili confondenti non osservati e differenze tra città e coorti.",
      "Risposta al sondaggio circa 56%; migrazione selettiva e non risposta non correggibili.",
      "Molteplici outcome; risultati sensibili a metodo, comparatore e correzione statistica.",
      "Pochi non frequentanti nelle coorti giovani; dati sui nidi più limitati. Creatività e inclusione della disabilità non adeguatamente misurate.",
      "La diffusione di pratiche simili tra città riduce la possibilità di isolare il metodo specifico."
    ],
    "unintendedEffects": "Alcuni confronti matched con Parma e Padova indicano punteggi cognitivi inferiori e altri esiti sfavorevoli; risultati non uniformi e non necessariamente causali. Non è dimostrato un beneficio generalizzato.",
    "primarySource": {
      "label": "Comune di Reggio Emilia — storia e progetto pedagogico dei servizi comunali",
      "url": "https://girareggio.comune.re.it/accessible/ita/geo_diana.html"
    },
    "evaluationStudies": [
      {
        "label": "Heckman et al. — Research in Economics (2018), manoscritto integrale PMC",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6052802/",
        "citation": "Heckman et al. (2018). Evaluation of the Reggio Approach to Early Education. Research in Economics, 72(1), 1–32. Tabelle 9, 19–23.",
        "doi": "10.1016/j.rie.2017.05.006"
      }
    ],
    "lastVerifiedAt": "2026-11-30",
    "transferabilityItaly": "Il contesto istituzionale italiano rende pertinente la valutazione dell'accesso e della qualità pedagogica, non consente di attribuire un vantaggio certo alla specifica metodologia o di trasferire le dimensioni degli effetti.",
    "lameziaAdaptation": "Il Comune ha annunciato l'avvio del servizio nei tre nidi di Via Conforti, Via Spartivento e Via Giovanni XXIII dal 15 settembre 2026 (https://comune.lamezia-terme.cz.it/it/news/avvio-del-servizio-di-asilo-nido-comunale). Verificare posti effettivi, domanda, rinunce, liste di attesa, tariffe, orari, qualità pedagogica e continuità 0–6 con le scuole; non assumere carenze non documentate. Valutare accesso prima di replicare singoli elementi pedagogici.",
    "implementability": "strutturale",
    "capacityDataNeeds": [
      "popolazione 0–2 e 3–5 per territorio",
      "posti autorizzati e attivi, domande, rinunce e frequenza aggregata",
      "rette e orari, personale, continuità e qualità pedagogica",
      "costi di gestione e dati dei gestori",
      "accordi con scuole, ATS e protezione dati dei minori"
    ],
    "tags": [
      "Reggio Emilia",
      "educazione 0–6",
      "scuola dell'infanzia",
      "asili nido",
      "matching",
      "accessibilità",
      "qualità educativa"
    ],
    "revisionHistory": [
      {
        "date": "2026-11-30",
        "note": "Discovery Parallel Search; verifica diretta documentazione comunale e manoscritto d'autore PMC, Tabelle 9, 19–23. Deduplica sui 77 moduli importati da main e ricerche PR per territorio, autore e DOI. Evidenza limitata per selezione e sensibilità al comparatore; conservati risultati nulli e sfavorevoli."
      }
    ]
  }
];
