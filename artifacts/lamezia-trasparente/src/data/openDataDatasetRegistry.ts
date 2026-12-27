import donationSnapshotUrl from "./donazioneMidollo2025.json?url&no-inline";
import touristStaysCsv from "@/data/lamezia-arrivi-pernottamenti-2025.csv?url&no-inline";
import assetLayer from "../../../../data/processed/territorio/beni_confiscati_lamezia.geojson?raw";
import airTrafficMetadata from "./generated/lameziaAirTrafficMonthly.metadata.json";
import {
  LAMEZIA_OPEN_DATA_SERIES_BY_ID,
  type LameziaOpenDataSeriesStatusItem,
} from "@/data/lameziaOpenDataSeriesStatus";

// The static distribution can intentionally exclude every location. Only
// offer it in the map filters once there are publishable geometries.
const hasAssetPoints = JSON.parse(assetLayer).features.some(
  (feature: { geometry?: unknown }) => Boolean(feature.geometry),
);

export type OpenDataThemeStatus = "published" | "ready";
export type OpenDataDatasetFormat = "JSON" | "CSV" | "API" | "GeoJSON" | "XLSX" | "ZIP";
export type OpenDataDatasetLayer = "canonical";

export type OpenDataDetailKind =
  | "air-traffic-monthly"
  | "tourist-stays-2025"
  | "climate-daily"
  | "demographic-trend"
  | "families-children"
  | "household-composition-2023"
  | "foreign-residents-age-sex"
  | "bone-marrow-donation";

export interface OpenDataDistribution {
  id: string;
  label: string;
  format: OpenDataDatasetFormat;
  url: string;
  downloadName?: string;
  metadataOnly?: boolean;
  description?: string;
}

function researchDistributions(id: string, includeCsv = true): OpenDataDistribution[] {
  const files = [
    ["CSV", "Tabella per la ricerca"],
    ["XLSX", "Foglio Excel con dizionario e fonti"],
    ["ZIP", "Dati, metodo e citazione"],
  ] as const;
  return files.slice(includeCsv ? 0 : 1).map(([format, label]) => {
    const downloadName = id + "." + format.toLowerCase();
    return { id: id + "-" + format.toLowerCase(), format, label, downloadName,
      url: "/ricerca/" + id + "/" + downloadName };
  });
}

export interface OpenDataThemeDataset {
  id: string;
  label: string;
  statusLabel: string;
  dataType: string;
  description: string;
  updateCadence: string;
  sourceLabel: string;
  sourceUrl?: string | null;
  detailKind?: OpenDataDetailKind;
  themeId: string;
  subtheme: string;
  familyId: string;
  familyLabel: string;
  sourceId: string;
  formats: readonly OpenDataDatasetFormat[];
  distributions?: readonly OpenDataDistribution[];
  geographicCoverage: string;
  temporalCoverage: {
    from: string | null;
    to: string | null;
    label: string;
  } | null;
  licence: string | null;
  methodNote?: string;
  layer: OpenDataDatasetLayer;
}

export interface OpenDataThemeCategory {
  id: string;
  label: string;
  shortLabel: string;
  status: OpenDataThemeStatus;
  statusLabel: string;
  description: string;
  civicQuestion: string;
  datasets: OpenDataThemeDataset[];
  dataTypes: string[];
  civicUses: string[];
}

export interface OpenDataSourceDefinition {
  id: string;
  label: string;
}

type OpenDataThemeDefinition = Omit<OpenDataThemeCategory, "datasets">;

export const DEFAULT_OPEN_DATA_THEME_ID = "climate-territory";

export const OPEN_DATA_SOURCE_REGISTRY: readonly OpenDataSourceDefinition[] = [
  { id: "open-meteo", label: "Open-Meteo" },
  { id: "assaeroporti", label: airTrafficMetadata.source },
  { id: "istat", label: "ISTAT" },
  { id: "ibmdr", label: "IBMDR" },
  { id: "comune-opendata", label: "Comune di Lamezia Terme · Open Data" },
  {
    id: "confiscated-assets-public-evidence",
    label: "ANBSC + fonti pubbliche documentate",
  },
  {
    id: "comune-pnrr-opencup",
    label: "Comune di Lamezia Terme · PNRR + OpenCUP",
  },
];

