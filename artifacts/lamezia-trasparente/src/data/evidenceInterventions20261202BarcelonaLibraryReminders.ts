import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_02_BARCELONA_LIBRARY_REMINDERS: readonly EvidenceIntervention[] = [
  {
    "id": "barcelona-public-library-email-reminders-rct-2009",
    "title": "Barcellona — Promemoria via e-mail per la restituzione puntuale dei prestiti bibliotecari",
    "authority": "Biblioteques de Barcelona (rete municipale), in collaborazione con i ricercatori Apesteguia, Funk e Iriberri",
    "territory": "Barcellona",
    "country": "Spagna",
    "implementationYear": "2009 (1 luglio e 15 settembre)",
    "problem": "Restituzioni tardive dei documenti in prestito, con possibile minore disponibilità per altri utenti.",
    "measure": "Invio di due ondate di messaggi generali sul rispetto delle scadenze; varianti con motivazione sociale, identificazione di precedenti ritardi e richiamo alla sanzione esistente.",
    "mechanism": "Rendere saliente l'obbligo di restituzione, anche per futuri prestiti; non si aumenta la sanzione e non si sperimenta il promemoria individuale prima di ogni scadenza.",
    "population": "Circa 50.000 utenti distinti raggiunti nelle due ondate, 32 biblioteche e oltre un milione di transazioni osservate; campioni analitici più piccoli (Tab. 5 col. 2: 14.442 utenti; Tab. 6 col. 2: 12.205 utenti già in ritardo in precedenza, sottogruppi sovrapposti).",
    "primaryArea": "capacita_amministrativa_personale",
    "secondaryAreas": [
      "digitalizzazione_servizi_online",
      "istruzione_giovani"
    ],
    "interventionTypes": [
      "nudging_comunicazione",
      "informazione_trasparenza",
      "modifica_organizzativa_processo"
    ],
    "tools": [
      "e-mail",
      "registro dei prestiti",
      "randomizzazione stratificata per biblioteca"
    ],
    "territorialScale": "Comunale",
    "interventionStatus": "Esperimento del 2009 concluso; il Comune documenta oggi avvisi individuali cinque giorni prima della scadenza, misura affine ma non identica né valutata separatamente dallo studio.",
    "evaluationMethod": "Esperimento randomizzato a livello di utente, stratificato per biblioteca e precedente ritardo; regressioni post-trattamento con covariate ed effetti fissi di biblioteca, verifiche difference-in-differences con effetti fissi individuali.",
    "comparator": "E-mail di controllo contenente solo un collegamento al sito delle biblioteche, non assenza di comunicazione; utenti senza precedenti ritardi assegnati solo a controllo, promemoria o motivazione sociale.",
    "outcomes": [
      "quota di restituzioni tardive per utente",
      "giorni medi tra restituzione e scadenza (anche valori negativi)",
      "attività e numero di prestiti",
      "durata dell'effetto"
    ],
    "results": "Effetti modesti e prevalentemente di breve durata, replicati dopo il secondo invio. Nessuna differenza congiunta significativa tra le formulazioni; confronto pairwise promemoria-sanzione al limite del 5% per la quota di ritardi negli utenti già in ritardo. Nessuna variazione congiunta significativa di attività o numero di prestiti (Tab. 4). Nessuna evidenza di effetto sui prestiti già scaduti (nota 14).",
    "effectSize": "Tab. 5, col. 2/4: promemoria −1,38 pp (p<0,10, non al 5%) e −0,468 giorni (p<0,05); motivazione sociale −1,84 pp (p<0,01) e −0,409 giorni (p<0,05). Tab. 6, utenti precedentemente in ritardo, col. 2/4: promemoria −2,39 pp e −0,614 giorni (entrambi p<0,05); motivazione sociale −2,97 pp (p<0,01), −0,549 giorni (p<0,10); richiamo al ritardo −2,71 pp (p<0,01), −0,549 giorni (p<0,05); richiamo alla sanzione −4,33 pp e −0,879 giorni (entrambi p<0,01). Test congiunto uguaglianza quattro formulazioni p=0,22 per quota e p=0,58 per giorni. Tab. 5/6 col. 5/6: stime DiD simili ma non tutte significative. Non sono percentuali relative né soli giorni di ritardo.",
    "evidenceStrength": "moderata",
    "costsRequirements": "Bassi costi marginali presumibili se esistono contatti e registro digitale; costi effettivi e risparmi non quantificati. Necessari recapiti aggiornati, gestione scadenze, canali alternativi e personale responsabile.",
    "limitations": [
      "Solo circa 40% degli iscritti aveva un recapito e-mail; circa 30% degli invii non consegnati, esclusi dall'analisi.",
      "Outcome di restituzione condizionati ad attività post-trattamento; nessuna differenza congiunta significativa di attività/numero prestiti, ma possibile selezione residua.",
      "Effetto di poche settimane, campioni sovrapposti tra ondate e alcuni utenti non più in ritardo esclusi dal secondo invio.",
      "Controllo riceve un messaggio; nessuna stima rispetto a totale assenza di e-mail. Nessuna misura diretta di disponibilità per altri lettori, apprendimento o costi.",
      "Non tutte le specificazioni raggiungono il 5%; non dimostrata superiorità generalizzata dei messaggi sanzionatori."
    ],
    "unintendedEffects": "Nessuna riduzione congiunta significativa dei prestiti o dell'attività; non misurati disagio, esclusione digitale, affaticamento da notifiche e altri effetti sociali.",
    "primarySource": {
      "label": "Ajuntament de Barcelona — servizi di prestito e avvisi prima della scadenza (prassi attuale)",
      "url": "https://ajuntament.barcelona.cat/biblioteques/es/servicios-y-tramites/servicios-de-prestamo"
    },
    "evaluationStudies": [
      {
        "label": "Apesteguia, Funk e Iriberri (2013) — versione editoriale integrale sul sito dell'autore",
        "url": "https://jose-apesteguia.github.io/Libraries.pdf",
        "citation": "Apesteguia J., Funk P., Iriberri N. (2013). Promoting rule compliance in daily-life: Evidence from a randomized field experiment in the public libraries of Barcelona. European Economic Review 64, 266–284. Tabelle 4–6, sez. 3.2.",
        "doi": "10.1016/j.euroecorev.2013.08.010"
      }
    ],
    "lastVerifiedAt": "2026-12-02",
    "transferabilityItaly": "Elevata per messaggi di servizio non sanzionatori se esiste un gestionale con scadenze e contatti; non trasferire automaticamente le sanzioni catalane. Verificare base giuridica, minimizzazione dei dati e accessibilità.",
    "lameziaAdaptation": "Verificare il sistema di prestito della Biblioteca comunale Oreste Borrello (https://www.comune.lamezia-terme.cz.it/it/vivere/biblioteca-comunale-oreste-borrello), eventuali promemoria e frequenza dei ritardi. Pilotare messaggio semplice aggiuntivo, senza sottrarre avvisi ordinari, con scadenza e modalità di rinnovo; valutare separatamente il promemoria personalizzato prima della scadenza. Nessun dato locale sui ritardi verificato.",
    "implementability": "quick_win",
    "capacityDataNeeds": [
      "gestionale di prestito con date previste ed effettive e identificativi pseudonimizzati",
      "recapiti aggiornati e canali non digitali",
      "baseline ritardi, prestiti, rinnovi, attese e non restituzioni",
      "assegnazione casuale per utente, calcolo potenza, monitoraggio dei costi e delle differenze di accessibilità"
    ],
    "tags": [
      "Barcellona",
      "biblioteche",
      "prestito librario",
      "promemoria",
      "RCT",
      "nudging"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-02",
        "note": "Parallel Search discovery ed espansione; verifica diretta della versione editoriale sul sito autore, Tabelle 5–6 anche visivamente, fonte municipale e pagina Biblioteca Borrello. Deduplica su 77 moduli importati da main e ricerche PR per autore, DOI e biblioteca. Classificazione moderata per selezione analitica e durata; distinguere il trial dalla prassi attuale."
      }
    ]
  }
];
