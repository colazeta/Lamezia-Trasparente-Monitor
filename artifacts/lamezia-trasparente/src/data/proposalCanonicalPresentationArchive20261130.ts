import type { PublicProposal } from "./propostePubblicheCore";
import type { CanonicalProposalPresentation } from "./proposalCanonicalPresentation";
import { getCanonicalProposalPresentation as previousPresentation, getCanonicalProposalPresentationIds as previousIds, hasCanonicalProposalPresentation as previousHas } from "./proposalCanonicalPresentationArchive20261128";
const CANONICAL: Record<string, CanonicalProposalPresentation> = {
  "postazione-ambulanza-ospedale-commissione-sanita-pd-2026": {
    "proposalId": "postazione-ambulanza-ospedale-commissione-sanita-pd-2026",
    "version": "1.0",
    "title": "Ricollocazione della postazione territoriale di ambulanza",
    "request": "Riportare stabilmente la postazione territoriale di ambulanza nel perimetro dell’ospedale Giovanni Paolo II.",
    "actionTypes": [
      "organizzazione",
      "trasparenza"
    ],
    "measures": [
      "Individuare una sede definitiva per la postazione di ambulanza nel perimetro ospedaliero.",
      "Fornire chiarimenti sulle misure di riorganizzazione e sui tempi di reclutamento del personale sanitario."
    ],
    "expectedOutcome": "Disporre di una sede stabile e chiarire il percorso organizzativo richiesto; non è dimostrata una riduzione dei tempi di soccorso.",
    "editorialNote": "La fonte attribuisce alla coordinatrice la richiesta collettiva. La PEC per un incontro è riferita, non acquisita. La collocazione attuale, la riduzione dei tempi di soccorso e le criticità organizzative sono dichiarazioni del promotore, non accertamenti. Nessuna risposta, deposito o ricollocazione verificati. L'assetto attuale delle competenze per la postazione territoriale non è documentato: not_assessed."
  },
  "oncologia-organico-infermieri-oss-lamezia-2026": {
    "proposalId": "oncologia-organico-infermieri-oss-lamezia-2026",
    "version": "1.0",
    "title": "Integrazione del personale di Oncologia",
    "request": "Integrare il personale infermieristico e sociosanitario del reparto di Oncologia entro dieci giorni dalla ricezione dell’istanza.",
    "actionTypes": [
      "rafforzamento_servizio",
      "organizzazione"
    ],
    "measures": [
      "Integrare il personale infermieristico destinato a degenza e day hospital.",
      "Integrare il personale degli operatori sociosanitari del reparto.",
      "Adottare i provvedimenti richiesti entro dieci giorni dal ricevimento dell’istanza."
    ],
    "expectedOutcome": "Sostenere la continuità assistenziale e l’esercizio delle mansioni proprie del personale.",
    "editorialNote": "La stampa riproduce stralci dell’istanza, ma non sono acquisiti originale, ricevuta, protocollo o data di ricezione. Non calcolare una scadenza assoluta. Carenze e presunto demansionamento sono segnalazioni degli istanti, non accertamenti indipendenti. La fonte ufficiale https://www.asp.cz.it/bandi/concorsi-e-avvisi/2025/12/19/avviso-interno-per-il-conferimento-dell-incarico-di-sostituzione-per-la-direzione-della-struttura-complessa-oncologia-presidio-ospedaliero-di-lamezia-terme-ex-art-25-comma-3-del-ccnl-dell-area-sanita-triennio-2019-2021-scadenza-giorno-03-01-2026--4050/ conferma la struttura oncologica e una procedura per la sua direzione, non il potere specifico di integrare immediatamente infermieri e OSS; competenza not_assessed. Nessun esito istituzionale o attuazione verificati."
  },
  "oncologia-assunzioni-giovani-democratici-lamezia-2026": {
    "proposalId": "oncologia-assunzioni-giovani-democratici-lamezia-2026",
    "version": "1.0",
    "title": "Assunzioni e ripristino della dotazione organica di Oncologia",
    "request": "Avviare assunzioni immediate e ripristinare la piena dotazione organica di Oncologia.",
    "actionTypes": [
      "rafforzamento_servizio",
      "organizzazione"
    ],
    "measures": [
      "Avviare assunzioni per il reparto di Oncologia.",
      "Ripristinare la piena dotazione organica del reparto entro i termini richiesti dagli infermieri."
    ],
    "expectedOutcome": "Sostenere le attività assistenziali del reparto e condizioni di lavoro coerenti con i profili professionali.",
    "editorialNote": "Iniziativa pubblica distinta per promotore e richiesta esplicita di assunzioni, collegata allo stesso filone della richiesta degli infermieri, non risposta istituzionale né adesione formale all’istanza. La fonte non documenta specifici bandi, autorizzazioni, risposta o assunzioni. Il bando ASP per la direzione oncologica non prova la competenza sulle assunzioni qui richieste: not_assessed."
  },
  "emodinamica-permanente-stasi-2026": {
    "proposalId": "emodinamica-permanente-stasi-2026",
    "version": "1.0",
    "title": "Ripristino della programmazione dell’emodinamica permanente",
    "request": "Revocare le deliberazioni regionali contestate e ripristinare la programmazione dell’emodinamica permanente anche per Lamezia Terme.",
    "actionTypes": [
      "organizzazione",
      "rafforzamento_servizio"
    ],
    "measures": [
      "Revocare gli atti regionali del 21 luglio 2026 contestati dal promotore.",
      "Ripristinare la programmazione di servizi di emodinamica permanente nei quattro presidi indicati.",
      "Dimensionare i servizi e dotarli del personale necessario."
    ],
    "expectedOutcome": "Disporre di una programmazione per servizi permanenti nei presidi indicati, inclusa Lamezia Terme.",
    "editorialNote": "La nota del sindaco di Corigliano-Rossano del 29 novembre riguarda esplicitamente quattro presidi, incluso Lamezia Terme. Il registro ufficiale della seduta regionale del 21 luglio (https://www.regione.calabria.it/wp-content/uploads/2026/08/REGSED_21_07_2026.pdf, p. 1) conferma numero e oggetto delle DGR 400 e 440; la nota regionale del 13 agosto (https://www.regione.calabria.it/giunta-ha-gia-approvato-emodinamica-itinerante-cardiologi-calabresi-aggiorneranno-rete-sca/) conferma l'indirizzo sulle équipe itineranti. Non acquisiti i testi integrali delle delibere e dei decreti citati; la soppressione dei servizi permanenti è la lettura del promotore, non un accertamento qui effettuato. Nessuna revoca, deposito, risposta o attuazione verificata. Competenza parziale limitata alla programmazione regionale documentata; non è accertata la fattibilità giuridica e tecnica della revoca o del ripristino."
  },
  "via-del-progresso-illuminazione-residenti-2026": {
    "proposalId": "via-del-progresso-illuminazione-residenti-2026",
    "version": "1.0",
    "title": "Illuminazione di via del Progresso verso il palazzetto",
    "request": "Potenziare l’illuminazione nel tratto verso il nuovo palazzetto e chiarire condizioni e tempi dell’intervento.",
    "actionTypes": [
      "manutenzione",
      "messa_in_sicurezza",
      "trasparenza"
    ],
    "measures": [
      "Potenziare la linea elettrica dell’illuminazione fino all’imbocco della complanare di accesso al palazzetto.",
      "Verificare se il trasferimento della strada al Comune sia effettivamente avvenuto.",
      "Verificare la disponibilità delle risorse annunciate per l’illuminazione.",
      "Comunicare i tempi previsti per realizzare l’intervento."
    ],
    "expectedOutcome": "Disporre di un percorso illuminato e di informazioni verificabili su risorse e tempi.",
    "editorialNote": "La petizione è soltanto annunciata; non sono documentati raccolta firme o deposito. Il passaggio della strada dalla Provincia al Comune e la disponibilità dei circa 300 mila euro sono riferiti dagli interessati e da verificare; competenza not_assessed. Un appello di residenti e utenti della stessa strada del 19 febbraio 2024 costituisce antecedente tematico, non prova dell'identità dei promotori o del medesimo tratto (https://www.lametino.it/ultimora/lamezia-via-del-progresso-al-buio-e-piena-di-pericoli-l-appello-dei-residenti-alle-istituzioni.html). Nessun atto di trasferimento, finanziamento o intervento acquisito."
  },
  "litorale-piano-spiaggia-rifondazione-addunati-2026": {
    "proposalId": "litorale-piano-spiaggia-rifondazione-addunati-2026",
    "version": "1.0",
    "title": "Tutela del litorale e Piano Spiaggia sostenibile",
    "request": "Dare priorità alla balneabilità e alla tutela costiera, subordinando la pianificazione di un approdo a dati adeguati e privilegiando strutture stagionali rimovibili.",
    "actionTypes": [
      "regolazione",
      "prevenzione_rischio",
      "rafforzamento_servizio",
      "valorizzazione"
    ],
    "measures": [
      "Acquisire dati sulla domanda nautica, sui flussi turistici, sull’erosione, sui sedimenti, sulle dune e sul deflusso del Bagni prima di pianificare l’approdo.",
      "Non eludere le valutazioni ambientali applicabili a eventuali opere costiere.",
      "Migliorare la depurazione, intensificare i controlli sugli scarichi e rendere trasparente il monitoraggio delle acque.",
      "Tutelare foci e dune ed evitare nuovo consumo di suolo sulle coste integre.",
      "Prevedere nel Piano Spiaggia strutture rimovibili a fine stagione che non alterino arenile e dune.",
      "Investire nell’offerta termale, nell’accoglienza e nei servizi per il turismo del benessere e della terza età."
    ],
    "expectedOutcome": "Orientare le scelte sul litorale a dati, tutela ambientale e servizi turistici compatibili.",
    "editorialNote": "Nota firmata congiuntamente dai due promotori. È un’alternativa operativa al porto, non un mero dissenso né una risposta istituzionale. L’interlocutore è espresso solo contestualmente come pubblico decisore della pianificazione, senza autorità nominata o trasmissione documentata. Non si presume competenza del Comune o di altri enti: not_assessed. Le valutazioni su erosione, dune, qualità delle acque e necessità di VIA/VIncA sono posizioni dei promotori, non accertamenti tecnici né determinazioni sulla procedura applicabile a un progetto specifico. Nessun deposito, recepimento o attuazione documentato."
  },
  "corso-numistrano-isola-pedonale-natalizia-branca-raso-2026": {
    "proposalId": "corso-numistrano-isola-pedonale-natalizia-branca-raso-2026",
    "version": "1.0",
    "title": "Sperimentazione dell’isola pedonale natalizia di corso Numistrano",
    "request": "Sperimentare la pedonalizzazione serale del corso nelle festività, con organizzazione della mobilità e consultazione degli interessati.",
    "actionTypes": [
      "regolazione",
      "organizzazione",
      "coordinamento",
      "valorizzazione"
    ],
    "measures": [
      "Programmare le chiusure al traffico ogni venerdì, sabato e domenica dalle 18 alle 24, dal 1 dicembre al 6 gennaio.",
      "Predisporre la viabilità alternativa e valutare l’impiego di dissuasori idraulici.",
      "Consultare commercianti, residenti e cittadini.",
      "Coordinare il calendario delle chiusure con gli eventi natalizi.",
      "Valutare gli effetti della sperimentazione e gli eventuali adeguamenti."
    ],
    "expectedOutcome": "Disporre di una sperimentazione temporanea, organizzata e valutabile.",
    "editorialNote": "Recupero retrospettivo della proposta natalizia pubblicata il 5 ottobre, confermata dal comunicato firmato (https://www.lameziaterme.it/corso-numistrano-branca-raso-la-precedente-sperimentazione-ha-funzionato/). Le precedenti sperimentazioni sono riferite dai promotori. Il calendario della VI Commissione per il 1 dicembre menziona una proposta di isola pedonale nello stesso periodo, prot. 88625/2026; non è accertata l'identità dei proponenti dell'atto, quindi non si collega come formalizzazione o calendarizzazione di questa scheda. Nessun esito o attuazione accertato. Competenza not_assessed."
  }
};
export function getCanonicalProposalPresentation(proposal: Pick<PublicProposal,"id"|"title"|"summary">): CanonicalProposalPresentation { return CANONICAL[proposal.id] ?? previousPresentation(proposal); }
export function hasCanonicalProposalPresentation(id: string): boolean { return Boolean(CANONICAL[id]) || previousHas(id); }
export function getCanonicalProposalPresentationIds(): string[] { return [...new Set([...previousIds(), ...Object.keys(CANONICAL)])].sort(); }