export const OPEN_DATA_DATASET_REGISTRY: readonly OpenDataThemeDataset[] = [
  {
    id: "ibmdr-donazione-midollo-2025",
    label: "Donazione di midollo osseo",
    statusLabel: "Contesto regionale · dati comunali mancanti",
    dataType: "Indicatori annuali aggregati",
    description: "Il reclutamento e le donazioni effettive nei registri regionali IBMDR, con confronto Calabria/Italia e il polo di Lamezia Terme.",
    updateCadence: "Verifica editoriale annuale; aggiornamento non automatico.",
    sourceLabel: "IBMDR · Annual Report 2025",
    sourceUrl: "https://ibmdr.galliera.it/dati-attivita",
    detailKind: "bone-marrow-donation",
    themeId: "population-society",
    subtheme: "Salute e partecipazione civica",
    familyId: "bone-marrow-donation",
    familyLabel: "Donazione di midollo osseo",
    sourceId: "ibmdr",
    formats: ["JSON"],
    distributions: [{
      id: "ibmdr-donazione-midollo-2025-json",
      label: "Scarica indicatori e metadati",
      format: "JSON",
      url: donationSnapshotUrl,
      downloadName: "donazione-midollo-2025.json",
    }],
    geographicCoverage: "Italia e registri regionali; Lamezia Terme: solo polo di reclutamento",
    temporalCoverage: { from: "2025-01-01", to: "2025-12-31", label: "2025" },
    licence: null,
    methodNote: "Soli valori aggregati attribuiti a IBMDR; licenza aperta non verificata. Dati comunali per residenza non disponibili.",
    layer: "canonical",
  },
  {
    id: "lamezia-tourist-stays-2025",
    label: "Arrivi e pernottamenti",
    statusLabel: "Disponibile",
    dataType: "Serie temporale mensile",
    description: "Quanti arrivi e quante notti sono stati registrati nelle strutture ricettive di Lamezia Terme nel 2025.",
    updateCadence: "Estratto dell’edizione annuale Istat del 15 luglio 2026; aggiornamento non automatico.",
    sourceLabel: "Istat · Movimento dei clienti negli esercizi ricettivi",
    sourceUrl: "https://esploradati.istat.it/databrowser/DWL/Servizi/DCSC_Occupancy_in_collective_accommodation.zip",
    detailKind: "tourist-stays-2025",
    themeId: "tourism-stays",
    subtheme: "Turismo",
    familyId: "tourist-stays",
    familyLabel: "Soggiorni turistici",
    sourceId: "istat",
    formats: ["CSV", "XLSX", "ZIP"],
    distributions: [{
      id: "lamezia-tourist-stays-2025-csv",
      label: "Scarica i 12 mesi",
      format: "CSV",
      url: touristStaysCsv,
      downloadName: "lamezia-arrivi-pernottamenti-2025.csv",
    }, ...researchDistributions("lamezia-tourist-stays-2025", false)],
    geographicCoverage: "Comune di Lamezia Terme (079160)",
    temporalCoverage: { from: "2025-01-01", to: "2025-12-31", label: "Gennaio–dicembre 2025" },
    licence: "CC BY 4.0",
    methodNote: "Il totale 2025 include gli alloggi privati in affitto gestiti senza attività d’impresa e non è direttamente confrontabile con gli anni precedenti.",
    layer: "canonical",
  },
  {
    id: "lamezia-climate-daily",
    label: "Anomalie climatiche · Lamezia Terme",
    statusLabel: "Disponibile",
    dataType: "Serie temporale giornaliera",
    description:
      "Temperatura media giornaliera rispetto alla normale 1991-2020, con serie JSON statica e ultimo giorno completo disponibile.",
    updateCadence:
      "Aggiornamento giornaliero pianificato al mattino quando la fonte espone il giorno precedente completo.",
    sourceLabel: "Open-Meteo: archivio ERA5 e dati recenti Forecast",
    detailKind: "climate-daily",
    themeId: "climate-territory",
    subtheme: "Clima",
    familyId: "climate-observations",
    familyLabel: "Osservazioni climatiche",
    sourceId: "open-meteo",
    formats: ["JSON"],
    geographicCoverage: "Lamezia Terme",
    temporalCoverage: {
      from: "1991-01-01",
      to: null,
      label: "1991–oggi",
    },
    licence: null,
    layer: "canonical",
  },
  {
    id: "lamezia-air-traffic-monthly",
    label: "Traffico aeroportuale mensile - Lamezia Terme",
    statusLabel: "Disponibile",
    dataType: "Serie temporale mensile",
    description:
      "Passeggeri, movimenti e cargo dello scalo SUF, estratti dai file mensili Assaeroporti e pubblicati come JSON statico.",
    updateCadence: airTrafficMetadata.update_policy,
    sourceLabel: airTrafficMetadata.source,
    detailKind: "air-traffic-monthly",
    themeId: "mobility-connections",
    subtheme: "Trasporto aereo",
    familyId: "air-traffic",
    familyLabel: "Traffico aeroportuale",
    sourceId: "assaeroporti",
    formats: ["JSON"],
    geographicCoverage: "Aeroporto di Lamezia Terme (SUF)",
    temporalCoverage: null,
    licence: null,
    layer: "canonical",
  },
  {
    id: "lamezia-demographic-trend",
    label: "Osservatorio demografico - Lamezia Terme",
    statusLabel: "Disponibile",
    dataType: "Serie annuali versionate e bilancio demografico",
    description:
      "Come cambia la popolazione di Lamezia Terme. Il file scaricabile contiene i totali annuali ISTAT. Nelle serie storiche, gli anni ricostruiti dal 2002 al 2018 restano distinti dai dati dal 2019 in poi.",
    updateCadence:
      "Aggiornamento automatico sulle fonti ISTAT; le release storiche vengono conservate invece di essere sovrascritte.",
    sourceLabel: "ISTAT - archivio demografico versionato",
    detailKind: "demographic-trend",
    themeId: "population-society",
    subtheme: "Popolazione residente",
    familyId: "resident-population",
    familyLabel: "Popolazione residente",
    sourceId: "istat",
    formats: ["JSON", "CSV", "XLSX", "ZIP", "API"],
    geographicCoverage: "Comune di Lamezia Terme",
    temporalCoverage: {
      from: "2002",
      to: null,
      label: "2002–oggi",
    },
    licence: null,
    layer: "canonical",
  },
  {
    id: "lamezia-household-composition-2023",
    label: "Famiglie per numero di componenti 2023 - Lamezia Terme",
    statusLabel: "Disponibile",
    dataType: "Benchmark strutturale censuario 2023",
    description:
      "Quante famiglie hanno uno, due, tre, quattro, cinque o almeno sei componenti. I dati delle sezioni ISTAT 2023 sono aggregati e verificati sul totale comunale.",
    updateCadence:
      "Rigenerazione verificata quando ISTAT pubblica una nuova edizione compatibile dei dati per sezione di censimento.",
    sourceLabel: "ISTAT - Censimento permanente 2023",
    detailKind: "household-composition-2023",
    themeId: "population-society",
    subtheme: "Famiglie",
    familyId: "households",
    familyLabel: "Famiglie e composizione",
    sourceId: "istat",
    formats: ["JSON", "CSV", "XLSX", "ZIP"],
    geographicCoverage: "Comune di Lamezia Terme",
    temporalCoverage: {
      from: "2023",
      to: "2023",
      label: "2023",
    },
    licence: "CC BY 4.0, salvo diversa indicazione di ISTAT",
    layer: "canonical",
  },
  {
    id: "lamezia-foreign-residents-age-sex",
    label: "Stranieri per sesso ed eta - Lamezia Terme",
    statusLabel: "Disponibile",
    dataType: "Distribuzione per classi d'eta",
    description:
      "Residenti stranieri nel 2025, suddivisi per sesso e classe di età. Il file JSON deriva dal CSV pubblicato dal Comune.",
    updateCadence:
      "Aggiornamento settimanale quando il portale OpenData comunale modifica la risorsa CSV.",
    sourceLabel: "Comune di Lamezia Terme - Portale OpenData",
    detailKind: "foreign-residents-age-sex",
    themeId: "population-society",
    subtheme: "Cittadinanza e struttura demografica",
    familyId: "foreign-residents",
    familyLabel: "Residenti stranieri",
    sourceId: "comune-opendata",
    formats: ["JSON"],
    geographicCoverage: "Comune di Lamezia Terme",
    temporalCoverage: {
      from: "2025",
      to: "2025",
      label: "2025",
    },
    licence: null,
    layer: "canonical",
  },
  {
    id: "lamezia-families-children",
    label: "Famiglie per numero di figli - Lamezia Terme",
    statusLabel: "Disponibile",
    dataType: "Approfondimento comunale per numero di figli",
    description:
      "Famiglie per numero di figli nel file del Comune. La fonte non indica l’anno e non identifica esplicitamente le famiglie senza figli.",
    updateCadence:
      "Aggiornamento settimanale quando il portale OpenData comunale modifica la risorsa CSV.",
    sourceLabel: "Comune di Lamezia Terme - Portale OpenData",
    detailKind: "families-children",
    themeId: "population-society",
    subtheme: "Famiglie",
    familyId: "households",
    familyLabel: "Famiglie e composizione",
    sourceId: "comune-opendata",
    formats: ["JSON"],
    geographicCoverage: "Comune di Lamezia Terme",
    temporalCoverage: null,
    licence: null,
    layer: "canonical",
  },
  {
    id: "istat-census-sections-lamezia-2023",
    label: "Sezioni di censimento ISTAT 2023 - Lamezia Terme",
    statusLabel: "Disponibile",
    dataType: "Layer territoriale censuario",
    description:
      "Le sezioni di censimento di Lamezia Terme, con i confini ISTAT del 2021 e gli indicatori disponibili per il 2021 e il 2023.",
    updateCadence:
      "Rigenerazione verificata quando ISTAT pubblica una nuova edizione compatibile dei dati per sezione di censimento.",
    sourceLabel: "ISTAT - dati per sezioni di censimento",
    sourceUrl: "https://www.istat.it/notizia/dati-per-sezioni-di-censimento/",
    themeId: "population-society",
    subtheme: "Geografia censuaria",
    familyId: "census-sections",
    familyLabel: "Sezioni di censimento",
    sourceId: "istat",
    formats: ["GeoJSON", "CSV", "XLSX", "ZIP"],
    distributions: [
      {
        id: "geojson",
        label: "GeoJSON delle sezioni",
        format: "GeoJSON",
        url: "/data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
        downloadName: "istat-sezioni-censimento-lamezia-2023.geojson",
        description:
          "Confini e indicatori delle sezioni di censimento, in un formato leggibile dai programmi cartografici.",
      },
      ...researchDistributions("istat-census-sections-lamezia-2023"),
    ],
    geographicCoverage: "Sezioni censuarie del Comune di Lamezia Terme",
    temporalCoverage: {
      from: "2021",
      to: "2023",
      label: "Indicatori 2021 e 2023 · confini 2021",
    },
    licence: "CC BY 4.0, salvo diversa indicazione di ISTAT",
    methodNote:
      "Gli indicatori disponibili cambiano tra le due rilevazioni. Una sezione può avere confini documentati e nessun dato per un anno. Un valore mancante resta vuoto e non equivale a zero.",
    layer: "canonical",
  },
  {
    id: "beni-confiscati-lamezia-documentati",
    label: "Beni confiscati documentati - Lamezia Terme",
    statusLabel: "Disponibile",
    dataType: "Registro documentale e layer territoriale",
    description:
      "Registro pilota dei beni confiscati con fonti, stato di riuso e qualità della localizzazione. Riguarda solo i beni che abbiamo potuto documentare.",
    updateCadence:
      "Aggiornamento quando nuove fonti pubbliche consentono di aggiungere, correggere o qualificare un bene documentato.",
    sourceLabel: "ANBSC + fonti comunali e istituzionali documentate",
    themeId: "assets-confiscated-property",
    subtheme: "Beni confiscati",
    familyId: "confiscated-assets",
    familyLabel: "Beni confiscati documentati",
    sourceId: "confiscated-assets-public-evidence",
    formats: ["JSON", "GeoJSON"],
    distributions: [
      {
        id: "json",
        label: "Registro JSON",
        format: "JSON",
        url: "/data/curated/territorio/beni_confiscati_lamezia_pilot.json",
        downloadName: "beni-confiscati-lamezia-documentati.json",
        description:
          "Registro curato con evidenze, cronologia e qualità della localizzazione.",
      },
      {
        id: "geojson",
        label: hasAssetPoints ? "Posizioni pubblicabili" : "GeoJSON senza posizioni",
        metadataOnly: !hasAssetPoints,
        format: "GeoJSON",
        url: "/data/processed/territorio/beni_confiscati_lamezia.geojson",
        downloadName: "beni-confiscati-lamezia-documentati.geojson",
        description: hasAssetPoints
          ? "Posizioni dei beni per cui è disponibile una localizzazione pubblicabile."
          : "Questo file contiene soltanto i metadati e i criteri di esclusione. Mancano coordinate verificate dei singoli beni. Il centro del Comune non ne indica la posizione.",
      },
    ],
    geographicCoverage: "Comune di Lamezia Terme · perimetro pilota documentato",
    temporalCoverage: null,
    licence: null,
    methodNote:
      "Il registro è deliberatamente incompleto: documenta soltanto beni supportati dalle fonti raccolte. Le posizioni vengono pubblicate solo dopo la verifica delle informazioni geografiche.",
    layer: "canonical",
  },
  {
    id: "lamezia-pnrr-projects",
    label: "Progetti PNRR - Lamezia Terme",
    statusLabel: "Disponibile",
    dataType: "Registro progetti per CUP",
    description:
      "Progetti PNRR pubblicati dal Comune. Per ogni codice unico di progetto (CUP) puoi verificare gli importi indicati, i dati di OpenCUP e gli atti dell’Albo che riportano lo stesso codice.",
    updateCadence:
      "Controllo automatico previsto ogni sei ore. La data della copia è riportata nella scheda.",
    sourceLabel: "Comune di Lamezia Terme - PNRR + OpenCUP",
    sourceUrl:
      "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr",
    themeId: "investments-pnrr",
    subtheme: "PNRR",
    familyId: "pnrr-projects",
    familyLabel: "Progetti PNRR",
    sourceId: "comune-pnrr-opencup",
    formats: ["JSON"],
    distributions: [
      {
        id: "json",
        label: "Dataset progetti JSON",
        format: "JSON",
        url: "/data/curated/pnrr/lamezia-pnrr-projects.json",
        downloadName: "lamezia-pnrr-projects.json",
        description:
          "Un record per progetto/CUP, con campi comunali, arricchimento OpenCUP ed evidenze collegate mantenuti distinti.",
      },
    ],
    geographicCoverage:
      "Progetti esposti dalla sezione PNRR del Comune di Lamezia Terme",
    temporalCoverage: {
      from: "2021",
      to: null,
      label: "PNRR 2021–2026 · perimetro comunale pubblicato",
    },
    licence: null,
    methodNote:
      "Il perimetro deriva dalla sezione PNRR comunale e non implica completezza rispetto all'intero universo nazionale. I dati OpenCUP restano separati dai campi comunali e una relazione con l'Albo è pubblicata solo quando condivide un CUP normalizzato.",
    layer: "canonical",
  },
];

