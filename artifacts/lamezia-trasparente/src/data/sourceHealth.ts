import donor from "./donazioneMidollo2025.json";
import fuelDaily from "./carburanti/oggi.json";
import touristStays from "./lameziaTouristStays2025.json";
import { ALBO_OPERATIONAL_STATUS } from "./alboStatus";
import atlanteMetadata from "../../../../data/processed/territorio/istat_sezioni_censimento_lamezia.metadata.json";
import confiscatedAssets from "../../../../data/curated/territorio/beni_confiscati_lamezia_pilot.json";
import airTrafficMetadata from "./generated/lameziaAirTrafficMonthly.metadata.json";
import climateMetadata from "./generated/lameziaClimateDaily.metadata.json";
import demographicTrend from "./generated/lameziaDemographicTrend.json";
import d7bEvidence from "./generated/lameziaD7bSnapshot.json";
import strEvidence from "./generated/lameziaIstatStr2026.json";
import rcsEvidence from "./generated/lameziaIstatRcs2026.json";
import rcsCitizenship from "./generated/lameziaIstatRcsCitizenship2026.json";
import idiseEvidence from "./generated/lameziaIstatIdise2023.json";
import { ispraWasteSnapshot, ispraWasteTerritorialComparison, ispraWasteComparisonAvailable } from "./ispraWasteSnapshot";
import idiseContext from "./generated/lameziaIstatIdiseContext2023.json";
import { d7bSnapshotLatestLabel, d7bSnapshotEdition } from "./monthlyD7bSnapshot";
import familiesChildren from "./generated/lameziaFamiliesChildren.json";
import foreignResidents from "./generated/lameziaForeignResidentsAgeSex.json";
import canonicalSnapshot from "../../../../data/public/canonical/civic-snapshot.json";
import type { LameziaPnrrStaticDataset } from "./lameziaPnrr";
import { pnrrVerificationFor } from "./lameziaPnrrVerification";
import householdComposition from "../../../api-server/src/data/lameziaHouseholdComposition2023.json";
import { OPEN_DATA_THEME_LIBRARY } from "./opendataThemeCategories";
import { LAMEZIA_OPEN_DATA_SERIES_BY_ID } from "./lameziaOpenDataSeriesStatus";

const pnrrProjects = canonicalSnapshot.pnrr as LameziaPnrrStaticDataset;
const pnrrReceipt = pnrrVerificationFor(pnrrProjects);

export type SourceHealthStatus =
  | "ok"
  | "warning"
  | "stale"
  | "error"
  | "missing"
  | "archived";
export type SourceHealthType = "acquisition" | "dataset" | "catalogue";
export type SourceHealthPriority = "alta" | "media" | "bassa";

export type SourceHealthHistoryEvent = {
  at: string;
  kind: "check" | "source-update" | "baseline";
  label: string;
};

export type SourceHealthItem = {
  id: string;
  name: string;
  sourceType: SourceHealthType;
  priority: SourceHealthPriority;
  status: SourceHealthStatus;
  statusReason: string;
  lastCheckedAt: string | null;
  checkKind?: "materialization";
  summaryNote?: string;
  lastUpdatedAt: string | null;
  traceabilityScore: number;
  freshnessScore: number | null;
  metricLabel: string;
  evidenceLabel: string;
  expectedRefresh: string;
  route: `/${string}`;
  sourceUrl: string;
  cautionNote: string;
  openDataDatasetId?: string;
  history: SourceHealthHistoryEvent[];
};

export type OpenDataHealthCoverage = {
  published: number;
  monitored: number;
  percentage: number;
  missingDatasetIds: string[];
};

export type SourceHealthPayload = {
  generatedAt: string | null;
  traceabilityScore: number;
  freshnessScore: number;
  sources: SourceHealthItem[];
  openDataCoverage: OpenDataHealthCoverage;
  methodologyNote: string;
};

export const SOURCE_STATUS_LABELS: Record<SourceHealthStatus, string> = {
  ok: "Aggiornata",
  warning: "Da ricontrollare",
  stale: "In ritardo",
  error: "Controllo tecnico non riuscito",
  missing: "Evidenza non disponibile",
  archived: "Archivio storico",
};

export function sourceNeedsReview(status: SourceHealthStatus): boolean {
  return status !== "ok" && status !== "archived";
}

export const SOURCE_TYPE_LABELS: Record<SourceHealthType, string> = {
  acquisition: "Acquisizione ufficiale",
  dataset: "Dataset versionato",
  catalogue: "Catalogo documentato",
};

export const SOURCE_PRIORITY_LABELS: Record<SourceHealthPriority, string> = {
  alta: "Alta",
  media: "Media",
  bassa: "Bassa",
};

const MS_PER_DAY = 86_400_000;

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function evidenceCompleteness(values: unknown[]) {
  if (values.length === 0) return 0;
  const available = values.filter((value) => {
    if (value === null || value === undefined || value === "") return false;
    if (Array.isArray(value)) return value.length > 0;
    return true;
  }).length;

  return clampScore((available / values.length) * 100);
}

function freshnessScore(value: string | null, expectedDays: number) {
  if (!value) return 0;
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return 0;

  const ageDays = Math.max(0, (Date.now() - timestamp) / MS_PER_DAY);
  return clampScore(100 - (ageDays / Math.max(expectedDays * 3, 1)) * 100);
}

export function assessSourceHealth({
  value,
  expectedDays,
  traceability,
  hasWarnings = false,
  sourceCheckFailed = false,
  sourceIntegrityOnly = false,
}: {
  value: string | null;
  expectedDays: number;
  traceability: number;
  hasWarnings?: boolean;
  sourceCheckFailed?: boolean;
  sourceIntegrityOnly?: boolean;
}): { status: SourceHealthStatus; reason: string } {
  if (sourceCheckFailed) {
    return {
      status: "error",
      reason: "Controllo della fonte non riuscito; ultimo dato verificato conservato. Il manifest non indica l’orario dell’ultimo tentativo.",
    };
  }
  if (!value || !Number.isFinite(new Date(value).getTime())) {
    return {
      status: "missing",
      reason:
        "Timestamp del controllo assente o non leggibile nell'evidenza versionata.",
    };
  }

  const freshness = freshnessScore(value, expectedDays);
  if (freshness < 25) {
    return {
      status: "stale",
      reason:
        "L'ultima evidenza disponibile supera la soglia tecnica prevista dalla cadenza dichiarata.",
    };
  }
  if (sourceIntegrityOnly) {
    return {
      status: "warning",
      reason: "È attestata l’integrità della copia conservata, non il confronto con l’ultima edizione della fonte. Non si può confermare che sia la più recente.",
    };
  }
  if (hasWarnings) {
    return {
      status: "warning",
      reason:
        "Il manifest versionato riporta almeno un avviso che richiede un controllo manuale.",
    };
  }
  if (traceability < 85) {
    return {
      status: "warning",
      reason: `I metadati minimi di tracciabilità risultano presenti al ${traceability}%.`,
    };
  }
  if (freshness < 60) {
    return {
      status: "warning",
      reason:
        "L'evidenza si avvicina alla soglia tecnica prevista dalla cadenza dichiarata.",
    };
  }
  return {
    status: "ok",
    reason:
      "Timestamp leggibile, cadenza tecnica rispettata e tracciabilità minima almeno all'85%.",
  };
}

