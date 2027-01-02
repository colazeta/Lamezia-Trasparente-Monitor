import currentAlbo from "../../../../data/public/albo/jcitygov-current.json";
import airTraffic from "./generated/lameziaAirTrafficMonthly.metadata.json";
import climate from "./generated/lameziaClimateDaily.metadata.json";
import d7b from "./generated/lameziaD7bSnapshot.json";
import { ispraWasteSnapshot, ispraWasteTerritorialComparison } from "./ispraWasteSnapshot";
import { DATA_SOURCE_BY_NAME, type DataSourceName } from "@/data/dataSources";
import { LAMEZIA_PNRR_STATIC_DATA } from "@/data/lameziaPnrr";

export interface DataQualityIndicator {
  sourceName: DataSourceName;
  lastKnownUpdate: string;
  sourceTraceability: "Calcolato" | "Documentato";
  sourceLinkAvailability: string;
  identifierCoverage: string;
  attachmentAvailability: string;
  coverageLimits: string;
}

interface DataQualityNote {
  sourceName: DataSourceName;
  lastKnownUpdate: string;
  identifierCoverage: string;
  attachmentAvailability: string;
}

export interface QualityLegendItem {
  label: "Calcolato" | "Documentato/manuale" | "Non applicabile";
  text: string;
}

