import type { PromiseActLink, EvidenceStage } from "./promessometro";

// Corrispondenze redazionali per singola proposta. Una citazione nel DUP
// non vale come provvedimento operativo. Nessuna fase implica le altre.
export const ultimaRicognizione = "2026-12-12";

export const schemaDup = {
  pubblicazione: "https://comune.lamezia-terme.cz.it/it/news/1962471",
  pdf: "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/dup/2026-2028/dup-2026-2028.pdf",
  dataGiunta: "2026-02-27",
};

type Punto = `${number}-${number}`;
type Riscontro = PromiseActLink & { evidenceStage: EvidenceStage };
function id(punto: Punto) {
  return (
    "murone-2025-" +
    punto
      .split("-")
      .map((n) => n.padStart(2, "0"))
      .join("-")
  );
}

function dup(
  punto: Punto,
  pagina: number,
  technicalComment: string,
): Riscontro {
  return {
    promiseId: id(punto),
    evidenceStage: "citazione",
    actType: "delibera",
    contributionType: "indirizzo politico",
    externalUrl: schemaDup.pdf + "#page=" + pagina,
    title: "Schema DUP 2026–2028 · p. " + pagina,
    date: schemaDup.dataGiunta,
    technicalComment,
  };
}

// L'oggetto pubblicato prova il provvedimento entro i limiti indicati.
// La scheda è consultabile anche dopo la scadenza dell'affissione.
function albo(
  punto: Punto,
  numero: number,
  date: string,
  titolo: string,
  technicalComment: string,
  actType: "albo" | "delibera" = "albo",
): Riscontro {
  return {
    promiseId: id(punto),
    evidenceStage: "atto",
    actType,
    contributionType: "atto amministrativo",
    internalId: "albo-2026-" + numero,
    title: titolo + " · Albo 2026/" + numero,
    date,
    technicalComment,
  };
}

