import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const GENERATED_DIR = path.join(
  REPO_ROOT,
  "artifacts/lamezia-trasparente/src/data/generated",
);
const OUTPUT_PATH = path.join(GENERATED_DIR, "lameziaOpenDataSeriesStatus.json");

async function main() {
  const [climate, airport, foreignResidents, families, householdComposition, residentsReference] =
    await Promise.all([
      readJson("lameziaClimateDaily.metadata.json"),
      readJson("lameziaAirTrafficMonthly.metadata.json"),
      readJson("lameziaForeignResidentsAgeSex.json"),
      readJson("lameziaFamiliesChildren.json"),
      readRepoJson(
        "artifacts/api-server/src/data/lameziaHouseholdComposition2023.json",
      ),
      readJson("lameziaIstatResidentsReference.json"),
    ]);
  const latestReference = [...residentsReference.observations].sort(
    (a, b) => b.year - a.year,
  )[0];
  const residentsReferenceDate = latestReference ? `${latestReference.year}-01-01` : null;
  const residentsReferenceLabel = residentsReferenceDate
    ? `${formatObservation(residentsReferenceDate)} (${latestReference.observationStatus === "e" ? "stima ISTAT" : "estratto ISTAT"})`
    : "Consulta la scheda";

  const manifest = {
    schema_version: 1,
    series: [
      buildSeries({
        id: "lamezia-climate-daily",
        themeId: "climate-territory",
        label: "Anomalie climatiche · Lamezia Terme",
        source: climate.source,
        // Public reading links, not the historical API materializer's full-period query.
        sourceUrl: "https://open-meteo.com/en/docs/historical-weather-api",
        sourceLinks: [
          { label: "Archivio ERA5", url: "https://open-meteo.com/en/docs/historical-weather-api" },
          { label: "Open-Meteo Forecast", url: "https://open-meteo.com/en/docs" },
        ],
        latestObservation: climate.latest_data_point,
        latestObservationNote:
          "I giorni più recenti possono provenire da Forecast. La scheda indica la fonte del dato.",
        latestObservationLabel: formatObservation(climate.latest_data_point),
        sourceModifiedAt: null,
        materialisedAt: climate.generated_at,
        sourceCadence: "daily",
        sourceCadenceLabel: "Fonte giornaliera",
        updatePolicy: climate.update_policy,
      }),
      buildSeries({
        id: "lamezia-air-traffic-monthly",
        themeId: "mobility-connections",
        label: "Traffico aeroportuale mensile - Lamezia Terme",
        source: airport.source,
        sourceUrl: airport.source_url,
        latestObservation: airport.latest_data_point,
        latestObservationLabel: formatObservation(airport.latest_data_point),
        sourceModifiedAt: null,
        materialisedAt: airport.generated_at,
        sourceCadence: "monthly",
        sourceCadenceLabel: "Fonte mensile",
        monitoringCadence: "paused",
        monitoringCadenceLabel: "Nessun prelievo automatico dalla fonte",
        automationStatus: "paused",
        automationStatusLabel: "Aggiornamento manuale dopo verifica della fonte",
        updatePolicy: airport.update_policy,
      }),
      buildSeries({
        id: "lamezia-demographic-trend",
        themeId: "population-society",
        label: "Osservatorio demografico - Lamezia Terme",
        source: "ISTAT - Demo e servizi SDMX",
        sourceUrl: "https://demo.istat.it/",
        sourceLinks: [
          { label: "Fonte ufficiale", url: "https://demo.istat.it/" },
          { label: "Estratto dei residenti · IstatData", url: residentsReference.sourceUrl },
        ],
        latestObservation: residentsReferenceDate,
        latestObservationLabel: residentsReferenceLabel,
        latestObservationNote:
          "La data si riferisce all’estratto ISTAT pubblicato, non alla disponibilità dell’API demografica canonica.",
        sourceModifiedAt: null,
        materialisedAt: null,
        sourceCadence: "release-driven",
        sourceCadenceLabel: "Rilascio ISTAT",
        updatePolicy:
          "Controllo ISTAT previsto; la serie versionata è consultabile nella scheda quando disponibile, separatamente dall’estratto pubblicato.",
      }),
      buildSeries({
        id: "lamezia-household-composition-2023",
        themeId: "population-society",
        label: "Famiglie per numero di componenti 2023 - Lamezia Terme",
        source: "ISTAT - Censimento permanente 2023",
        sourceUrl: householdComposition.source.pageUrl,
        latestObservation: String(householdComposition.referenceYear),
        latestObservationLabel: String(householdComposition.referenceYear),
        latestObservationNote:
          "Fotografia censuaria al 31 dicembre 2023; non è una serie storica e non viene retrodatata.",
        sourceModifiedAt: householdComposition.source.sourceUpdateDate,
        materialisedAt: householdComposition.verification.verifiedAt,
        sourceCadence: "release-driven",
        sourceCadenceLabel: "Rilascio ISTAT",
        monitoringCadence: "release-driven",
        monitoringCadenceLabel: "Verifica su nuova edizione ISTAT",
        automationStatus: "manual",
        automationStatusLabel: "Materializzazione verificata",
        updatePolicy:
          "Rigenerazione dal file ufficiale quando ISTAT pubblica una nuova edizione compatibile; hash, righe e quadratura vengono verificati prima della pubblicazione.",
      }),
      buildSeries({
        id: "lamezia-foreign-residents-age-sex",
        themeId: "population-society",
        label: "Stranieri per sesso ed eta - Lamezia Terme",
        source: foreignResidents.metadata.source,
        sourceUrl: foreignResidents.metadata.source_url,
        latestObservation: String(foreignResidents.metadata.latest_year),
        latestObservationLabel: String(foreignResidents.metadata.latest_year),
        sourceModifiedAt: foreignResidents.metadata.resource_last_modified,
        materialisedAt: foreignResidents.metadata.generated_at,
        sourceCadence: "weekly",
        sourceCadenceLabel: "Fonte settimanale",
        updatePolicy: foreignResidents.metadata.update_policy,
      }),
      buildSeries({
        id: "lamezia-families-children",
        themeId: "population-society",
        label: "Famiglie per numero di figli - Lamezia Terme",
        source: families.metadata.source,
        sourceUrl: families.metadata.source_url,
        latestObservation: null,
        latestObservationLabel: "Risorsa corrente",
        latestObservationNote:
          "La fonte non espone un anno di riferimento per questa distribuzione.",
        sourceModifiedAt: families.metadata.resource_last_modified,
        materialisedAt: families.metadata.generated_at,
        sourceCadence: "weekly",
        sourceCadenceLabel: "Fonte settimanale",
        updatePolicy: families.metadata.update_policy,
      }),
    ],
  };

  // Only cards backed by the checked files may receive these check outcomes.
  const independentlyCheckedCards = new Set([
    "lamezia-air-traffic-monthly",
    "lamezia-foreign-residents-age-sex",
    "lamezia-families-children",
  ]);
  const reports = JSON.parse(process.env.LAMEZIA_OPENDATA_CHECK_RESULTS ?? "{}");
  const checkLabels = {
    checked: "Fonte verificata; aggiornamento automatico previsto",
    failed: "Controllo non riuscito; ultimo dato verificato conservato",
    integrity_only: "Copia pubblicata verificata; nuovi mesi inseriti dopo verifica della fonte",
  };
  if (!reports || typeof reports !== "object" || Array.isArray(reports) ||
      Object.entries(reports).some(([id, state]) =>
        !independentlyCheckedCards.has(id) ||
        !Object.hasOwn(checkLabels, state)
      )) {
    throw new Error("Unrecognised Open Data source check state.");
  }
  let previous;
  try {
    previous = JSON.parse(await readFile(OUTPUT_PATH, "utf8"));
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
  const lastChecks = new Map((previous?.series ?? [])
    .map((series) => [series.id, series.source_check_status]));
  for (const series of manifest.series) {
    if (!independentlyCheckedCards.has(series.id)) continue;
    const state = reports[series.id] ?? lastChecks.get(series.id);
    // The independent climate materializer must retain other source outcomes.
    if (Object.hasOwn(checkLabels, state)) {
      series.source_check_status = state;
      series.automation_status_label =
        series.id === "lamezia-air-traffic-monthly" && state === "failed"
          ? "Controllo della copia pubblicata non riuscito; nessun nuovo dato inserito"
          : checkLabels[state];
    }
  }

  await writeFile(OUTPUT_PATH, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  console.log(`Wrote ${manifest.series.length} Open Data series states.`);
}

function buildSeries({
  id,
  themeId,
  label,
  source,
  sourceUrl,
  sourceLinks,
  latestObservation,
  latestObservationLabel,
  latestObservationNote = null,
  sourceModifiedAt,
  materialisedAt,
  sourceCadence,
  sourceCadenceLabel,
  monitoringCadence = "daily",
  monitoringCadenceLabel = "Controllo giornaliero",
  automationStatus = "active",
  automationStatusLabel = "Controllo automatico previsto",
  updatePolicy,
}) {
  return {
    id,
    theme_id: themeId,
    label,
    source,
    source_url: sourceUrl,
    ...(sourceLinks ? { source_links: sourceLinks } : {}),
    latest_observation: latestObservation,
    latest_observation_label: latestObservationLabel,
    latest_observation_note: latestObservationNote,
    source_modified_at: sourceModifiedAt,
    materialised_at: materialisedAt,
    cadence: sourceCadence,
    cadence_label: sourceCadenceLabel,
    source_cadence: sourceCadence,
    source_cadence_label: sourceCadenceLabel,
    monitoring_cadence: monitoringCadence,
    monitoring_cadence_label: monitoringCadenceLabel,
    automation_status: automationStatus,
    automation_status_label: automationStatusLabel,
    update_policy: updatePolicy,
  };
}

function formatObservation(value) {
  const match = String(value ?? "").match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
  if (!match) return String(value ?? "");

  const [, year, month, day] = match;
  const monthNames = [
    "gen",
    "feb",
    "mar",
    "apr",
    "mag",
    "giu",
    "lug",
    "ago",
    "set",
    "ott",
    "nov",
    "dic",
  ];
  const monthLabel = monthNames[Number(month) - 1] ?? month;
  return day ? `${Number(day)} ${monthLabel} ${year}` : `${monthLabel} ${year}`;
}

async function readJson(fileName) {
  return JSON.parse(await readFile(path.join(GENERATED_DIR, fileName), "utf8"));
}

async function readRepoJson(relativePath) {
  return JSON.parse(await readFile(path.join(REPO_ROOT, relativePath), "utf8"));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
