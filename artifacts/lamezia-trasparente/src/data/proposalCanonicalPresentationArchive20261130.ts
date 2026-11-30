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
  }
};
export function getCanonicalProposalPresentation(proposal: Pick<PublicProposal,"id"|"title"|"summary">): CanonicalProposalPresentation { return CANONICAL[proposal.id] ?? previousPresentation(proposal); }
export function hasCanonicalProposalPresentation(id: string): boolean { return Boolean(CANONICAL[id]) || previousHas(id); }
export function getCanonicalProposalPresentationIds(): string[] { return [...new Set([...previousIds(), ...Object.keys(CANONICAL)])].sort(); }