function evidenceHistory({
  checkedAt,
  updatedAt,
  baselineAt,
}: {
  checkedAt: string | null;
  updatedAt: string | null;
  baselineAt?: string | null;
}): SourceHealthHistoryEvent[] {
  const events: SourceHealthHistoryEvent[] = [];
  if (checkedAt) {
    events.push({
      at: checkedAt,
      kind: "check",
      label: "Evidenza tecnica integrata nel repository",
    });
  }
  if (updatedAt && updatedAt !== checkedAt) {
    events.push({
      at: updatedAt,
      kind: "source-update",
      label: "Aggiornamento dichiarato nei metadati della fonte",
    });
  }
  if (baselineAt && baselineAt !== checkedAt && baselineAt !== updatedAt) {
    events.push({
      at: baselineAt,
      kind: "baseline",
      label: "Baseline pubblica precedente disponibile per il confronto",
    });
  }

  return events.sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime(),
  );
}

function average(
  items: SourceHealthItem[],
  key: "traceabilityScore" | "freshnessScore",
) {
  const values = items
    .map((item) => item[key])
    .filter((value): value is number => value !== null);
  if (values.length === 0) return 0;
  return clampScore(
    values.reduce((total, value) => total + value, 0) / values.length,
  );
}

function latestTimestamp(values: Array<string | null>) {
  const validValues = values
    .filter((value): value is string => Boolean(value))
    .filter((value) => Number.isFinite(new Date(value).getTime()))
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  return validValues[0] ?? null;
}

const alboLastChecked =
  ALBO_OPERATIONAL_STATUS.last_run_at ?? ALBO_OPERATIONAL_STATUS.last_update;
const alboTraceability = evidenceCompleteness([
  alboLastChecked,
  ALBO_OPERATIONAL_STATUS.source_url,
  ALBO_OPERATIONAL_STATUS.method,
  ALBO_OPERATIONAL_STATUS.counts,
  ALBO_OPERATIONAL_STATUS.schedule,
  ALBO_OPERATIONAL_STATUS.verification_status,
]);
const atlanteTraceability = evidenceCompleteness([
  atlanteMetadata.processingDate,
  atlanteMetadata.sourcePages.variables,
  atlanteMetadata.counts.outputFeatures,
  atlanteMetadata.counts.matchedVariables,
  atlanteMetadata.verificationStatus,
  atlanteMetadata.knownLimits,
]);

function buildOpenDataHealthItem({
  id,
  datasetId,
  name,
  checkedAt,
  updatedAt,
  sourceUrl,
  expectedRefresh,
  expectedDays,
  priority = "media",
  metricLabel,
  cautionNote,
  evidenceValues,
  checkKind,
  summaryNote,
  coverageWarning,
  evidenceLabel =
    "Snapshot JSON generato dalla pipeline locale con metadati di fonte separati e versionati.",
}: {
  id: string;
  datasetId: string;
  name: string;
  checkedAt: string;
  updatedAt: string | null;
  sourceUrl: string;
  expectedRefresh: string;
  expectedDays: number;
  priority?: SourceHealthPriority;
  metricLabel: string;
  cautionNote: string;
  evidenceValues: unknown[];
  checkKind?: SourceHealthItem["checkKind"];
  summaryNote?: string;
  coverageWarning?: string;
  evidenceLabel?: string;
}): SourceHealthItem {
  const traceability = evidenceCompleteness(evidenceValues);
  const sourceCheck = LAMEZIA_OPEN_DATA_SERIES_BY_ID.get(datasetId)?.source_check_status;
  const integrityOnly = sourceCheck === "integrity_only";
  const evidenceKind = integrityOnly ? "materialization" : checkKind;
  const integrityNote = integrityOnly
    ? "Verifica d’integrità della copia; controllo diretto della fonte non attestato."
    : undefined;
  const assessment = assessSourceHealth({
    value: checkedAt,
    expectedDays,
    traceability,
    hasWarnings: Boolean(coverageWarning),
    sourceCheckFailed: sourceCheck === "failed",
    sourceIntegrityOnly: integrityOnly,
  });

  const reason =
    assessment.status === "warning" && coverageWarning
      ? integrityOnly
        ? `${assessment.reason} ${coverageWarning}`
        : coverageWarning
      : assessment.reason;
  return {
    id,
    openDataDatasetId: datasetId,
    name,
    sourceType: "dataset",
    priority,
    status: assessment.status,
    statusReason:
      reason +
      (evidenceKind === "materialization" && sourceCheck !== "failed"
        ? " La data indica l’ultima evidenza salvata, non l’orario dell’ultimo tentativo."
        : ""),
    lastCheckedAt: checkedAt,
    checkKind: evidenceKind,
    summaryNote: [summaryNote, integrityNote].filter(Boolean).join(" ") || undefined,
    lastUpdatedAt: updatedAt,
    traceabilityScore: traceability,
    freshnessScore: freshnessScore(checkedAt, expectedDays),
    metricLabel,
    evidenceLabel,
    expectedRefresh,
    route: `/opendata?dataset=${datasetId}`,
    sourceUrl,
    cautionNote,
    history: evidenceHistory({ checkedAt, updatedAt }),
  };
}

const latestReuseSourceConsultation = latestTimestamp(
  confiscatedAssets.records.flatMap(record => record.sources.map(source =>
    "consulted_at" in source && typeof source.consulted_at === "string"
      ? source.consulted_at
      : null,
  )),
);
const reuseConsultationSummary = latestReuseSourceConsultation &&
  latestReuseSourceConsultation > confiscatedAssets.last_verified_at
  ? `Ultima fonte puntuale consultata il ${new Intl.DateTimeFormat("it-IT", {
      day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
    }).format(new Date(latestReuseSourceConsultation))}; la verifica complessiva resta precedente.`
  : undefined;