export const riscontriMandato: Riscontro[] = [
  dup(
    "3-1",
    134,
    "Il Comune prevede più operatori di polizia locale sul territorio e una diversa distribuzione tra le zone. Il testo non quantifica nuove assunzioni.",
  ),
  dup(
    "3-3",
    134,
    "Sono previste 60 telecamere e l’adeguamento della sala di controllo. Resta da verificare quante siano attive.",
  ),
  dup(
    "3-6",
    149,
    "La bonifica interessa il sito di Scordovillo. Questo passaggio non riguarda Ciampa di Cavallo.",
  ),
  dup(
    "3-7",
    166,
    "Il Comune prevede l’adeguamento del piano di emergenza. Manca qui la prova dell’adozione del piano aggiornato.",
  ),
  dup(
    "3-8",
    103,
    "Il documento affronta il superamento del campo di Scordovillo. Resta da verificare il monitoraggio del piano regionale.",
  ),
  dup(
    "4-4",
    94,
    "Per il castello normanno-svevo il documento lega la fruizione alla riqualificazione strutturale.",
  ),
  dup(
    "4-5",
    96,
    "Il piano collega la valorizzazione del Parco Mitoio al complesso termale di Caronte. Da verificare gli interventi eseguiti.",
  ),
  dup(
    "4-6",
    142,
    "Sono previsti laboratori di teatro e arti sperimentali. Il testo non indica nuovi spazi per la produzione digitale.",
  ),
  dup(
    "4-7",
    143,
    "Il Comune indica un portale e siti collegati per la promozione turistica. Restano da verificare le esperienze interattive.",
  ),
  dup(
    "4-11",
    93,
    "Si parla di concessioni per i teatri Costabile e Umberto. Resta da verificare la creazione di un organismo unico per i tre teatri.",
  ),
  dup(
    "6-1",
    102,
    "È prevista l’assistenza a domicilio per persone con disabilità e anziani non autosufficienti. Il testo non misura il potenziamento.",
  ),
  dup(
    "7-2",
    99,
    "Il Comune propone di estendere lo spazzamento manuale e meccanico per frequenza e superficie.",
  ),
  dup(
    "7-4",
    99,
    "Sono previsti la manutenzione del verde e il diserbo dei marciapiedi. Da verificare la frequenza effettiva.",
  ),
  dup(
    "7-5",
    162,
    "Il programma di viabilità comprende la manutenzione della segnaletica. Non elenca gli accessi già interessati.",
  ),
  dup(
    "7-6",
    86,
    "Il progetto ciclabile prevede quattro tratte per circa 65 km. Il dato riguarda il progetto, non i chilometri percorribili.",
  ),
  dup(
    "7-7",
    99,
    "Il documento richiama la revisione del piano urbano del traffico, avviata nel 2024, prima di questo mandato.",
  ),
  dup(
    "5-3",
    174,
    "Il documento delinea collaborazioni stabili nei servizi sociali. Resta da verificare la costituzione di un tavolo con tutte le parti indicate.",
  ),
  dup(
    "9-3",
    174,
    "Il Comune indica percorsi di coprogrammazione e coprogettazione con gli enti del Terzo settore. Da verificare i singoli avvisi.",
  ),
  dup(
    "10-10",
    93,
    "È previsto il sostegno all’istruzione di studenti in difficoltà economica o sociale. Restano da verificare gli interventi per le famiglie.",
  ),
  dup(
    "10-11",
    167,
    "Il documento prevede attività contro la dispersione scolastica con associazioni e società civile, nei limiti delle risorse disponibili.",
  ),
  dup(
    "15-1",
    90,
    "Si propone un piano condiviso di trasformazione digitale e formazione. L’adozione del piano resta da verificare.",
  ),
  dup(
    "15-2",
    129,
    "Il Comune prevede di ampliare i servizi digitali sul sito istituzionale. Da verificare quali pratiche si possano completare online.",
  ),
  dup(
    "15-5",
    125,
    "Il documento tratta la notifica digitale degli atti per i tributi. Resta da verificare la digitalizzazione degli archivi.",
  ),
  dup(
    "18-1",
    99,
    "Si propongono campagne scolastiche sull’ambiente e sulla gestione dei rifiuti. Da verificare i percorsi effettivamente svolti.",
  ),
  dup(
    "17-9",
    156,
    "Il piano di pulizia cita le spiagge di Ginepri e Cafarone-Marinella. Restano da verificare frequenza e copertura.",
  ),
  dup(
    "17-10",
    156,
    "Il Comune considera gli accessi alle spiagge e al mare anche oltre le passerelle dei lidi.",
  ),
  dup(
    "19-1",
    142,
    "Il programma riguarda manutenzione, agibilità e recupero degli impianti. Da verificare il censimento completo.",
  ),
  dup(
    "19-2",
    95,
    "Il piano cita la messa in sicurezza delle palestre Ardito e Nicotera-Costabile per consentirne l’uso alle associazioni.",
  ),
  dup(
    "19-3",
    95,
    "Il Comune intende rendere disponibili le palestre scolastiche alle associazioni. Le modalità di gestione sono da verificare.",
  ),
  dup(
    "19-5",
    94,
    "Il documento prospetta una fase sperimentale di gestione diretta del nuovo palazzetto.",
  ),
  dup(
    "19-8",
    142,
    "Il piano include la promozione dello sport tra i giovani. Non dettaglia qui i progetti per anziani e persone con disabilità.",
  ),
  dup(
    "19-9",
    142,
    "La promozione dello sport a scuola è collegata all’educazione alimentare e alla mobilità sostenibile.",
  ),
  dup(
    "20-5",
    160,
    "Il contrasto al randagismo coinvolge le associazioni animaliste. La collaborazione con la facoltà di veterinaria resta da verificare.",
  ),
  dup(
    "20-6",
    161,
    "Si parla di programmare sterilizzazioni per le colonie feline. Non è indicato qui un aumento delle prestazioni gratuite.",
  ),
  dup(
    "20-7",
    160,
    "Il Comune prevede l’adeguamento o la sostituzione del canile e la promozione degli affidamenti dei cani ospitati.",
  ),
  dup(
    "21-1",
    86,
    "Il tracciato ciclabile previsto collega i tre centri all’aeroporto. È solo una parte dei collegamenti proposti.",
  ),
  dup(
    "21-2",
    101,
    "La pianificazione comprende mobilità pedonale e ciclistica e trasporto pubblico locale. Da verificare l’integrazione con i parcheggi.",
  ),
  dup(
    "21-3",
    101,
    "Il testo indica l’obiettivo di rendere il trasporto pubblico urbano più competitivo. Da verificare mezzi, orari e tariffe.",
  ),
  dup(
    "21-4",
    162,
    "La manutenzione prevista di strade e segnaletica riguarda la sicurezza degli spostamenti.",
  ),
  albo(
    "4-2",
    2727,
    "2026-08-19",
    "Determina 1341 · E-State Insieme",
    "Il Comune approva domande per il cartellone estivo integrato. La determina riguarda la selezione degli eventi.",
  ),
  albo(
    "4-2",
    2789,
    "2026-08-31",
    "Determina 1369 · E-State Insieme",
    "Altra approvazione di domande per lo stesso cartellone. Da verificare gli eventi effettivamente svolti.",
  ),
  albo(
    "19-1",
    2765,
    "2026-08-26",
    "Determina 1361 · Stadio Renda",
    "Approvato il certificato di collaudo tecnico-amministrativo per tribune e impianti. Il provvedimento riguarda un solo impianto.",
  ),
  albo(
    "19-4",
    2038,
    "2026-06-18",
    "Giunta 176 · Pallavolo",
    "La Giunta concede l’uso del nuovo palazzetto per l’amichevole Italia–Tunisia del 19 giugno.",
    "delibera",
  ),
  albo(
    "19-5",
    2847,
    "2026-09-02",
    "Determina 1385 · Polizza del palazzetto",
    "Il provvedimento riguarda la copertura assicurativa dell’impianto di località Stretto. La sostenibilità economica richiede dati di gestione.",
  ),
  albo(
    "21-3",
    2125,
    "2026-06-25",
    "Giunta 178 · Trasporto collettivo",
    "Approvato lo schema di convenzione per il finanziamento della mobilità sostenibile. Erogazione e nuovi servizi restano da verificare.",
    "delibera",
  ),
  {
    promiseId: id("3-1"),
    evidenceStage: "citazione",
    actType: "altro",
    contributionType: "indirizzo politico",
    date: "2026-12-05",
    title: "Corriere di Lamezia · Organico della polizia locale",
    externalUrl:
      "https://www.corrieredilamezia.it/politica/2026_12_05/lamezia-polizia-locale-interrogazione-serratore-vescio-agenti-allo-stremo-e-assunzioni-ferme-murone-risponda_68965/",
    technicalComment:
      "Il giornale riferisce di un’interrogazione sulle assunzioni. Restano da verificare la risposta e il personale in servizio.",
  },
  {
    promiseId: id("3-6"),
    evidenceStage: "citazione",
    actType: "altro",
    contributionType: "indirizzo politico",
    date: "2026-11-19",
    title: "Il Lametino · Consiglio aperto su Scordovillo",
    externalUrl:
      "https://www.lametino.it/ultime/lamezia-al-via-i-lavori-del-consiglio-comunale-aperto-sullo-sgombero-del-campo-rom.html",
    technicalComment:
      "La cronaca documenta il confronto in Consiglio sul futuro del campo. Non riferisce un esito sulla riqualificazione delle due aree.",
  },
  {
    promiseId: id("4-1"),
    evidenceStage: "atto",
    actType: "altro",
    contributionType: "atto amministrativo",
    date: "2025-07-15",
    title: "Decreto del sindaco 29 · p. 3",
    externalUrl:
      "https://trasparenza.tinnvision.cloud/traspamm/documenti/view/00301390795/2025/2061/DOC_2025_2061_Omissis_Decreto_n_29_Prop_2025_2198_2.pdf#page=3",
    technicalComment:
      "Il decreto assegna Cultura e Turismo alla stessa componente della Giunta con decorrenza immediata.",
  },
  {
    promiseId: id("4-1"),
    evidenceStage: "risultato",
    actType: "altro",
    contributionType: "avanzamento",
    date: "2025-07-08",
    title: "ANSA · Nomina della Giunta",
    externalUrl:
      "https://www.ansa.it/calabria/notizie/2025/07/08/comune-lamezia-nominata-nuova-giunta_d66b55d7-561f-4ee0-9e2a-096380664ebc.html",
    technicalComment:
      "Alla formazione della Giunta, Cultura e Turismo fanno capo ad Annalisa Spinelli. Il dato riguarda la composizione iniziale.",
  },
  {
    promiseId: id("14-10"),
    evidenceStage: "citazione",
    actType: "comunicato",
    contributionType: "indirizzo politico",
    date: "2025-11-07",
    title: "Comune · Natale insieme 2025",
    externalUrl: "https://www.comune.lamezia-terme.cz.it/it/news/1920362",
    technicalComment:
      "Il Comune invita associazioni, scuole, commercianti e operatori a progettare insieme il cartellone il 12 novembre.",
  },
  {
    promiseId: id("14-10"),
    evidenceStage: "risultato",
    actType: "altro",
    contributionType: "avanzamento",
    date: "2025-12-14",
    title: "Catanzaro Channel · Cartellone natalizio 2025",
    externalUrl:
      "https://www.catanzarochannel.it/attualita/natale-insieme-a-lamezia-terme-capodanno-in-piazza-con-syria-e-la-discoteca-sotto-le-stelle-wug94pte",
    technicalComment:
      "Il cartellone 2025 risulta pubblicato. La fonte non consente di stabilire quando sia cominciata l’organizzazione.",
  },
  {
    promiseId: id("14-10"),
    evidenceStage: "atto",
    actType: "bando",
    contributionType: "atto amministrativo",
    date: "2026-11-23",
    title: "Comune · Avviso Natale insieme 2026–2027",
    externalUrl:
      "https://comune.lamezia-terme.cz.it/it/news/manifestazione-di-interesse-per-proposte-progettuali-cartellone-unico-integrato-degli-eventi-dicembre-gennaio",
    technicalComment:
      "Per l’edizione successiva il Comune pubblica l’avviso per gli eventi da dicembre 2026 a gennaio 2027. Il calendario definitivo resta da verificare.",
  },
  {
    promiseId: id("19-4"),
    evidenceStage: "risultato",
    actType: "altro",
    contributionType: "avanzamento",
    date: "2026-01-20",
    title: "Corriere di Lamezia · Inaugurazione del palazzetto",
    externalUrl:
      "https://www.corrieredilamezia.it/attualita/2026_01_20/inaugurato-il-nuovo-palazzetto-dello-sport-a-lamezia-opera-strategica-per-il-futuro-della-citta_58255/",
    technicalComment:
      "Il nuovo palazzetto è stato inaugurato. Resta da verificare la piena operatività per tutte le attività previste.",
  },
  {
    promiseId: id("7-7"),
    evidenceStage: "citazione",
    actType: "comunicato",
    contributionType: "indirizzo politico",
    date: "2026-03-02",
    title: "Comune · Questionario sul piano del traffico",
    externalUrl:
      "https://www.comune.lamezia-terme.cz.it/it/news/115171/piano-generale-del-traffico-urbano-questionario",
    technicalComment:
      "Il Comune invita i cittadini a contribuire alla redazione del piano. L’approvazione della revisione è da verificare.",
  },
  {
    promiseId: id("15-3"),
    evidenceStage: "citazione",
    actType: "comunicato",
    contributionType: "indirizzo politico",
    date: "2025-11-17",
    title: "Comune · Aggiornamento di Municipium",
    externalUrl: "https://comune.lamezia-terme.cz.it/it/news/1923313",
    technicalComment:
      "Il Comune annuncia il rilascio graduale della nuova versione dell’app già esistente. Resta da controllare quali servizi siano disponibili a Lamezia.",
  },
  {
    promiseId: id("19-10"),
    evidenceStage: "risultato",
    actType: "altro",
    contributionType: "avanzamento",
    date: "2026-07-28",
    title: "Corriere di Lamezia · Sport Village 2026",
    externalUrl:
      "https://www.corrieredilamezia.it/sport/2026_07_28/lamezia-sport-village-2026-cala-il-sipario-grande-partecipazione-e-la-richiesta-di-rendere-levento-un-appuntamento-stabile-della-citta_65262/",
    technicalComment:
      "Dal 23 al 25 luglio la Casa della Cultura ha ospitato tre giornate gratuite organizzate dal Terzo settore nel cartellone cittadino. Da verificare la copertura degli altri quartieri.",
  },
];