const OPEN_DATA_THEME_DEFINITIONS: readonly OpenDataThemeDefinition[] = [
  {
    id: "climate-territory",
    label: "Clima e territorio",
    shortLabel: "Clima",
    status: "published",
    statusLabel: "Dataset pubblicato",
    description:
      "Serie ambientali e territoriali utili a leggere tendenze locali, limiti del dato e aggiornamenti documentati.",
    civicQuestion:
      "Come cambiano nel tempo le condizioni climatiche e territoriali osservabili con dati aperti riusabili?",
    dataTypes: [
      "serie temporali giornaliere",
      "indicatori civici",
      "dataset territoriali",
    ],
    civicUses: [
      "lettura di tendenze locali",
      "confronto tra anni",
      "supporto a note civiche e richieste di accesso",
    ],
  },
  {
    id: "mobility-connections",
    label: "Mobilita e collegamenti",
    shortLabel: "Mobilita",
    status: "published",
    statusLabel: "Dataset pubblicato",
    description:
      "Serie su accessibilita, infrastrutture e collegamenti che incidono sulla vita quotidiana e sull'economia locale.",
    civicQuestion:
      "Come cambiano nel tempo i flussi di mobilita che collegano Lamezia Terme al resto del territorio?",
    dataTypes: [
      "serie temporali mensili",
      "indicatori di mobilita",
      "dataset infrastrutturali",
    ],
    civicUses: [
      "lettura dei flussi dello scalo aeroportuale",
      "confronto tra anni e stagioni",
      "supporto a note civiche su collegamenti e accessibilita",
    ],
  },
  {
    id: "tourism-stays",
    label: "Turismo",
    shortLabel: "Turismo",
    status: "published",
    statusLabel: "Dataset pubblicato",
    description: "Arrivi e notti trascorse nelle strutture ricettive di Lamezia Terme.",
    civicQuestion: "Quanti soggiorni vengono registrati in città e in quali mesi?",
    dataTypes: ["serie temporali mensili"],
    civicUses: ["Lettura della stagionalità dei pernottamenti"],
  },
  {
    id: "population-society",
    label: "Popolazione e societa",
    shortLabel: "Popolazione",
    status: "published",
    statusLabel: "Dataset pubblicato",
    description:
      "Serie demografiche comunali aggregate per leggere popolazione, famiglie e struttura sociale senza esporre elenchi individuali.",
    civicQuestion:
      "Come leggere popolazione, famiglie e struttura sociale attraverso dataset comunali aggregati?",
    dataTypes: [
      "serie temporali annuali",
      "distribuzioni per eta e sesso",
      "distribuzioni familiari aggregate",
      "geografia censuaria",
      "indicatori demografici",
      "dataset comunali aggregati",
    ],
    civicUses: [
      "lettura delle tendenze demografiche",
      "confronto con servizi e quartieri",
      "supporto a note civiche su popolazione e bisogni locali",
    ],
  },
  {
    id: "contracts-spending",
    label: "Contratti e spesa pubblica",
    shortLabel: "Contratti",
    status: "ready",
    statusLabel: "Categoria pronta",
    description:
      "Dataset su affidamenti, spesa, CIG, CUP e collegamenti alle fonti ufficiali quando disponibili.",
    civicQuestion:
      "Quali risorse pubbliche vengono impegnate, con quali atti e con quale tracciabilita delle fonti?",
    dataTypes: ["registri tabellari", "indicatori aggregati", "timeline"],
    civicUses: [
      "monitoraggio di affidamenti e importi",
      "confronto tra procedure",
      "preparazione di dossier civici",
    ],
  },
  {
    id: "investments-pnrr",
    label: "Investimenti e PNRR",
    shortLabel: "PNRR",
    status: "published",
    statusLabel: "Dataset pubblicato",
    description:
      "Dataset sui progetti di investimento, sui CUP e sulle fonti che permettono di seguirne identità, importi, stato informativo ed evidenze collegate.",
    civicQuestion:
      "Quali investimenti PNRR sono documentati per Lamezia Terme e quali fonti consentono di seguirli senza duplicare lo stesso CUP?",
    dataTypes: ["registri per CUP", "fonti progetto", "evidenze amministrative"],
    civicUses: [
      "ricostruzione del portafoglio PNRR",
      "controllo dei duplicati per CUP",
      "collegamento tra progetto, OpenCUP e atti pubblici",
    ],
  },
  {
    id: "administration-acts",
    label: "Amministrazione e atti",
    shortLabel: "Atti",
    status: "ready",
    statusLabel: "Categoria pronta",
    description:
      "Dati su atti, organi, sedute e documenti pubblici, con metadati per provenienza e aggiornamento.",
    civicQuestion:
      "Quali decisioni sono documentate e come si collegano a temi, organi e fonti ufficiali?",
    dataTypes: ["registri tabellari", "cronologie", "metadati documentali"],
    civicUses: [
      "ricostruzione di decisioni pubbliche",
      "verifica di completezza documentale",
      "orientamento alla consultazione degli atti",
    ],
  },
  {
    id: "assets-confiscated-property",
    label: "Patrimonio e beni confiscati",
    shortLabel: "Patrimonio",
    status: "published",
    statusLabel: "Dataset pubblicato",
    description:
      "Dataset su beni, patrimonio pubblico e riuso sociale, da leggere insieme ai limiti delle fonti disponibili.",
    civicQuestion:
      "Quali beni pubblici o confiscati sono descritti, localizzati o riutilizzabili secondo fonti documentate?",
    dataTypes: ["dataset tabellari", "layer territoriali", "schede fonte"],
    civicUses: [
      "mappatura civica",
      "monitoraggio del riuso",
      "segnalazione di lacune informative",
    ],
  },
  {
    id: "participation-access",
    label: "Partecipazione e accesso civico",
    shortLabel: "Accesso",
    status: "ready",
    statusLabel: "Categoria pronta",
    description:
      "Dati e modelli per domande civiche, richieste FOIA, percorsi di partecipazione e riuso del catalogo.",
    civicQuestion:
      "Quali dati aiutano cittadini, redazioni civiche e associazioni a chiedere, verificare e riusare informazioni pubbliche?",
    dataTypes: ["indicatori civici", "template", "cataloghi di fonti"],
    civicUses: [
      "preparazione di richieste mirate",
      "alfabetizzazione al dato pubblico",
      "riuso in iniziative civiche",
    ],
  },
];