const openDataItems: SourceHealthItem[] = [
  buildOpenDataHealthItem({
    id: "opendata-ibmdr-2025",
    datasetId: "ibmdr-donazione-midollo-2025",
    name: "Open Data IBMDR — donazione di midollo osseo 2025",
    checkedAt: donor.verified_on,
    updatedAt: null,
    sourceUrl: donor.source.url,
    expectedRefresh: donor.update_policy,
    expectedDays: 365,
    metricLabel: `${donor.regions.length} aree statistiche; due indici`,
    evidenceLabel: "Valori aggregati trascritti dal rapporto IBMDR 2025, pp. 3 e 8.",
    cautionNote: "Il numero di iscritti residenti a Lamezia non è pubblicato nelle fonti consultate; i valori regionali non sono comunali.",
    evidenceValues: [donor.source.url, donor.verified_on, donor.year, donor.source.pages, donor.units, donor.regions],
  }),
  buildOpenDataHealthItem({
    id: "opendata-turismo-istat-2025",
    datasetId: "lamezia-tourist-stays-2025",
    name: "Open Data Istat — arrivi e pernottamenti 2025",
    checkedAt: touristStays.source.verifiedAt,
    updatedAt: touristStays.source.workbookDate,
    sourceUrl: touristStays.source.url,
    expectedRefresh: "Controllo manuale alla successiva edizione annuale Istat.",
    expectedDays: 365,
    metricLabel: `${touristStays.months.length} mesi riconciliati con i totali annuali`,
    evidenceLabel: "Estratto comunale dal file Istat con impronte dell’originale e riconciliazione dei totali.",
    cautionNote: "Da gennaio a dicembre 2025. I totali non sono direttamente confrontabili con gli anni precedenti per la diversa copertura degli alloggi privati in affitto.",
    evidenceValues: [
      touristStays.source.url,
      touristStays.source.verifiedAt,
      touristStays.source.workbookDate,
      touristStays.source.zipSha256,
      touristStays.source.workbookSha256,
      touristStays.source.methodologyFlag,
    ],
  }),
  buildOpenDataHealthItem({
    id: "opendata-clima-giornaliero",
    datasetId: climateMetadata.dataset_id,
    name: "Open Data — anomalie climatiche giornaliere",
    checkedAt: climateMetadata.generated_at,
    checkKind: "materialization",
    updatedAt: climateMetadata.generated_at,
    sourceUrl: climateMetadata.source_url,
    expectedRefresh: climateMetadata.update_policy,
    expectedDays: 2,
    priority: "alta",
    metricLabel: `${climateMetadata.record_count.toLocaleString("it-IT")} giorni; fino al ${climateMetadata.latest_data_point}`,
    cautionNote:
      "La serie usa la reanalisi ERA5. Per i giorni più recenti può usare dati Open-Meteo Forecast, in attesa del confronto con ERA5. Questi dati non sostituiscono misurazioni certificate di stazione né allerte meteo ufficiali.",
    evidenceValues: [
      climateMetadata.source_url,
      climateMetadata.generated_at,
      climateMetadata.latest_data_point,
      climateMetadata.record_count,
      climateMetadata.update_policy,
      climateMetadata.caveat,
    ],
  }),
  buildOpenDataHealthItem({
    id: "opendata-traffico-aeroportuale",
    datasetId: airTrafficMetadata.dataset_id,
    name: "Open Data — traffico aeroportuale mensile",
    checkedAt: airTrafficMetadata.generated_at,
    checkKind: "materialization",
    updatedAt: airTrafficMetadata.generated_at,
    sourceUrl: airTrafficMetadata.source_url,
    expectedRefresh: airTrafficMetadata.update_policy,
    expectedDays: 45,
    metricLabel: `${airTrafficMetadata.record_count} mensilità; fino a ${airTrafficMetadata.latest_data_point}`,
    cautionNote: airTrafficMetadata.caveat,
    evidenceValues: [
      airTrafficMetadata.source_url,
      airTrafficMetadata.generated_at,
      airTrafficMetadata.latest_data_point,
      airTrafficMetadata.record_count,
      airTrafficMetadata.update_policy,
      airTrafficMetadata.caveat,
    ],
  }),
  buildOpenDataHealthItem({
    id: "opendata-trend-demografico",
    datasetId: "lamezia-demographic-trend",
    name: "Open Data comunale — trend demografico",
    checkedAt: demographicTrend.metadata.generated_at,
    checkKind: "materialization",
    updatedAt: demographicTrend.metadata.resource_last_modified,
    sourceUrl: demographicTrend.metadata.source_url,
    expectedRefresh: demographicTrend.metadata.update_policy,
    expectedDays: 14,
    metricLabel: `${demographicTrend.metadata.rows} annualità, fino al ${demographicTrend.metadata.latest_year}`,
    cautionNote:
      "Serie aggregata del portale comunale: non sostituisce una ricostruzione statistica indipendente o la verifica sulla risorsa CSV originale.",
    evidenceValues: [
      demographicTrend.metadata.source_url,
      demographicTrend.metadata.generated_at,
      demographicTrend.metadata.resource_last_modified,
      demographicTrend.metadata.rows,
      demographicTrend.metadata.update_policy,
      demographicTrend.metadata.caveat,
    ],
  }),
  buildOpenDataHealthItem({
    id: "opendata-famiglie-componenti-2023",
    datasetId: "lamezia-household-composition-2023",
    name: "Open Data ISTAT — famiglie per numero di componenti 2023",
    checkedAt: householdComposition.verification.verifiedAt,
    updatedAt: householdComposition.source.sourceUpdateDate,
    sourceUrl: householdComposition.source.pageUrl,
    expectedRefresh:
      "Rigenerazione verificata quando ISTAT pubblica una nuova edizione compatibile dei dati per sezione.",
    expectedDays: 550,
    priority: "alta",
    metricLabel: `${householdComposition.totalHouseholds.toLocaleString("it-IT")} famiglie; ${householdComposition.quality.includedRows} sezioni reali; residuo ${householdComposition.quality.reconciliationDifference}`,
    cautionNote:
      "Fotografia censuaria riferita al 2023, non serie storica. La dimensione della famiglia anagrafica non descrive relazioni di coppia, parentela o presenza di figli.",
    evidenceValues: [
      householdComposition.source.pageUrl,
      householdComposition.source.sourceUpdateDate,
      householdComposition.verification.verifiedAt,
      householdComposition.source.archiveSha256,
      householdComposition.source.workbookSha256,
      householdComposition.totalHouseholds,
      householdComposition.quality.includedRows,
      householdComposition.quality.exactReconciliation,
    ],
  }),
  buildOpenDataHealthItem({
    id: "opendata-famiglie-figli",
    datasetId: "lamezia-families-children",
    name: "Open Data comunale — famiglie per numero di figli",
    checkedAt: familiesChildren.metadata.generated_at,
    checkKind: "materialization",
    updatedAt: familiesChildren.metadata.resource_last_modified,
    sourceUrl: familiesChildren.metadata.source_url,
    expectedRefresh: familiesChildren.metadata.update_policy,
    expectedDays: 14,
    metricLabel: `${familiesChildren.metadata.rows} classi; ${familiesChildren.metadata.total_families_with_children.toLocaleString("it-IT")} famiglie nella risorsa`,
    cautionNote:
      "La risorsa non espone l'anno di riferimento e non include esplicitamente le famiglie senza figli; la scheda rappresenta lo snapshot acquisito.",
    evidenceValues: [
      familiesChildren.metadata.source_url,
      familiesChildren.metadata.generated_at,
      familiesChildren.metadata.resource_last_modified,
      familiesChildren.metadata.rows,
      familiesChildren.metadata.update_policy,
      familiesChildren.metadata.caveat,
    ],
  }),
  buildOpenDataHealthItem({
    id: "opendata-residenti-stranieri",
    datasetId: "lamezia-foreign-residents-age-sex",
    name: "Open Data comunale — residenti stranieri per età e sesso",
    checkedAt: foreignResidents.metadata.generated_at,
    checkKind: "materialization",
    updatedAt: foreignResidents.metadata.resource_last_modified,
    sourceUrl: foreignResidents.metadata.source_url,
    expectedRefresh: foreignResidents.metadata.update_policy,
    expectedDays: 14,
    metricLabel: `${foreignResidents.metadata.rows} classi; anno ${foreignResidents.metadata.latest_year}`,
    cautionNote:
      "Dato aggregato, privo di elenchi nominativi: non sostituisce una validazione statistica indipendente della risorsa comunale.",
    evidenceValues: [
      foreignResidents.metadata.source_url,
      foreignResidents.metadata.generated_at,
      foreignResidents.metadata.resource_last_modified,
      foreignResidents.metadata.rows,
      foreignResidents.metadata.update_policy,
      foreignResidents.metadata.caveat,
    ],
  }),
  buildOpenDataHealthItem({
    id: "opendata-pnrr-progetti",
    datasetId: "lamezia-pnrr-projects",
    name: "Open Data — progetti PNRR",
    checkedAt: pnrrReceipt?.checkedAt ?? pnrrProjects.metadata.materialized_at,
    checkKind: pnrrReceipt ? undefined : "materialization",
    summaryNote: `OpenCUP: ${pnrrProjects.coverage.projects_with_opencup_fresh} aggiornati · ${pnrrProjects.coverage.projects_with_opencup_stale} conservati non aggiornati · ${pnrrProjects.coverage.projects_pending_opencup} in attesa.`,
    coverageWarning:
      pnrrProjects.coverage.projects_with_opencup_fresh <
      pnrrProjects.coverage.projects_with_cup
        ? "Le acquisizioni OpenCUP non sono aggiornate per tutti i CUP."
        : undefined,
    updatedAt: pnrrProjects.metadata.materialized_at,
    sourceUrl: pnrrProjects.metadata.source_url,
    expectedRefresh: pnrrProjects.metadata.update_policy,
    expectedDays: 2,
    priority: "alta",
    metricLabel: `${pnrrProjects.coverage.projects} progetti; ${pnrrProjects.coverage.projects_with_cup} con CUP; ${pnrrProjects.coverage.projects_with_opencup} con corredo OpenCUP`,
    cautionNote: `${pnrrProjects.metadata.coverage_note} ${pnrrProjects.metadata.caveat}`,
    evidenceLabel:
      "Feed JSON materializzato dalla sezione PNRR comunale, arricchito con OpenCUP e riconciliato agli atti Albo solo tramite CUP condiviso.",
    evidenceValues: [
      pnrrProjects.metadata.source_url,
      pnrrProjects.metadata.materialized_at,
      pnrrProjects.metadata.source_index_hash,
      pnrrProjects.metadata.opencup_source_hash,
      pnrrProjects.metadata.update_policy,
      pnrrProjects.coverage.projects,
      pnrrProjects.coverage.projects_with_cup,
      pnrrProjects.coverage.projects_with_opencup,
      pnrrProjects.metadata.coverage_note,
      pnrrProjects.metadata.caveat,
    ],
  }),
  buildOpenDataHealthItem({
    id: "opendata-beni-confiscati-documentati",
    datasetId: "beni-confiscati-lamezia-documentati",
    name: "Open Data — beni confiscati documentati",
    checkedAt: `${confiscatedAssets.last_verified_at}T00:00:00.000Z`,
    summaryNote: reuseConsultationSummary,
    updatedAt: `${confiscatedAssets.last_verified_at}T00:00:00.000Z`,
    sourceUrl: confiscatedAssets.methodology_sources[0].url,
    expectedRefresh:
      "Verifica mensile del perimetro ANBSC e delle fonti pubbliche usate per documentare riuso, indirizzi e collegamenti puntuali.",
    expectedDays: 35,
    priority: "alta",
    metricLabel: `${confiscatedAssets.records.length} siti di riuso documentati`,
    cautionNote: `${confiscatedAssets.publication_policy.summary} ${confiscatedAssets.publication_policy.anbsc_rule}`,
    evidenceLabel:
      "Registro documentale curato con fonti istituzionali e altre fonti pubbliche: coordinate e identificativi ANBSC sono pubblicati solo quando la verifica puntuale lo consente.",
    evidenceValues: [
      confiscatedAssets.last_verified_at,
      confiscatedAssets.methodology_sources,
      confiscatedAssets.records,
      confiscatedAssets.publication_policy.coordinate_rule,
      confiscatedAssets.publication_policy.anbsc_rule,
    ],
  }),
];