const DATA_QUALITY_NOTES = [
  {
    sourceName: "Albo Pretorio corrente — JCityGov",
    lastKnownUpdate: `Rilevazione conservata del ${currentAlbo.observedAt.slice(0, 10)} (UTC), non orario dell’ultimo tentativo.`,
    identifierCoverage: "Numero di pubblicazione e date riconciliati nel registro. Il totale osservato non certifica l’intero Albo.",
    attachmentAvailability: "I documenti e gli allegati ufficiali restano nelle singole schede dell’Albo; non tutti sono replicati.",
  },
  {
    sourceName: "Albo Pretorio storico — Tinnvision",
    lastKnownUpdate:
      "Archivio storico Tinnvision: non è la rilevazione corrente. Consulta la fonte JCityGov per gli atti in pubblicazione.",
    identifierCoverage:
      "Documentato/manuale: numero atto, tipo e date dipendono dalla pubblicazione ufficiale; copertura aggregata non calcolata qui.",
    attachmentAvailability:
      "Documentato/manuale: allegati presenti quando pubblicati dall'Albo e recuperabili nella finestra pubblica; quota non calcolata qui.",
  },
  {
    sourceName: "Bandi di gara e contratti — feed Legge 190/2012",
    lastKnownUpdate:
      "Documentato: sincronizzazione periodica del feed; il valore puntuale dipende dall'ultima pubblicazione del gestore.",
    identifierCoverage:
      "Documentato/manuale: CIG e operatori possono essere presenti o estratti dal testo; percentuale non calcolata senza uno snapshot strutturato.",
    attachmentAvailability:
      "Documentato/manuale: gli allegati vanno verificati sugli atti collegati; quota non calcolata dal feed sintetico.",
  },
  {
    sourceName: "ANAC — Aggiudicatari",
    lastKnownUpdate:
      "Data di acquisizione degli archivi riportata nella vista Fornitori.",
    identifierCoverage:
      "CIG e numero gara collegano l’esito al registro. Una chiave ricavata dall’identificativo dell’operatore raggruppa le partecipazioni senza pubblicare il codice fiscale.",
    attachmentAvailability:
      "Archivio ZIP e posizione del record per ogni attribuzione consultabile.",
  },
  {
    sourceName: "Funzione pubblica — Consulenti Pubblici",
    lastKnownUpdate:
      "Verifica del 12 dicembre 2026. La ricerca restituisce schede per il periodo 2022–2024.",
    identifierCoverage:
      "Un identificativo per ogni incarico. Il destinatario non ha una chiave pubblica utilizzabile per il raggruppamento.",
    attachmentAvailability:
      "Rinvio alla ricerca annuale dell’ente. Documenti personali e allegati esclusi dalla copia locale.",
  },
  {
    sourceName: "Portale ANAC / BDNCP sui contratti pubblici",
    lastKnownUpdate:
      "Documentato: aggiornamento secondo flussi nazionali ANAC; nessun timestamp locale calcolato in questa sezione.",
    identifierCoverage:
      "Documentato/manuale: il CIG è l'identificativo di consultazione, ma la disponibilità puntuale varia per scheda e trasmissione.",
    attachmentAvailability:
      "Non applicabile in questa matrice: la sezione monitora il collegamento alle schede, non la presenza di allegati locali.",
  },
  {
    sourceName: "Catalogo Open Data del Comune di Lamezia Terme",
    lastKnownUpdate:
      "Documentato: sincronizzazione periodica del catalogo; le date effettive restano nei metadati delle singole schede.",
    identifierCoverage:
      "Documentato/manuale: identificativi e campi chiave variano per dataset; copertura aggregata non confrontabile tra risorse eterogenee.",
    attachmentAvailability:
      "Documentato/manuale: risorse CSV, JSON o altri formati sono collegate nelle schede quando pubblicate; quota aggregata non calcolata qui.",
  },
  {
    sourceName: "ISTAT — Demo demografia e popolazione residente",
    lastKnownUpdate: "Le singole serie riportano data di riferimento e controllo. Non sono tutte simultanee o con stato definitivo attestato.",
    identifierCoverage: "Codice ISTAT 079160; periodi e popolazioni di riferimento distinti. Non applicabile un conteggio di identificativi individuali.",
    attachmentAvailability: "Tabelle aggregate dalle estrazioni originali ISTAT, non schede nominative.",
  },
  {
    sourceName: "ISTAT — Bilancio demografico mensile (D7B)",
    lastKnownUpdate: `Edizione ${d7b.editionDate}, fino a ${d7b.referenceThrough}; copia verificata, non servizio corrente.`,
    identifierCoverage: `Codice ISTAT ${d7b.response.geography.code}; ${d7b.response.current.length} mesi riconciliati.`,
    attachmentAvailability: "Originale ISTAT con impronta conservata e riferimento all’edizione; nessun record personale.",
  },
  {
    sourceName: "Assaeroporti — Traffico aeroportuale mensile",
    lastKnownUpdate: `Copia fino a ${airTraffic.latest_data_point}; materializzata il ${airTraffic.generated_at.slice(0, 10)}, non prova di un controllo dell’ultima edizione.`,
    identifierCoverage: `Un aeroporto, ${airTraffic.record_count.toLocaleString("it-IT")} mesi conservati; non identificativi di persone o voli.`,
    attachmentAvailability: "Tabelle aggregate mensili riutilizzate con attribuzione e autorizzazione, non registri individuali.",
  },
  {
    sourceName: "ISPRA — Catasto dei rifiuti comunali",
    lastKnownUpdate: `Edizione ${ispraWasteSnapshot.sourceUpdatedOn}; verifica ${ispraWasteSnapshot.retrievedOn}; annualità ${ispraWasteSnapshot.previous.year}–${ispraWasteSnapshot.current.year}.`,
    identifierCoverage: `Codice comunale ISTAT ${ispraWasteSnapshot.municipalityCode}, due annualità; dati aggregati, non singoli conferimenti.`,
    attachmentAvailability: "Tabella comunale e CSV originale con impronta; nessun allegato individuale.",
  },
  {
    sourceName: "ISPRA — Rapporto Rifiuti Urbani (confronto territoriale)",
    lastKnownUpdate: `Rapporto del ${ispraWasteTerritorialComparison.release}, verificato il ${ispraWasteTerritorialComparison.checkedOn}; distinto dal Catasto.`,
    identifierCoverage: "Tre aggregati territoriali e due annualità; non medie dei comuni né singoli conferimenti.",
    attachmentAvailability: `PDF originale e tabelle ${ispraWasteTerritorialComparison.regionalTable.number} e ${ispraWasteTerritorialComparison.territorialTable.number} con impronta conservata.`,
  },
  {
    sourceName: "MIMIT — Prezzi carburanti e anagrafica impianti",
    lastKnownUpdate: "Date distinte nelle due copie pubblicate, Oggi e archivio. La data dell’edizione non attesta l’orario dell’ultimo tentativo.",
    identifierCoverage: "Identificativo impianto e data; copertura degli impianti osservati distinta da quella degli impianti registrati.",
    attachmentAvailability: "Estratti e archivio MIMIT, non fascicoli con allegati locali.",
  },
  {
    sourceName: "Open-Meteo — Serie climatica giornaliera (ERA5)",
    lastKnownUpdate: `Copia fino al ${climate.latest_data_point}; materializzata il ${climate.generated_at.slice(0, 10)}.`,
    identifierCoverage: `${climate.record_count.toLocaleString("it-IT")} giorni, punto su griglia meteorologica fisso; non stazioni certificate.`,
    attachmentAvailability: "Serie tabellare locale e richiesta originale; non misure certificate di una stazione.",
  },
  {
    sourceName: "Comune di Lamezia Terme — Attuazione Misure PNRR",
    lastKnownUpdate: `Calcolato: feed materializzato il ${LAMEZIA_PNRR_STATIC_DATA.metadata.materialized_at}; la data descrive l'acquisizione, non l'aggiornamento amministrativo dei progetti.`,
    identifierCoverage: `Calcolato: ${LAMEZIA_PNRR_STATIC_DATA.coverage.projects_with_cup} schede con CUP su ${LAMEZIA_PNRR_STATIC_DATA.coverage.projects} schede comunali acquisite.`,
    attachmentAvailability: `Calcolato: ${LAMEZIA_PNRR_STATIC_DATA.coverage.municipal_attachments} allegati esposti nelle schede comunali; ${LAMEZIA_PNRR_STATIC_DATA.coverage.municipal_attachments_classified} classificati per fase documentale dal titolo e ${LAMEZIA_PNRR_STATIC_DATA.coverage.municipal_attachments_with_year} con almeno un anno esplicito. Sono inoltre presenti ${LAMEZIA_PNRR_STATIC_DATA.coverage.albo_evidence} atti Albo pubblicabili nel feed.`,
  },
  {
    sourceName: "OpenCUP — Sistema CUP",
    lastKnownUpdate: `Calcolato: il feed conserva per ogni CUP data e stato dell'acquisizione OpenCUP; nell'ultima versione pubblicata risultano ${LAMEZIA_PNRR_STATIC_DATA.coverage.projects_with_opencup_fresh} corredi aggiornati, ${LAMEZIA_PNRR_STATIC_DATA.coverage.projects_with_opencup_stale} conservati dall'ultima acquisizione valida e ${LAMEZIA_PNRR_STATIC_DATA.coverage.projects_pending_opencup} in attesa. La materializzazione del ${LAMEZIA_PNRR_STATIC_DATA.metadata.materialized_at} non rappresenta una modifica amministrativa del singolo CUP.`,
    identifierCoverage: `Calcolato: ${LAMEZIA_PNRR_STATIC_DATA.coverage.projects_with_opencup} schede OpenCUP riconciliate tramite CUP identico su ${LAMEZIA_PNRR_STATIC_DATA.coverage.projects_with_cup} progetti comunali dotati di CUP; ogni nuovo CUP viene acquisito automaticamente e, se OpenCUP non è temporaneamente disponibile, resta in attesa di ritentativo. Costo totale disponibile per ${LAMEZIA_PNRR_STATIC_DATA.coverage.projects_with_opencup_total_cost} schede e finanziamento pubblico per ${LAMEZIA_PNRR_STATIC_DATA.coverage.projects_with_opencup_public_funding}. I campi mancanti restano null e non diventano zero.`,
    attachmentAvailability:
      "Non applicabile: OpenCUP è usato per il corredo anagrafico della decisione di investimento; gli allegati restano quelli pubblicati nelle schede comunali e negli atti Albo autorizzati.",
  },
  {
    sourceName: "Italia Domani — Open data PNRR",
    lastKnownUpdate:
      "Documentato: aggiornamento secondo calendario nazionale PNRR; questa pagina conserva solo la regola di consultazione.",
    identifierCoverage:
      "Documentato/manuale: il CUP è l'identificativo principale; la copertura va verificata sugli open data nazionali filtrati.",
    attachmentAvailability:
      "Non applicabile in questa matrice: i dataset PNRR sono basi tabellari nazionali, non fascicoli con allegati locali.",
  },

  {
    sourceName: "OpenPNRR — Openpolis",
    lastKnownUpdate:
      "Documentato/manuale: fonte di supporto consultata solo come fallback; gli aggiornamenti dipendono dal servizio OpenPNRR e dalle basi dati PNRR sottostanti.",
    identifierCoverage:
      "Documentato/manuale: CUP e collegamenti di progetto vanno confrontati con il catalogo ufficiale Italia Domani e con gli atti dell'ente attuatore; copertura locale non calcolata qui.",
    attachmentAvailability:
      "Non applicabile in questa matrice: fonte civica di consultazione e rielaborazione, non fascicolo locale con allegati monitorati dal portale.",
  },
  {
    sourceName: "ANBSC — Open data beni sequestrati e confiscati",
    lastKnownUpdate:
      "Documentato: sincronizzazione periodica del CSV nazionale; il timestamp puntuale dipende dalla pubblicazione ANBSC.",
    identifierCoverage:
      "Documentato/manuale: localizzazione e stato amministrativo sono campi del CSV nazionale; copertura locale non calcolata qui.",
    attachmentAvailability:
      "Non applicabile in questa matrice: fonte tabellare nazionale senza allegati locali monitorati dal portale.",
  },
  {
    sourceName: "Registro comunale degli accessi civici",
    lastKnownUpdate:
      "Documentato/manuale: aggiornamento in base alla disponibilità del registro ufficiale o dei file importati.",
    identifierCoverage:
      "Documentato/manuale: date, oggetti ed esiti dipendono dal formato del registro; copertura aggregata non calcolata qui.",
    attachmentAvailability:
      "Documentato/manuale: eventuali file o documenti di provenienza vanno letti con il registro ufficiale; quota non calcolata qui.",
  },

  {
    sourceName: "Programma elettorale di Mario Murone e liste collegate",
    lastKnownUpdate:
      "Documentato/manuale: programma pubblicato il 29 aprile 2025. Testo consultato il 12 dicembre 2026.",
    identifierCoverage:
      "Ogni proposta ha un identificativo redazionale, una pagina del PDF e un riferimento al testo. La verifica degli atti di attuazione è distinta.",
    attachmentAvailability:
      "Il programma originale è disponibile in PDF. I rimandi nelle schede aprono la pagina pertinente nei lettori compatibili.",
  },
  {
    sourceName: "Atti fondamentali, performance, legalità e pareri",
    lastKnownUpdate:
      "Documentato/manuale: periodicità variabile per tipologia di documento istituzionale; questa matrice non calcola un timestamp unico di aggiornamento.",
    identifierCoverage:
      "Documentato/manuale: estremi, annualità e versioni dipendono dalle schede ufficiali dei singoli documenti; copertura aggregata non calcolata qui.",
    attachmentAvailability:
      "Documentato/manuale: documenti e pareri vanno confrontati con l'ultima pubblicazione ufficiale dell'ente; quota di allegati non calcolata qui.",
  },
] satisfies readonly DataQualityNote[];