export const OPEN_DATA_THEME_LIBRARY: OpenDataThemeCategory[] =
  OPEN_DATA_THEME_DEFINITIONS.map((theme) => ({
    ...theme,
    dataTypes: [...theme.dataTypes],
    civicUses: [...theme.civicUses],
    datasets: OPEN_DATA_DATASET_REGISTRY.filter(
      (dataset) => dataset.themeId === theme.id,
    ).map((dataset) => ({
      ...dataset,
      formats: [...dataset.formats],
      distributions: dataset.distributions
        ? dataset.distributions.map((distribution) => ({ ...distribution }))
        : undefined,
    })),
  }));

export const OPEN_DATA_THEME_LIBRARY_SUMMARY = {
  total: OPEN_DATA_THEME_LIBRARY.length,
  published: OPEN_DATA_THEME_LIBRARY.filter(
    (theme) => theme.status === "published",
  ).length,
  ready: OPEN_DATA_THEME_LIBRARY.filter((theme) => theme.status === "ready")
    .length,
};

const COMPLETENESS_FIELDS = [
  "themeId",
  "subtheme",
  "familyId",
  "familyLabel",
  "sourceId",
  "formats",
  "geographicCoverage",
  "temporalCoverage",
  "licence",
] as const;

export interface OpenDataCatalogDistributionItem {
  id: string;
  label: string;
  count: number;
}