const d7bTraceability = evidenceCompleteness([
  d7bEvidence.releaseUrl, d7bEvidence.sourceSha256, d7bEvidence.licence,
  d7bEvidence.editionDate, d7bEvidence.retrievedAt, d7bEvidence.referenceThrough,
  d7bEvidence.response.geography.code, d7bEvidence.response.current,
]);
// A separate source row, not a new dataset or a status signal for the canonical API.
const d7bExpectedDays = 30;
const d7bAssessment = assessSourceHealth({
  value: d7bEvidence.retrievedAt, expectedDays: d7bExpectedDays,
  traceability: d7bTraceability,
});
const d7bHealth: SourceHealthItem = {
  id: "opendata-istat-d7b-mensile",
  name: "Open Data ISTAT — bilancio demografico mensile (D7B)",
  sourceType: "dataset", priority: "alta",
  status: d7bAssessment.status,
  statusReason: d7bAssessment.reason,
  lastCheckedAt: d7bEvidence.retrievedAt,
  lastUpdatedAt: d7bEvidence.editionDate,
  traceabilityScore: d7bTraceability,
  freshnessScore: freshnessScore(d7bEvidence.retrievedAt, d7bExpectedDays),
  summaryNote: `Fino a ${d7bSnapshotLatestLabel} (provvisorio) · edizione ${d7bSnapshotEdition}. Copia verificata, non servizio corrente.`,
  metricLabel: `${d7bEvidence.response.current.length} mesi riconciliati; fino a ${d7bSnapshotLatestLabel}`,
  evidenceLabel: "Originale ISTAT conservato con impronta e verifica di quadratura; edizione precedente archiviata.",
  expectedRefresh: "Controllo alla nuova diffusione mensile ISTAT, soglia tecnica 30 giorni.",
  route: "/opendata?tema=population-society&dataset=lamezia-demographic-trend",
  sourceUrl: d7bEvidence.releaseUrl,
  cautionNote: "La copia è distinta dall’estratto al 1° gennaio e dal servizio corrente. Base iniziale di gennaio definitiva; gli altri mesi sono provvisori.",
  history: evidenceHistory({ checkedAt: d7bEvidence.retrievedAt, updatedAt: d7bEvidence.editionDate }),
};

