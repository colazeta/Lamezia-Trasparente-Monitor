import currentAlbo from "../../../../data/public/albo/jcitygov-current.json";
import airTraffic from "./generated/lameziaAirTrafficMonthly.metadata.json";
import climate from "./generated/lameziaClimateDaily.metadata.json";
import d7b from "./generated/lameziaD7bSnapshot.json";
import { ispraWasteSnapshot, ispraWasteTerritorialComparison, ispraWasteComparisonAvailable } from "./ispraWasteSnapshot";

export interface DataSource {
  name: string;
  description: string;
  href: string;
  linkLabel: string;
  linkScope: "specifico" | "consultazione" | "fallback" | "generico";
  linkNote: string;
  dataType: "Ufficiale" | "Estratto" | "Arricchito" | "Da verificare";
  updateFrequency: string;
  limitations: string;
  portalHref?: `/${string}`;
}

export const DATA_SOURCES = [
  {
    name: "Albo Pretorio corrente — JCityGov",
    description: "Pubblicazioni in corso del Comune di Lamezia Terme, dal portale ufficiale corrente.",
    href: currentAlbo.officialUrl,
    linkLabel: "Apri l’Albo ufficiale corrente",
    linkScope: "specifico",
    linkNote: "Il collegamento apre gli atti in pubblicazione. Tinnvision resta una fonte storica distinta.",
    dataType: "Ufficiale",
    updateFrequency: "Letture periodiche; l’ultima rilevazione conservata è distinta dall’ultimo tentativo di controllo.",
    limitations: "Le pubblicazioni hanno finestre limitate. Il conteggio osservato non certifica la completezza dell’Albo ufficiale né l’assenza di atti.",
    portalHref: "/stato-monitoraggio#albo-comune-rilevazione",
  },
  {
    name: "Albo Pretorio storico — Tinnvision",
    description:
      "Documenti e pubblicazioni del precedente portale Tinnvision, conservati come fonte storica.",
    href: "https://albo.tinnvision.cloud/?ente=00301390795",
    linkLabel: "Apri l'Albo Pretorio comunale",
    linkScope: "specifico",
    linkNote:
      "Collegamento storico all’ente; per gli atti in pubblicazione usa il portale corrente JCityGov.",
    dataType: "Ufficiale",
    updateFrequency:
      "Archivio storico: non è la rilevazione corrente dell’Albo.",
    limitations:
      "La disponibilità dei documenti storici può essere incompleta; non attesta la presenza o l’assenza di atti correnti.",
  },
  {
    name: "Bandi di gara e contratti — feed Legge 190/2012",
    description:
      "Feed pubblico collegato alla sezione comunale sui contratti, usato per ricostruire affidamenti, CIG, importi e operatori quando presenti nel testo dell'atto.",
    href: "https://albo.tinnvision.cloud/export/xml?wich=190&ente=00301390795",
    linkLabel: "Apri il feed Legge 190/2012",
    linkScope: "specifico",
    linkNote:
      "Collegamento al feed tecnico usato per l'estrazione; non equivale alla scheda completa di ogni affidamento.",
    dataType: "Estratto",
    updateFrequency:
      "Monitoraggio automatico periodico; gli aggiornamenti seguono la pubblicazione del feed da parte del gestore del servizio.",
    limitations:
      "Alcuni campi non sono sempre strutturati nel feed e vengono estratti dal testo con regole conservative. Importi, operatori e classificazioni possono richiedere verifica sull'atto originale o sulla BDNCP.",
  },
  {
    name: "ANAC — Aggiudicatari",
    description:
      "Società ed enti individuati negli esiti delle gare censite dal registro dei contratti comunali.",
    href: "https://dati.anticorruzione.it/opendata/dataset/aggiudicatari",
    linkLabel: "Apri gli archivi degli aggiudicatari",
    linkScope: "specifico",
    linkNote:
      "L’Incarichimetro riporta l’archivio e la riga per ciascun operatore e CIG. Gli stessi nomi compaiono nei Contratti. Rielaborazione dei dati ANAC, CC BY-SA 4.0.",
    dataType: "Estratto",
    updateFrequency:
      "Rielaborazione su richiesta degli archivi dopo l’aggiornamento delle gare e delle aggiudicazioni.",
    limitations:
      "Copertura parziale. Solo soggetti riconoscibili con identificativo valido e denominazione esplicita. Le gare con più lotti contano una volta per operatore. Gli importi non ripartibili sono esclusi.",
  },
  {
    name: "Funzione pubblica — Consulenti Pubblici",
    description:
      "Incarichi esterni comunicati dal Comune di Lamezia Terme e pubblicati nell’Anagrafe delle prestazioni.",
    href: "https://consulentipubblici.dfp.gov.it/?ente=DFP00011199&tipologiasoggetto=CCE&anno=2024",
    linkLabel: "Consulta le schede del Comune per il 2024",
    linkScope: "specifico",
    linkNote:
      "Seleziona l’anno nel portale. Rielaborazione dei dati del Dipartimento della funzione pubblica, CC BY-SA 4.0.",
    dataType: "Estratto",
    updateFrequency:
      "Verifica delle annualità dal 2022 al 2026 con revisione manuale delle variazioni prima della pubblicazione.",
    limitations:
      "Il codice identifica l’incarico. Nomi uguali possono riferirsi a persone diverse. Gli anni senza schede disponibili non indicano necessariamente assenza di incarichi.",
  },
  {
    name: "Portale ANAC / BDNCP sui contratti pubblici",
    description:
      "Fonte nazionale di consultazione sui contratti pubblici e sulle schede collegate ai CIG quando disponibili.",
    href: "https://dati.anticorruzione.it/superset/dashboard/appalti/",
    linkLabel: "Apri il portale ANAC/BDNCP",
    linkScope: "consultazione",
    linkNote:
      "Collegamento a un portale nazionale di consultazione: non punta automaticamente alla scheda del singolo CIG.",
    dataType: "Ufficiale",
    updateFrequency:
      "Aggiornata secondo i flussi nazionali ANAC; il sito mostra i dati quando trasmessi dalle stazioni appaltanti e pubblicati dalla piattaforma.",
    limitations:
      "La disponibilità puntuale per singolo CIG può variare. Il collegamento ANAC non sostituisce la verifica degli atti di gara, degli allegati e delle determine pubblicate dall'ente.",
  },
  {
    name: "Catalogo Open Data del Comune di Lamezia Terme",
    description:
      "Catalogo comunale di dataset riutilizzabili, con risorse CSV, JSON o altri formati pubblicati dall'ente.",
    href: "https://opendata.comune.lamezia-terme.cz.it",
    linkLabel: "Apri il catalogo Open Data comunale",
    linkScope: "specifico",
    linkNote:
      "Collegamento al catalogo comunale; ogni dataset va letto nella propria scheda ufficiale e nelle risorse collegate.",
    dataType: "Ufficiale",
    updateFrequency:
      "Sincronizzazione periodica del catalogo e delle risorse tabellari; la frequenza effettiva dipende dagli aggiornamenti pubblicati dall'ente.",
    limitations:
      "I dataset possono avere granularità, completezza e periodicità diverse. Le trasformazioni tabellari e gli snapshot locali servono alla consultazione civica e vanno confrontati con la scheda ufficiale del dataset.",
  },
  {
    name: "ISTAT — Demo demografia e popolazione residente",
    description: "Serie annuali sulla popolazione residente, cittadinanza, paese di nascita ed età.",
    href: "https://demo.istat.it/",
    linkLabel: "Apri il portale Demo ISTAT",
    linkScope: "consultazione",
    linkNote: "Le schede conservano la fonte e il riferimento di ciascuna estrazione; la cittadinanza non coincide con il paese di nascita.",
    dataType: "Ufficiale",
    updateFrequency: "Controllo alla diffusione annuale ISTAT e in occasione delle revisioni documentate.",
    limitations: "Le edizioni annuali hanno distinti periodi e stati di revisione, non sempre attestati. La serie comunale non è direttamente confrontabile con ISTAT.",
    portalHref: "/opendata?tema=population-society&dataset=lamezia-demographic-trend",
  },
  {
    name: "ISTAT — Bilancio demografico mensile (D7B)",
    description: "Movimenti naturali e migratori mensili e consistenza della popolazione residente.",
    href: d7b.releaseUrl,
    linkLabel: "Apri l’edizione D7B conservata",
    linkScope: "specifico",
    linkNote: "Collegamento all’edizione documentata, distinta dal servizio corrente. Licenza CC BY 4.0.",
    dataType: "Ufficiale",
    updateFrequency: "Verifica alla nuova diffusione mensile ISTAT.",
    limitations: "La base iniziale di gennaio è definitiva; i mesi successivi sono provvisori. Nessuna proiezione sui mesi mancanti.",
    portalHref: "/opendata?tema=population-society&dataset=lamezia-demographic-trend",
  },
  {
    name: "Assaeroporti — Traffico aeroportuale mensile",
    description: "Passeggeri e movimenti complessivi dell’aeroporto di Lamezia Terme per mese.",
    href: airTraffic.source_url,
    linkLabel: "Apri Assaeroporti",
    linkScope: "consultazione",
    linkNote: airTraffic.source + ". " + airTraffic.licence_or_terms_note,
    dataType: "Estratto",
    updateFrequency: airTraffic.update_policy + " Il consenso non autorizza esplicitamente il prelievo automatizzato.",
    limitations: airTraffic.caveat,
    portalHref: "/opendata?tema=mobility-connections&dataset=lamezia-air-traffic-monthly",
  },
  {
    name: "ISPRA — Catasto dei rifiuti comunali",
    description: "Quantità di rifiuti urbani e raccolta differenziata a Lamezia Terme, per annualità disponibili.",
    href: ispraWasteSnapshot.sourceUrl,
    linkLabel: "Apri la tabella comunale del Catasto ISPRA",
    linkScope: "specifico",
    linkNote: "Tabelle ufficiali e CSV comunale confrontati; impronta dell’originale conservata.",
    dataType: "Ufficiale",
    updateFrequency: "Verifica alla nuova edizione annuale ISPRA.",
    limitations: "Il controllo del Rapporto territoriale non aggiorna il Catasto. La quota differenziata non misura il riciclo effettivo.",
    portalHref: "/opendata?tema=climate-territory#waste-collection-data",
  },
  {
    name: "ISPRA — Rapporto Rifiuti Urbani (confronto territoriale)",
    description: "Quantità e quote di raccolta differenziata per provincia, regione e Italia.",
    href: ispraWasteTerritorialComparison.reportUrl + "#page=" + ispraWasteTerritorialComparison.territorialTable.pdfPage,
    linkLabel: "Apri il Rapporto ISPRA e la tabella provinciale",
    linkScope: "specifico",
    linkNote: "Rapporto originale con impronta e riscontro delle tabelle provinciali e regionali. Edizione distinta dal Catasto.",
    dataType: "Ufficiale",
    updateFrequency: "Verifica alla nuova edizione annuale del Rapporto ISPRA.",
    limitations: "Quote delle quantità territoriali complessive, non medie comunali. La provincia comprende Lamezia; non è una misura del riciclo.",
    portalHref: ispraWasteComparisonAvailable
      ? "/opendata?tema=climate-territory#waste-territorial-comparison"
      : "/opendata?tema=climate-territory#waste-collection-data",
  },
  {
    name: "MIMIT — Prezzi carburanti e anagrafica impianti",
    description: "Estrazioni giornaliere e archivio storico dei prezzi comunicati dai distributori.",
    href: "https://www.mimit.gov.it/it/open-data/elenco-dataset/carburanti-prezzi-praticati-e-anagrafica-degli-impianti",
    linkLabel: "Apri gli open data carburanti MIMIT",
    linkScope: "specifico",
    linkNote: "Edizioni giornaliere delle 8:00 e archivio storico seguono acquisizioni separate; provenienza e copertura sono esplicite.",
    dataType: "Ufficiale",
    updateFrequency: "Controlli giornalieri distinti per la vista Oggi e l’archivio consultabile.",
    limitations: "I prezzi possono essere comunicati fino a otto giorni prima; gli impianti osservati possono essere meno di quelli registrati. Nessun prezzo garantito alla pompa.",
    portalHref: "/opendata/carburanti",
  },
  {
    name: "Open-Meteo — Serie climatica giornaliera (ERA5)",
    description: "Temperature e precipitazioni giornaliere su griglia per la serie climatica locale.",
    href: climate.source_url,
    linkLabel: "Apri la richiesta originale dell’archivio ERA5",
    linkScope: "specifico",
    linkNote: climate.licence_or_terms_note,
    dataType: "Estratto",
    updateFrequency: climate.update_policy,
    limitations: climate.caveat + " I giorni più recenti possono essere provvisori, da Open-Meteo Forecast.",
    portalHref: "/opendata?tema=climate-territory&dataset=lamezia-climate-daily",
  },
  {
    name: "Comune di Lamezia Terme — Attuazione Misure PNRR",
    description:
      "Indice e schede puntuali dei progetti pubblicati nella sezione PNRR comunale, con CUP, importi, soggetti e allegati quando esposti.",
    href: "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr",
    linkLabel: "Apri la sezione PNRR del Comune",
    linkScope: "specifico",
    linkNote:
      "Fonte locale primaria del feed statico; ogni scheda conserva il proprio URL puntuale, l'ordine degli allegati esposti e viene riconciliata con gli atti Albo soltanto tramite CUP identico.",
    dataType: "Ufficiale",
    updateFrequency:
      "Controllo automatico ogni sei ore; il sito rileva i CUP nuovi e conserva l'ultima materializzazione valida quando l'acquisizione o i controlli falliscono.",
    limitations:
      "Il perimetro coincide con le schede pubblicate nella sezione comunale e non equivale al censimento nazionale completo. La fase documentale è derivata dal solo titolo dell'allegato per facilitare la navigazione: non è uno stato di avanzamento. La data di pubblicazione non è trattata come data di aggiornamento.",
  },
  {
    name: "OpenCUP — Sistema CUP",
    description:
      "Schede ufficiali delle decisioni di investimento pubblico registrate nel Sistema CUP, usate per arricchire i progetti comunali tramite CUP identico.",
    href: "https://www.opencup.gov.it/portale/web/opencup/home",
    linkLabel: "Apri OpenCUP",
    linkScope: "consultazione",
    linkNote:
      "Ogni progetto PNRR con CUP avvia automaticamente l'acquisizione della scheda OpenCUP; data e stato dell'acquisizione restano tracciati e i valori non sovrascrivono quelli della fonte comunale.",
    dataType: "Ufficiale",
    updateFrequency:
      "Acquisizione automatica ogni sei ore delle schede puntuali; OpenCUP dichiara attività giornaliera di bonifica del corredo informativo e aggiornamento mensile dei dataset massivi.",
    limitations:
      "Lo stato del CUP descrive il codice nel Sistema CUP e non lo stato dei lavori. L'associazione PNRR indicata in OpenCUP può derivare da quanto segnalato dal titolare in fase di generazione e non prova, da sola, l'ammissione definitiva al finanziamento. Dati rilasciati dal portale con licenza CC-BY.",
  },
  {
    name: "Italia Domani — Open data PNRR",
    description:
      "Dataset nazionali sui progetti PNRR, filtrati per il Comune di Lamezia Terme e collegati ai CUP quando presenti.",
    href: "https://www.italiadomani.gov.it/it/catalogo-open-data.html",
    linkLabel: "Apri il catalogo Open data PNRR",
    linkScope: "consultazione",
    linkNote:
      "Collegamento al catalogo nazionale: il filtro territoriale e l'associazione ai CUP sono parte della consultazione locale.",
    dataType: "Ufficiale",
    updateFrequency:
      "Aggiornata secondo il calendario nazionale di pubblicazione dei dati PNRR; il sito effettua controlli periodici e conserva l'ultima sincronizzazione riuscita.",
    limitations:
      "I dati nazionali possono essere aggiornati con ritardi rispetto agli atti locali. Stato, importi e cronoprogrammi vanno letti insieme agli atti comunali e alle eventuali variazioni di progetto.",
  },
  {
    name: "OpenPNRR — Openpolis",
    description:
      "Fonte civica usata come fallback tecnico per consultare progetti PNRR quando i CSV nazionali non sono raggiungibili.",
    href: "https://openpnrr.it/",
    linkLabel: "Apri OpenPNRR",
    linkScope: "fallback",
    linkNote:
      "Collegamento di supporto/fallback metodologico; la fonte primaria resta il catalogo ufficiale Italia Domani e la documentazione dell'ente attuatore.",
    dataType: "Arricchito",
    updateFrequency:
      "Consultata solo come fonte di supporto/fallback; gli aggiornamenti dipendono dal servizio OpenPNRR e dalle basi dati nazionali sottostanti.",
    limitations:
      "È una rielaborazione civica di dati PNRR e non sostituisce il catalogo ufficiale Italia Domani né gli atti dell'ente attuatore.",
  },
  {
    name: "ANBSC — Open data beni sequestrati e confiscati",
    description:
      "Dataset nazionale sui beni immobili destinati o in gestione, filtrato per il territorio comunale quando disponibile.",
    href: "https://www.anbsc.it/opendata/beni-immobili-destinati.csv",
    linkLabel: "Apri il CSV ANBSC",
    linkScope: "specifico",
    linkNote:
      "Collegamento diretto al CSV nazionale; eventuali filtri territoriali, normalizzazioni e geocodifiche sono passaggi locali da verificare.",
    dataType: "Ufficiale",
    updateFrequency:
      "Sincronizzazione periodica del CSV nazionale; la frequenza effettiva dipende dalla pubblicazione ANBSC.",
    limitations:
      "Localizzazione, stato amministrativo e destinazione possono cambiare o richiedere verifica documentale. Le geocodifiche e le aggregazioni territoriali sono arricchimenti da trattare con cautela.",
  },
  {
    name: "Registro comunale degli accessi civici",
    description:
      "Registro ufficiale delle richieste di accesso civico e generalizzato quando pubblicato dall'ente o importato da documenti comunali.",
    href: "https://www.comune.lamezia-terme.cz.it/",
    linkLabel: "Apri il sito istituzionale del Comune",
    linkScope: "generico",
    linkNote:
      "Collegamento generico al sito dell'ente, usato quando il repository non documenta un URL stabile e puntuale del registro.",
    dataType: "Estratto",
    updateFrequency:
      "Aggiornamento manuale o periodico in base alla disponibilità del registro ufficiale e dei file pubblicati dal Comune.",
    limitations:
      "Oggetti, esiti e date possono provenire da CSV o documenti ufficiali con formati non uniformi. Ogni riga deve essere letta insieme al registro o all'atto di provenienza.",
  },
  {
    name: "Programma elettorale di Mario Murone e liste collegate",
    description:
      "Sintesi delle proposte presentate alle elezioni comunali del 2025, con riferimenti puntuali al documento e riscontri da cercare.",
    href: "https://www.comune.lamezia-terme.cz.it/it/news/bilanci-preventivi-di-spesa-candidati-a-sindaco",
    linkLabel: "Apri i programmi elettorali sul sito del Comune",
    linkScope: "specifico",
    linkNote:
      "Tra gli allegati del 29 aprile 2025 seleziona il programma di Mario Murone e liste collegate.",
    dataType: "Estratto",
    updateFrequency:
      "Lettura redazionale del PDF di 21 pagine. Revisione manuale in caso di rettifiche o nuovi riscontri.",
    limitations:
      "La suddivisione in proposte è redazionale. Il testo elettorale documenta le intenzioni, l’attuazione richiede riscontri successivi.",
  },
  {
    name: "Atti fondamentali, performance, legalità e pareri",
    description:
      "Documenti istituzionali come Statuto, regolamenti, PIAO, bilanci, indicatori di performance, requisiti di trasparenza e pareri di organismi di controllo.",
    href: "https://www.comune.lamezia-terme.cz.it/",
    linkLabel: "Apri il sito istituzionale del Comune",
    linkScope: "generico",
    linkNote:
      "Collegamento generico al sito dell'ente; le schede puntuali dei documenti possono richiedere ricerca nella sezione istituzionale aggiornata.",
    dataType: "Da verificare",
    updateFrequency:
      "Aggiornamento redazionale o automatico dove disponibile; la periodicità varia per tipologia di documento e per pubblicazione istituzionale.",
    limitations:
      "Le schede possono includere collegamenti, note e sintesi civiche. La valutazione di completezza documentale richiede sempre il confronto con l'ultimo documento ufficiale pubblicato dall'ente.",
  },
] as const satisfies readonly DataSource[];

export type DataSourceName = (typeof DATA_SOURCES)[number]["name"];

export const DATA_SOURCE_BY_NAME = Object.fromEntries(
  DATA_SOURCES.map((source) => [source.name, source]),
) as Record<DataSourceName, (typeof DATA_SOURCES)[number]>;