export interface OpenDataCatalogStatistics {
  totalDatasets: number;
  totalFamilies: number;
  publishedThemes: number;
  totalSources: number;
  totalFormats: number;
  automatedDatasets: number;
  documentedStatusDatasets: number;
  recentWindowDays: number;
  recentlyUpdated: Array<{
    id: string;
    label: string;
    updatedAt: string;
  }>;
  metadataCompletenessPct: number;
  missingMetadataFields: number;
  temporalCoverage: {
    from: string | null;
    to: string | null;
    label: string;
  };
  byTheme: OpenDataCatalogDistributionItem[];
  bySource: OpenDataCatalogDistributionItem[];
  byFormat: OpenDataCatalogDistributionItem[];
}

export function getOpenDataDatasetFormats(
  dataset: OpenDataThemeDataset,
): readonly OpenDataDatasetFormat[] {
  if (!dataset.distributions?.length) return dataset.formats;
  return Array.from(
    new Set(dataset.distributions.filter((file) => !file.metadataOnly).map((file) => file.format)),
  );
}

export function buildOpenDataCatalogStatistics(
  referenceDate = new Date(),
  recentWindowDays = 14,
): OpenDataCatalogStatistics {
  const datasets = [...OPEN_DATA_DATASET_REGISTRY];
  const families = new Set(datasets.map((dataset) => dataset.familyId));
  const sourceIds = new Set(datasets.map((dataset) => dataset.sourceId));
  const formats = new Set<OpenDataDatasetFormat>(
    datasets.flatMap((dataset) => [...getOpenDataDatasetFormats(dataset)]),
  );
  const publishedThemeIds = new Set(datasets.map((dataset) => dataset.themeId));
  const operationalStatus = datasets
    .map((dataset) => LAMEZIA_OPEN_DATA_SERIES_BY_ID.get(dataset.id))
    .filter(isDefined);

  const referenceTimestamp = referenceDate.getTime();
  const recentThreshold =
    referenceTimestamp - recentWindowDays * 24 * 60 * 60 * 1000;
  const recentlyUpdated = operationalStatus
    .flatMap((status) => {
      const updatedAt = status.materialised_at;
      if (!updatedAt) return [];
      const timestamp = new Date(updatedAt).getTime();
      if (
        !Number.isFinite(timestamp) ||
        !Number.isFinite(referenceTimestamp) ||
        timestamp < recentThreshold ||
        timestamp > referenceTimestamp
      ) return [];
      return [{ id: status.id, label: status.label, updatedAt }];
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const completeness = getMetadataCompleteness(datasets);
  const temporalCoverage = getTemporalCoverage(datasets, operationalStatus);

  return {
    totalDatasets: datasets.length,
    totalFamilies: families.size,
    publishedThemes: publishedThemeIds.size,
    totalSources: sourceIds.size,
    totalFormats: formats.size,
    automatedDatasets: operationalStatus.filter(
      (status) => status.automation_status === "active",
    ).length,
    documentedStatusDatasets: operationalStatus.length,
    recentWindowDays,
    recentlyUpdated,
    metadataCompletenessPct: completeness.percentage,
    missingMetadataFields: completeness.missing,
    temporalCoverage,
    byTheme: OPEN_DATA_THEME_LIBRARY.filter((theme) => theme.datasets.length > 0)
      .map((theme) => ({
        id: theme.id,
        label: theme.shortLabel,
        count: theme.datasets.length,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    bySource: OPEN_DATA_SOURCE_REGISTRY.filter((source) =>
      sourceIds.has(source.id),
    )
      .map((source) => ({
        id: source.id,
        label: source.label,
        count: datasets.filter((dataset) => dataset.sourceId === source.id).length,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    byFormat: Array.from(formats)
      .map((format) => ({
        id: format.toLowerCase(),
        label: format,
        count: datasets.filter((dataset) =>
          getOpenDataDatasetFormats(dataset).includes(format),
        ).length,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
  };
}

function getMetadataCompleteness(
  datasets: readonly OpenDataThemeDataset[],
): { percentage: number; missing: number } {
  const checks = datasets.flatMap((dataset) =>
    COMPLETENESS_FIELDS.map((field) => hasMetadataValue(dataset[field])),
  );
  const complete = checks.filter(Boolean).length;
  const missing = checks.length - complete;
  return {
    percentage:
      checks.length === 0 ? 100 : Math.round((complete / checks.length) * 100),
    missing,
  };
}

function hasMetadataValue(value: unknown) {
  if (Array.isArray(value)) return value.length > 0;
  if (value && typeof value === "object") {
    const temporal = value as OpenDataThemeDataset["temporalCoverage"];
    return Boolean(temporal?.label && (temporal.from || temporal.to));
  }
  return typeof value === "string" ? value.trim().length > 0 : value != null;
}

function getTemporalCoverage(
  datasets: readonly OpenDataThemeDataset[],
  statuses: readonly LameziaOpenDataSeriesStatusItem[],
) {
  const starts = datasets
    .map((dataset) => extractYear(dataset.temporalCoverage?.from ?? null))
    .filter(isDefined);
  const statusById = new Map(statuses.map((status) => [status.id, status]));
  const ends = datasets
    .map((dataset) => {
      const status = statusById.get(dataset.id);
      return (
        extractYear(status?.latest_observation ?? null) ??
        extractYear(dataset.temporalCoverage?.to ?? null)
      );
    })
    .filter(isDefined);
  const from = starts.length > 0 ? String(Math.min(...starts)) : null;
  const to = ends.length > 0 ? String(Math.max(...ends)) : null;

  return {
    from,
    to,
    label: from && to ? `${from}–${to}` : from ?? to ?? "Da completare",
  };
}

function extractYear(value: string | null) {
  if (!value) return null;
  const year = Number(value.slice(0, 4));
  return Number.isInteger(year) && year >= 1000 && year <= 9999 ? year : null;
}

function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}