const strTraceability = evidenceCompleteness([
  strEvidence.source.url, strEvidence.source.sourceSha256, strEvidence.source.formSha256,
  strEvidence.source.licence, strEvidence.source.referenceDate, strEvidence.source.checkedAt,
  strEvidence.source.populationStatus, strEvidence.total, strEvidence.ageBands,
]);
const strExpectedDays = 365;
const strAssessment = assessSourceHealth({value:strEvidence.source.checkedAt,expectedDays:strExpectedDays,traceability:strTraceability,hasWarnings:true});
const strHealth: SourceHealthItem = {
  id:"opendata-istat-str-annuale", name:"Open Data ISTAT — residenti stranieri per età e sesso (STR)", sourceType:"dataset", priority:"media",
  status:strAssessment.status, statusReason:strAssessment.reason,
  lastCheckedAt:strEvidence.source.checkedAt, lastUpdatedAt:strEvidence.source.editionDate,
  traceabilityScore:strTraceability, freshnessScore:freshnessScore(strEvidence.source.checkedAt,strExpectedDays),
  summaryNote:`Al 1° gennaio ${strEvidence.source.referenceDate.slice(0,4)}: ${strEvidence.total.total.toLocaleString("it-IT", { useGrouping: "always" })} residenti stranieri. Stato definitivo non attestato; riscontro P03 non riuscito.`,
  metricLabel:`${strEvidence.ageBands.length} fasce d’età; totali riconciliati`,
  evidenceLabel:"Risposta ISTAT per singolo Comune verificata e raggruppata in fasce, con impronte dell’originale.",
  expectedRefresh:"Verifica alla nuova diffusione annuale ISTAT.",
  sourceUrl:strEvidence.source.url, route:"/opendata?tema=population-society&dataset=lamezia-foreign-residents-age-sex",
  cautionNote:"La copia ISTAT resta distinta dalla serie comunale. Stato di revisione e data di diffusione non attestati; riscontro del bilancio annuale P03 non riuscito. Non calcoliamo variazioni tra le due fonti.",
  history:evidenceHistory({checkedAt:strEvidence.source.checkedAt,updatedAt:strEvidence.source.editionDate}),
};

const rcsTraceability = evidenceCompleteness([
  rcsEvidence.source.url, rcsEvidence.source.sourceSha256, rcsEvidence.source.formSha256,
  rcsEvidence.source.licence, rcsEvidence.source.checkedAt, rcsEvidence.source.referenceDate,
  rcsEvidence.counts, rcsEvidence.independentReferencePopulation,
]);
const rcsExpectedDays = 365;
const rcsAssessment = assessSourceHealth({value:rcsEvidence.source.checkedAt,expectedDays:rcsExpectedDays,traceability:rcsTraceability,hasWarnings:true});
const rcsHealth: SourceHealthItem = {
  id:"opendata-istat-rcs-nascita", name:"Open Data ISTAT — residenti per paese di nascita (RCS)", sourceType:"dataset", priority:"media",
  status:rcsAssessment.status, statusReason:rcsAssessment.reason,
  lastCheckedAt:rcsEvidence.source.checkedAt, lastUpdatedAt:rcsEvidence.source.editionDate,
  traceabilityScore:rcsTraceability, freshnessScore:freshnessScore(rcsEvidence.source.checkedAt,rcsExpectedDays),
  summaryNote:`Al 1° gennaio ${rcsEvidence.source.referenceDate.slice(0,4)}: ${rcsEvidence.counts.bornAbroad.toLocaleString("it-IT", { useGrouping: "always" })} residenti nati all’estero. Copia verificata; stato definitivo non attestato.`,
  metricLabel:`${rcsEvidence.countryRows} righe per paese, totale riconciliato`,
  evidenceLabel:"Risposta ISTAT per singolo Comune conservata con impronte; controllo del totale e riscontro POSAS.",
  expectedRefresh:"Verifica alla nuova diffusione annuale ISTAT.",
  sourceUrl:rcsEvidence.source.url, route:"/opendata?tema=population-society&dataset=lamezia-demographic-trend#paese-nascita",
  cautionNote:"La copia è distinta dal servizio corrente. Stato di revisione e data di diffusione non attestati. Nascita e cittadinanza non coincidono.",
  history:evidenceHistory({checkedAt:rcsEvidence.source.checkedAt,updatedAt:rcsEvidence.source.editionDate}),
};