export const DATA_QUALITY_EXCLUDED_SOURCE_NAMES =
  [] satisfies readonly DataSourceName[];

const getSourceLinkAvailability = (href: string) =>
  href.trim().length > 0
    ? "Disponibile: la scheda fonte contiene un link pubblico verificabile."
    : "Non documentato: la scheda fonte non contiene un link pubblico verificabile.";

export const DATA_QUALITY_MATRIX = DATA_QUALITY_NOTES.map((indicator) => {
  const source = DATA_SOURCE_BY_NAME[indicator.sourceName];

  return {
    ...indicator,
    sourceTraceability: "Calcolato",
    sourceLinkAvailability: getSourceLinkAvailability(source.href),
    coverageLimits: source.limitations,
  };
}) satisfies readonly DataQualityIndicator[];

export const QUALITY_LEGEND = [
  {
    label: "Calcolato",
    text: "valore derivato direttamente da campi già presenti in questa pagina, ad esempio la presenza di un link pubblico nella scheda fonte.",
  },
  {
    label: "Documentato/manuale",
    text: "nota metodologica ricavata dalle schede fonte esistenti: segnala che l'aggregato non è ancora calcolato da uno snapshot strutturato.",
  },
  {
    label: "Non applicabile",
    text: "indicatore non confrontabile per quella fonte, ad esempio allegati locali su dataset tabellari nazionali.",
  },
] satisfies readonly QualityLegendItem[];