const rcsCitTraceability = evidenceCompleteness([
  rcsCitizenship.source.url, rcsCitizenship.source.sourceSha256, rcsCitizenship.source.formSha256,
  rcsCitizenship.source.licence, rcsCitizenship.source.checkedAt, rcsCitizenship.source.referenceDate,
  rcsCitizenship.counts, rcsCitizenship.independentReference,
]);
const rcsCitAssessment = assessSourceHealth({value:rcsCitizenship.source.checkedAt,expectedDays:rcsExpectedDays,traceability:rcsCitTraceability,hasWarnings:true});
const rcsCitHealth: SourceHealthItem = {
  id:"opendata-istat-rcs-cittadinanza", name:"Open Data ISTAT — residenti per cittadinanza (RCS)", sourceType:"dataset", priority:"media",
  status:rcsCitAssessment.status, statusReason:rcsCitAssessment.reason,
  lastCheckedAt:rcsCitizenship.source.checkedAt, lastUpdatedAt:rcsCitizenship.source.editionDate,
  traceabilityScore:rcsCitTraceability, freshnessScore:freshnessScore(rcsCitizenship.source.checkedAt,rcsExpectedDays),
  summaryNote:`Al 1° gennaio ${rcsCitizenship.source.referenceDate.slice(0,4)}: ${rcsCitizenship.counts.foreign.toLocaleString("it-IT", { useGrouping: "always" })} residenti con cittadinanza non italiana. Copia verificata; stato definitivo non attestato.`,
  metricLabel:`${rcsCitizenship.countryRows} righe di cittadinanza, due totali riconciliati`,
  evidenceLabel:"Risposta specifica RCS conservata con impronte; quadratura per sesso con POSAS e STR.",
  expectedRefresh:"Verifica alla nuova diffusione annuale ISTAT.",
  sourceUrl:rcsCitizenship.source.url, route:"/opendata?tema=population-society&dataset=lamezia-demographic-trend#cittadinanza",
  cautionNote:"Copia distinta dalla fonte STR per età, dalla nascita e dal servizio corrente. Stato di revisione e data di diffusione non attestati.",
  history:evidenceHistory({checkedAt:rcsCitizenship.source.checkedAt,updatedAt:rcsCitizenship.source.editionDate}),
};

const idiseTraceability = evidenceCompleteness([
  idiseEvidence.source.url,idiseEvidence.source.workbookSha256,idiseEvidence.source.recordLayoutSha256,
  idiseEvidence.source.regionalZipSha256,idiseEvidence.source.geometrySha256,idiseEvidence.source.retrievedAt,
  idiseEvidence.coverage,idiseEvidence.areas,
]);
const idiseExpectedDays = 365;
const idiseAssessment = assessSourceHealth({value:idiseEvidence.source.retrievedAt,expectedDays:idiseExpectedDays,traceability:idiseTraceability});
const idiseHealth: SourceHealthItem = {
  id:"opendata-istat-idise",name:"Open Data ISTAT — aree di disagio socio-economico (IDISE)",sourceType:"dataset",priority:"media",
  status:idiseAssessment.status,statusReason:idiseAssessment.reason,lastCheckedAt:idiseEvidence.source.retrievedAt,lastUpdatedAt:idiseEvidence.source.regionalEditionDate,
  traceabilityScore:idiseTraceability,freshnessScore:freshnessScore(idiseEvidence.source.retrievedAt,idiseExpectedDays),
  summaryNote:`2023: ${idiseEvidence.coverage.officialAreas} aree, ${idiseEvidence.coverage.mappedSections} sezioni. Indice relativo alla media comunale, non dati individuali.`,
  metricLabel:`${idiseEvidence.coverage.mappedSections}/${idiseEvidence.coverage.atlasSections} sezioni associate alle ADU ufficiali (altre non classificate)`,
  evidenceLabel:"Due aree ufficiali, appartenenze e definizioni dall’originale ISTAT, quadrate con il censimento conservato.",
  expectedRefresh:"Verifica alla nuova diffusione ISTAT; soglia tecnica annuale.",route:"/opendata?dataset=istat-census-sections-lamezia-2023#idise-2023",sourceUrl:idiseEvidence.source.url,
  cautionNote:"Dati al 31 dicembre 2023, file regionale sostituito il 28 ottobre 2026; non è il file comunale nazionale aggiornato il 9 dicembre. Indice per area, non per sezione o residente; niente confronti tra città o anni.",
  history:evidenceHistory({checkedAt:idiseEvidence.source.retrievedAt,updatedAt:idiseEvidence.source.regionalEditionDate}),
};

const idiseContextTraceability = evidenceCompleteness([idiseContext.source.url,idiseContext.source.workbookUrl,idiseContext.source.workbookSha256,idiseContext.source.retrievedAt,idiseContext.geographies]);
const idiseContextAssessment = assessSourceHealth({value:idiseContext.source.retrievedAt,expectedDays:idiseExpectedDays,traceability:idiseContextTraceability});
const idiseContextHealth: SourceHealthItem = {
  id:"opendata-istat-idise-context",name:"Open Data ISTAT — indicatori comunali, provinciali e regionali di disagio",sourceType:"dataset",priority:"media",
  status:idiseContextAssessment.status,statusReason:idiseContextAssessment.reason,lastCheckedAt:idiseContext.source.retrievedAt,lastUpdatedAt:idiseContext.source.editionDate,
  traceabilityScore:idiseContextTraceability,freshnessScore:freshnessScore(idiseContext.source.retrievedAt,idiseExpectedDays),
  summaryNote:"2023: nove indicatori elementari per Lamezia, Catanzaro, Calabria e Italia; nessun confronto dell’indice composito.",
  metricLabel:"4 geografie · 9 indicatori ufficiali · perimetro di studio esplicito",
  evidenceLabel:"Quattro righe aggregate dal workbook 9 dicembre, Italia identica nei tre fogli.",
  expectedRefresh:"Verifica alla nuova diffusione ISTAT; soglia tecnica annuale.",route:"/opendata?dataset=istat-census-sections-lamezia-2023#idise-confronto",sourceUrl:idiseContext.source.workbookUrl,
  cautionNote:"Dati al 31 dicembre 2023; per ogni tasso diverso denominatore. Il perimetro di studio non equivale all’intera popolazione comunale.",
  history:evidenceHistory({checkedAt:idiseContext.source.retrievedAt,updatedAt:idiseContext.source.editionDate}),
};

// Two independently checked official ISPRA originals; do not turn either
// check into a new dataset or a new edition of the other source.
const wasteExpectedDays = 365;
const wasteMunicipalTraceability = evidenceCompleteness([
  ispraWasteSnapshot.sourceUrl, ispraWasteSnapshot.csvUrl, ispraWasteSnapshot.csvSha256,
  ispraWasteSnapshot.sourceUpdatedOn, ispraWasteSnapshot.retrievedOn,
  ispraWasteSnapshot.municipalityCode, ispraWasteSnapshot.current, ispraWasteSnapshot.previous,
]);
const wasteMunicipalAssessment = assessSourceHealth({
  value: ispraWasteSnapshot.retrievedOn, expectedDays: wasteExpectedDays, traceability: wasteMunicipalTraceability,
});
const wasteMunicipalHealth: SourceHealthItem = {
  id: "opendata-ispra-catasto-rifiuti", name: "Open Data ISPRA — Catasto dei rifiuti comunali",
  sourceType: "dataset", priority: "media",
  status: wasteMunicipalAssessment.status, statusReason: wasteMunicipalAssessment.reason,
  lastCheckedAt: ispraWasteSnapshot.retrievedOn, lastUpdatedAt: ispraWasteSnapshot.sourceUpdatedOn,
  traceabilityScore: wasteMunicipalTraceability, freshnessScore: freshnessScore(ispraWasteSnapshot.retrievedOn, wasteExpectedDays),
  summaryNote: `Lamezia, ${ispraWasteSnapshot.previous.year}–${ispraWasteSnapshot.current.year}: quota sul totale dei rifiuti urbani. Copia verificata, non servizio corrente.`,
  metricLabel: "2 annualità · quantità comunali e quota differenziata",
  evidenceLabel: "Tabella comunale e CSV ISPRA confrontati; impronta del CSV conservata.",
  expectedRefresh: "Verifica alla nuova edizione annuale ISPRA; soglia tecnica annuale.",
  route: "/opendata?tema=climate-territory#waste-collection-data", sourceUrl: ispraWasteSnapshot.sourceUrl,
  cautionNote: "Il controllo del Rapporto territoriale non aggiorna il Catasto. Non usare dati del gestore per prolungare la serie ISPRA senza criteri equivalenti documentati.",
  history: evidenceHistory({checkedAt: ispraWasteSnapshot.retrievedOn, updatedAt: ispraWasteSnapshot.sourceUpdatedOn}),
};
const wasteReportTraceability = evidenceCompleteness([
  ispraWasteTerritorialComparison.reportUrl, ispraWasteTerritorialComparison.reportSha256,
  ispraWasteTerritorialComparison.release, ispraWasteTerritorialComparison.checkedOn,
  ispraWasteTerritorialComparison.territorialTable, ispraWasteTerritorialComparison.regionalTable,
  ispraWasteTerritorialComparison.areas, ispraWasteTerritorialComparison.years,
]);
const wasteReportAssessment = assessSourceHealth({
  value: ispraWasteTerritorialComparison.checkedOn, expectedDays: wasteExpectedDays, traceability: wasteReportTraceability,
  hasWarnings: !ispraWasteComparisonAvailable,
});
const wasteReportHealth: SourceHealthItem = {
  id: "opendata-ispra-rapporto-rifiuti", name: "Open Data ISPRA — Rapporto Rifiuti Urbani (confronto territoriale)",
  sourceType: "dataset", priority: "media",
  status: wasteReportAssessment.status, statusReason: wasteReportAssessment.reason,
  lastCheckedAt: ispraWasteTerritorialComparison.checkedOn, lastUpdatedAt: ispraWasteTerritorialComparison.release,
  traceabilityScore: wasteReportTraceability, freshnessScore: freshnessScore(ispraWasteTerritorialComparison.checkedOn, wasteExpectedDays),
  summaryNote: ispraWasteComparisonAvailable
    ? `${ispraWasteTerritorialComparison.years.join("–")}: quote territoriali, non medie comunali. Rapporto conservato.`
    : "Gli anni del Rapporto e del Catasto non coincidono: confronto sospeso.",
  metricLabel: "3 aggregati territoriali · 2 annualità",
  evidenceLabel: "Rapporto originale con impronta; quantità e quote delle tabelle 2.12 e 2.15 riconciliate.",
  expectedRefresh: "Verifica alla nuova edizione annuale del Rapporto ISPRA; soglia tecnica annuale.",
  route: ispraWasteComparisonAvailable
    ? "/opendata?tema=climate-territory#waste-territorial-comparison"
    : "/opendata?tema=climate-territory#waste-collection-data",
  sourceUrl: ispraWasteTerritorialComparison.reportUrl + "#page=" + ispraWasteTerritorialComparison.territorialTable.pdfPage,
  cautionNote: "La provincia comprende Lamezia. Quote di quantità complessive, non medie dei comuni; confronto arrotondato a un decimale. Non è una misura del riciclo.",
  history: evidenceHistory({checkedAt: ispraWasteTerritorialComparison.checkedOn, updatedAt: ispraWasteTerritorialComparison.release}),
};

// The daily MIMIT projection is independently versioned from the archive.
// It is a source record, not another dataset or a new Home card.
const fuelDailySource = "https://www.mimit.gov.it/it/open-data/elenco-dataset/carburanti-prezzi-praticati-e-anagrafica-degli-impianti";
const fuelDailyExpectedDays = 2;
const fuelDailyRows = Object.values(fuelDaily.groups).flatMap(group => group.rows);
const fuelDailyObservedStations = new Set(fuelDailyRows.map(row => row.id)).size;
const fuelRomeDay = new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Rome",year:"numeric",month:"2-digit",day:"2-digit"});
const fuelStamp = new Date(fuelDaily.materializedAt);
const fuelDailyMaterialized = Number.isFinite(fuelStamp.getTime()) && fuelStamp.getTime() <= Date.now() &&
  fuelRomeDay.format(fuelStamp) >= fuelDaily.date ? fuelDaily.materializedAt : null;
const fuelDailyTraceability = evidenceCompleteness([fuelDailySource,fuelDaily.date,fuelDailyMaterialized,fuelDailyRows,fuelDaily.stations]);
const fuelCivilDay = fuelRomeDay.format(new Date());
const fuelCivilAge = (Date.parse(fuelCivilDay+"T00:00:00Z")-Date.parse(fuelDaily.date+"T00:00:00Z"))/MS_PER_DAY;
const fuelDailyAssessment = assessSourceHealth({
  value: fuelDaily.date, expectedDays:fuelDailyExpectedDays, traceability:fuelDailyTraceability,
  hasWarnings: !fuelDailyMaterialized || !Number.isFinite(fuelCivilAge) || fuelCivilAge<0 || fuelCivilAge>=2,
});
const fuelDailyHealth: SourceHealthItem = {
  id:"mimit-prezzi-carburanti",name:"MIMIT — prezzi giornalieri dei carburanti",sourceType:"acquisition",priority:"media",
  status:fuelDailyAssessment.status,statusReason:(fuelCivilAge>=2 ? "L’estrazione risale ad almeno due giorni civili; copia da ricontrollare." : fuelDailyAssessment.reason) + " La data dell’evidenza è quella della copia salvata, non dell’ultimo tentativo.",
  checkKind:"materialization",lastCheckedAt:fuelDailyMaterialized,lastUpdatedAt:fuelDaily.date,
  traceabilityScore:fuelDailyTraceability,freshnessScore:freshnessScore(fuelDaily.date,fuelDailyExpectedDays),
  summaryNote: "Prezzi comunicati fino a otto giorni prima; non sono prezzi garantiti in tempo reale.",
  metricLabel: `${fuelDailyRows.length} rilevazioni · ${fuelDailyObservedStations} impianti osservati su ${fuelDaily.stations} registrati`,
  evidenceLabel:"Copia delle due estrazioni MIMIT delle 8:00, allineate per data e validate. Mediane dei valori disponibili, non ponderate.",
  expectedRefresh:"Verifica due volte al giorno; segnalazione da due giorni civili senza edizione recente.",
  route:"/opendata/carburanti",sourceUrl:fuelDailySource,
  cautionNote:"L’archivio consultabile segue un ciclo separato: può avere una data diversa. Nessun prezzo garantito alla pompa.",
  history:evidenceHistory({checkedAt:fuelDailyMaterialized,updatedAt:fuelDaily.date}),
};

const atlanteAssessment = assessSourceHealth({
  value: atlanteMetadata.processingDate,
  expectedDays: 365,
  traceability: atlanteTraceability,
  hasWarnings: atlanteMetadata.counts.missingVariables > 0,
});

const sources: SourceHealthItem[] = [
  {
    id: "albo-pretorio",
    name: "Albo Pretorio — acquisizione storica Tinnvision",
    sourceType: "acquisition",
    priority: "alta",
    status: "archived",
    statusReason:
      "Archivio storico non soggetto a cadenza ricorrente; gli avvisi di acquisizione restano consultabili. La rilevazione corrente JCityGov è nel riquadro dedicato.",
    lastCheckedAt: alboLastChecked,
    lastUpdatedAt: ALBO_OPERATIONAL_STATUS.last_update,
    traceabilityScore: alboTraceability,
    freshnessScore: null,
    metricLabel: `${ALBO_OPERATIONAL_STATUS.counts.acquired} acquisiti; ${ALBO_OPERATIONAL_STATUS.counts.publishable} pubblicabili`,
    evidenceLabel:
      "Ultima rilevazione storica in XML: conteggi, confronto e classificazione del periodo Tinnvision, non del portale comunale corrente.",
    expectedRefresh: "Dati storici; rilevazione corrente nel riquadro dedicato.",
    route: "/albo/",
    sourceUrl: ALBO_OPERATIONAL_STATUS.source_url,
    cautionNote:
      ALBO_OPERATIONAL_STATUS.warnings[0] ??
      "La disponibilità di allegati e metadati varia per singolo atto; ogni contenuto va verificato sull'Albo ufficiale.",
    history: evidenceHistory({
      checkedAt: alboLastChecked,
      updatedAt: ALBO_OPERATIONAL_STATUS.last_update,
      baselineAt: ALBO_OPERATIONAL_STATUS.diff_baseline?.previous_retrieved_at,
    }),
  },
  {
    id: "atlante-istat-sezioni",
    openDataDatasetId: "istat-census-sections-lamezia-2023",
    name: "Atlante territoriale — sezioni censuarie ISTAT",
    sourceType: "dataset",
    priority: "alta",
    status: atlanteAssessment.status,
    statusReason: atlanteAssessment.reason + " La data indica l’ultima evidenza salvata, non l’orario dell’ultimo tentativo.",
    checkKind: "materialization",
    lastCheckedAt: atlanteMetadata.processingDate,
    lastUpdatedAt: atlanteMetadata.processingDate,
    traceabilityScore: atlanteTraceability,
    freshnessScore: freshnessScore(atlanteMetadata.processingDate, 365),
    metricLabel: `${atlanteMetadata.counts.matchedVariables}/${atlanteMetadata.counts.outputFeatures} sezioni con indicatori`,
    evidenceLabel:
      "Geometrie 2021 e variabili censuarie 2023 processate da fonti ufficiali ISTAT con metadati e limiti versionati.",
    expectedRefresh:
      "Aggiornamento quando ISTAT pubblica nuove basi territoriali o variabili censuarie compatibili.",
    route: "/atlante-territoriale",
    sourceUrl: atlanteMetadata.sourcePages.variables,
    cautionNote: atlanteMetadata.knownLimits[1],
    history: evidenceHistory({
      checkedAt: atlanteMetadata.processingDate,
      updatedAt: atlanteMetadata.processingDate,
    }),
  },
  ...openDataItems,
  d7bHealth,
  strHealth,
  rcsHealth,
  rcsCitHealth,
  idiseHealth,
  idiseContextHealth,
  wasteMunicipalHealth,
  wasteReportHealth,
  fuelDailyHealth,
];

const publishedOpenDataDatasetIds = OPEN_DATA_THEME_LIBRARY.filter(
  (theme) => theme.status === "published",
).flatMap((theme) => theme.datasets.map((dataset) => dataset.id));
const monitoredOpenDataDatasetIds = new Set(
  sources
    .map((source) => source.openDataDatasetId)
    .filter((datasetId): datasetId is string => Boolean(datasetId)),
);
const missingOpenDataDatasetIds = publishedOpenDataDatasetIds.filter(
  (datasetId) => !monitoredOpenDataDatasetIds.has(datasetId),
);
const openDataCoverage: OpenDataHealthCoverage = {
  published: publishedOpenDataDatasetIds.length,
  monitored:
    publishedOpenDataDatasetIds.length - missingOpenDataDatasetIds.length,
  percentage:
    publishedOpenDataDatasetIds.length === 0
      ? 100
      : clampScore(
          ((publishedOpenDataDatasetIds.length -
            missingOpenDataDatasetIds.length) /
            publishedOpenDataDatasetIds.length) *
            100,
        ),
  missingDatasetIds: missingOpenDataDatasetIds,
};

export const SOURCE_HEALTH: SourceHealthPayload = {
  generatedAt: latestTimestamp(sources.map((source) => source.lastCheckedAt)),
  traceabilityScore: average(sources, "traceabilityScore"),
  freshnessScore: average(sources, "freshnessScore"),
  sources,
  openDataCoverage,
  methodologyNote:
    "Il registro deriva esclusivamente da manifesti e snapshot versionati nel repository. «Campi compilati» include tutte le fonti censite; «Indice di freschezza» è la media dei punteggi per età delle evidenze rispetto alla cadenza attesa (esclusi gli archivi storici), non la percentuale delle fonti consultate. Le coperture reali restano espresse nelle metriche proprie di ogni dataset. Nessuno di questi valori certifica la completezza assoluta delle fonti esterne o sostituisce la verifica sui documenti originali.",
};
