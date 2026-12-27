import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  BASELINE_PERIOD_LABEL,
  CLIMATE_DATA_CAVEAT,
  DEFAULT_CLIMATE_UPDATE_TIMEZONE,
  DEFAULT_BASELINE_PERIOD,
  buildAnnualClimateMetrics,
  buildClimateNormals,
  enrichClimateDailyRecords,
  getLatestCompleteLocalDate,
} from "./climate/lameziaClimateCore.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const outputPath = path.join(
  repoRoot,
  "artifacts/lamezia-trasparente/src/data/generated/lameziaClimateDaily.json",
);
const metadataOutputPath = path.join(
  repoRoot,
  "artifacts/lamezia-trasparente/src/data/generated/lameziaClimateDaily.metadata.json",
);

const OPEN_METEO_ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive";
const OPEN_METEO_RECENT_URL = "https://api.open-meteo.com/v1/forecast";
const OPEN_METEO_DOCS_URL =
  "https://open-meteo.com/en/docs/historical-weather-api";
const OPEN_METEO_RECENT_DOCS_URL = "https://open-meteo.com/en/docs";
const OPEN_METEO_TERMS_URL = "https://open-meteo.com/en/terms";
const OPEN_METEO_MODEL = "era5_seamless";
const DATA_LAG_DAYS = Number.parseInt(
  process.env.LAMEZIA_CLIMATE_LAG_DAYS ?? "1",
  10,
);
if (!Number.isInteger(DATA_LAG_DAYS) || DATA_LAG_DAYS < 0) {
  throw new Error(`Invalid LAMEZIA_CLIMATE_LAG_DAYS: ${DATA_LAG_DAYS}`);
}

const COORDINATES = {
  name: "Lamezia Terme",
  latitude: 38.9629,
  longitude: 16.3092,
  timezone: DEFAULT_CLIMATE_UPDATE_TIMEZONE,
};
const UPDATE_POLICY =
  "Aggiornamento giornaliero pianificato (Europe/Rome): la pipeline cerca il giorno precedente e confronta una finestra recente con ERA5-Seamless quando disponibile. Pubblica solo nuovi dati completi o correzioni verificate.";
const HISTORICAL_DELAY_FROM_TARGET_DAYS = 5;
const RECONCILE_DAYS = 6;

const dailyVariables = [
  "temperature_2m_mean",
  "temperature_2m_min",
  "temperature_2m_max",
  "precipitation_sum",
];

const startDate =
  process.env.LAMEZIA_CLIMATE_START_DATE ??
  `${DEFAULT_BASELINE_PERIOD.startYear}-01-01`;
const requestedEndDate =
  process.env.LAMEZIA_CLIMATE_END_DATE ??
  getLatestCompleteLocalDate(new Date(), {
    timeZone: COORDINATES.timezone,
    lagDays: DATA_LAG_DAYS,
  });

const sourceUrl = buildOpenMeteoUrl(startDate, requestedEndDate);
const existingDataset = await readExistingDataset(outputPath);
const existingRecords = Array.isArray(existingDataset?.daily)
  ? existingDataset.daily.map(toRawRecordFromExisting).filter(isCompleteRawRecord)
      .sort((a, b) => a.date.localeCompare(b.date))
  : [];
const canUseExistingRecords =
  process.env.LAMEZIA_CLIMATE_FULL_REFRESH !== "1" &&
  existingRecords.length > 0 &&
  existingRecords[0].date <= startDate;
const baseRecords = canUseExistingRecords
  ? existingRecords.filter(
      (record) => record.date >= startDate && record.date <= requestedEndDate,
    )
  : [];
const latestBaseDate = baseRecords[baseRecords.length - 1]?.date ?? null;
const fetchStartDate =
  canUseExistingRecords && latestBaseDate
    ? nextIsoDate(latestBaseDate)
    : startDate;
const chunks =
  fetchStartDate <= requestedEndDate
    ? buildMonthChunks(fetchStartDate, requestedEndDate)
    : [];
const existingCoversRequest = canUseExistingRecords &&
  latestBaseDate === requestedEndDate &&
  baseRecords[0]?.date === startDate && baseRecords.length === existingDataset.daily.length;
if (existingCoversRequest) {
  const prior = await readExistingDataset(metadataOutputPath);
  const original = existingDataset.metadata;
  if (!baseRecords.every((record, i) => i === 0 || record.date === nextIsoDate(baseRecords[i - 1].date)) ||
      prior?.schema_version !== 1 || prior.dataset_id !== "lamezia-climate-daily" ||
      original?.latest_complete_date !== requestedEndDate ||
      prior.latest_data_point !== requestedEndDate || prior.record_count !== baseRecords.length ||
      !Number.isFinite(Date.parse(original.generated_at)) || prior.generated_at !== original.generated_at ||
      prior.source_url !== original.source_url) {
    throw new Error("Existing climate snapshot or metadata is inconsistent; preserve it and verify before rebuilding.");
  }
}

const fetchStats = { archiveRequests: 0, recentRequests: 0 };
const archiveMatureThrough = shiftIsoDate(requestedEndDate, -HISTORICAL_DELAY_FROM_TARGET_DAYS);
const reconcileEnd = latestBaseDate && latestBaseDate < archiveMatureThrough ? latestBaseDate : archiveMatureThrough;
const windowStart = shiftIsoDate(archiveMatureThrough, 1 - RECONCILE_DAYS);
const reconcileStart = windowStart >= startDate ? windowStart : startDate;
const reconcileDates = baseRecords.filter(({ date }) => date >= reconcileStart && date <= reconcileEnd);
let reconcileUrl = null;
let reconciled = [];
if (reconcileDates.length && reconcileDates.every(({ date }, i) => i === 0 || date === nextIsoDate(reconcileDates[i - 1].date))) {
  // At most one extra API request. This is independent of the recent-data
  // request: an unavailable or incomplete reanalysis never deletes records.
  const url = buildOpenMeteoUrl(reconcileDates[0].date, reconcileDates.at(-1).date);
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(12_000) });
    if (!response.ok) throw new Error("Archive reconciliation response unavailable");
    fetchStats.archiveRequests += 1;
    const candidate = toDailyRecords((await response.json()).daily);
    if (candidate.length !== reconcileDates.length ||
        candidate.some((row, i) => row.date !== reconcileDates[i].date)) {
      throw new Error("Archive reconciliation range not complete");
    }
    reconcileUrl = url;
    reconciled = candidate.filter((row, i) => {
      const was = reconcileDates[i];
      return row.tMean !== was.tMean || row.tMin !== was.tMin ||
        row.tMax !== was.tMax || row.precipitation !== was.precipitation;
    });
  } catch {
    console.warn("Mature ERA5 reconciliation not verified; kept the existing values for that window.");
  }
}

if (existingCoversRequest && reconciled.length === 0) {
  console.log(reconcileDates.length
    ? `Climate snapshot already covers ${requestedEndDate}; no verified data change; files retained unchanged.`
    : `Climate snapshot already covers ${requestedEndDate}; retained unchanged without contacting the source.`);
  process.exit(0);
}

const fetchedRecords = [];

for (const chunk of chunks) {
  fetchedRecords.push(
    ...(await fetchDailyRecordsForRange(chunk.start, chunk.end, fetchStats)),
  );
}

const archiveRecords = mergeDailyRecords(baseRecords, reconciled, fetchedRecords);
const latestAfterHistoricalFetch =
  archiveRecords[archiveRecords.length - 1]?.date ?? null;
const recentFetchStartDate =
  latestAfterHistoricalFetch && latestAfterHistoricalFetch < requestedEndDate
    ? nextIsoDate(latestAfterHistoricalFetch)
    : null;
const recentSourceUrl = recentFetchStartDate
  ? buildOpenMeteoRecentUrl(recentFetchStartDate, requestedEndDate)
  : null;
const recentRecords = recentFetchStartDate
  ? await fetchRecentDailyRecordsForRange(
      recentFetchStartDate,
      requestedEndDate,
      fetchStats,
    )
  : [];

const rawRecords = mergeDailyRecords(archiveRecords, recentRecords);
// Neither a partial source response nor merging around a missing day is a
// refresh. Leave both existing files untouched rather than restamp them.
if (rawRecords[0]?.date !== startDate || rawRecords.at(-1)?.date !== requestedEndDate ||
    !rawRecords.every((row, i) => i === 0 || row.date === nextIsoDate(rawRecords[i - 1].date))) {
  throw new Error(
    `Climate snapshot incomplete for ${startDate} through ${requestedEndDate}; existing files retained unchanged.`,
  );
}

const normals = buildClimateNormals(rawRecords);
const daily = enrichClimateDailyRecords(rawRecords, normals);
const annual = buildAnnualClimateMetrics(daily);
const latestCompleteDate = daily[daily.length - 1]?.date ?? requestedEndDate;
const previousLatest = existingDataset?.metadata?.latest_complete_date;
const preservesLatestForecast = canUseExistingRecords && latestCompleteDate === previousLatest &&
  !reconciled.some(({ date }) => date === latestCompleteDate) &&
  !fetchedRecords.some(({ date }) => date === latestCompleteDate);

const generated = {
  schema_version: 1,
  metadata: {
    source:
      "Open-Meteo Historical Weather API (ERA5 seamless) e Open-Meteo past-days per aggiornamento recente",
    source_url: sourceUrl,
    source_recent_url: recentSourceUrl ?? (preservesLatestForecast ? existingDataset.metadata.source_recent_url ?? null : null),
    ...(reconcileUrl && reconciled.length ? {
      source_reconciliation_url: reconcileUrl,
      source_reconciliation_start_date: reconcileDates[0].date,
      source_reconciliation_end_date: reconcileDates.at(-1).date,
      source_reconciliation_changed_dates: reconciled.map(({ date }) => date),
    } : {}),
    source_documentation_url: OPEN_METEO_DOCS_URL,
    source_recent_documentation_url: OPEN_METEO_RECENT_DOCS_URL,
    source_request_count:
      fetchStats.archiveRequests + fetchStats.recentRequests,
    source_archive_request_count: fetchStats.archiveRequests,
    source_recent_request_count: fetchStats.recentRequests,
    source_query_strategy:
      "La pipeline riusa il JSON statico esistente, confronta un massimo di sei giorni recenti con ERA5-Seamless già maturi, interroga l'API storica per i giorni mancanti e colma il tratto più recente con il parametro past-days della Forecast API quando ERA5-Seamless non ha ancora pubblicato il giorno precedente. Con LAMEZIA_CLIMATE_FULL_REFRESH=1 ricostruisce l'intera serie. Le richieste storiche sono mensili e vengono suddivise automaticamente se ricevono timeout o errori temporanei.",
    source_update_mode: canUseExistingRecords ? "incremental" : "full",
    source_fetch_start_date: chunks[0]?.start ?? null,
    source_recent_fetch_start_date: recentFetchStartDate ?? (preservesLatestForecast
      ? existingDataset.metadata.source_recent_fetch_start_date ?? null : null),
    requested_end_date: requestedEndDate,
    data_lag_days: DATA_LAG_DAYS,
    coordinates: COORDINATES,
    baseline_period: BASELINE_PERIOD_LABEL,
    generated_at: new Date().toISOString(),
    latest_complete_date: latestCompleteDate,
    update_policy: UPDATE_POLICY,
    licence_or_terms_note: `Dati recuperati da Open-Meteo; verificare i termini aggiornati su ${OPEN_METEO_TERMS_URL}.`,
    caveat: CLIMATE_DATA_CAVEAT,
    leap_day_policy:
      "Il 29 febbraio usa i valori disponibili nel periodo 1991–2020; se assenti, lo script interpola la normale tra 28 febbraio e 1 marzo.",
  },
  daily,
  annual,
};

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, stringifyClimateDataset(generated), "utf8");
await writeFile(
  metadataOutputPath,
  `${JSON.stringify(
    {
      schema_version: 1,
      dataset_id: "lamezia-climate-daily",
      source: generated.metadata.source,
      source_url: generated.metadata.source_url,
      generated_at: generated.metadata.generated_at,
      latest_data_point: generated.metadata.latest_complete_date,
      record_count: generated.daily.length,
      update_policy: generated.metadata.update_policy,
      caveat: generated.metadata.caveat,
      licence_or_terms_note: generated.metadata.licence_or_terms_note,
    },
    null,
    2,
  )}\n`,
  "utf8",
);

console.log(
  `Wrote ${daily.length} daily climate records through ${latestCompleteDate} to ${path.relative(
    repoRoot,
    outputPath,
  )}`,
);

function buildOpenMeteoUrl(start, end) {
  const url = new URL(OPEN_METEO_ARCHIVE_URL);
  url.searchParams.set("latitude", String(COORDINATES.latitude));
  url.searchParams.set("longitude", String(COORDINATES.longitude));
  url.searchParams.set("start_date", start);
  url.searchParams.set("end_date", end);
  url.searchParams.set("daily", dailyVariables.join(","));
  url.searchParams.set("timezone", COORDINATES.timezone);
  url.searchParams.set("temperature_unit", "celsius");
  url.searchParams.set("precipitation_unit", "mm");
  url.searchParams.set("models", OPEN_METEO_MODEL);
  return url.toString();
}

function buildOpenMeteoRecentUrl(start, end) {
  const url = new URL(OPEN_METEO_RECENT_URL);
  url.searchParams.set("latitude", String(COORDINATES.latitude));
  url.searchParams.set("longitude", String(COORDINATES.longitude));
  url.searchParams.set("start_date", start);
  url.searchParams.set("end_date", end);
  url.searchParams.set("daily", dailyVariables.join(","));
  url.searchParams.set("timezone", COORDINATES.timezone);
  url.searchParams.set("temperature_unit", "celsius");
  url.searchParams.set("precipitation_unit", "mm");
  return url.toString();
}

async function readExistingDataset(filePath) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
}

function toRawRecordFromExisting(record) {
  return {
    date: record.date,
    tMean: numericValue(record.tMean),
    tMin: numericValue(record.tMin),
    tMax: numericValue(record.tMax),
    precipitation: numericValue(record.precipitation),
  };
}

function isCompleteRawRecord(record) {
  return (
    typeof record.date === "string" &&
    Number.isFinite(record.tMin) &&
    Number.isFinite(record.tMean) &&
    Number.isFinite(record.tMax) &&
    record.tMin <= record.tMean &&
    record.tMean <= record.tMax &&
    Number.isFinite(record.precipitation) &&
    record.precipitation >= 0
  );
}

function mergeDailyRecords(...recordSets) {
  const byDate = new Map();
  for (const records of recordSets) {
    for (const record of records) {
      if (isCompleteRawRecord(record)) {
        byDate.set(record.date, record);
      }
    }
  }

  return Array.from(byDate.values()).sort((a, b) =>
    a.date.localeCompare(b.date),
  );
}

function shiftIsoDate(date, days) {
  const parsed = Date.parse(`${date}T00:00:00Z`);
  return new Date(parsed + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function nextIsoDate(date) {
  return shiftIsoDate(date, 1);
}

function buildMonthChunks(start, end) {
  const startDateParts = parseDateForChunks(start);
  const endDateParts = parseDateForChunks(end);
  const chunks = [];

  let year = startDateParts.year;
  let month = startDateParts.month;
  while (
    year < endDateParts.year ||
    (year === endDateParts.year && month <= endDateParts.month)
  ) {
    const monthStart = `${year}-${String(month).padStart(2, "0")}-01`;
    const monthEnd = lastDayOfMonth(year, month);
    const chunkStart =
      year === startDateParts.year && month === startDateParts.month
        ? start
        : monthStart;
    const chunkEnd =
      year === endDateParts.year && month === endDateParts.month
        ? end
        : monthEnd;
    chunks.push({ start: chunkStart, end: chunkEnd });

    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }

  return chunks;
}

function parseDateForChunks(date) {
  return {
    year: Number(date.slice(0, 4)),
    month: Number(date.slice(5, 7)),
  };
}

function lastDayOfMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
}

async function fetchOpenMeteoJson(url) {
  let lastError = null;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "Lamezia-Trasparente-Monitor climate data builder",
        },
      });
      const text = await response.text();

      if (!response.ok) {
        throw new Error(
          `Open-Meteo request failed for ${url}: ${response.status} ${response.statusText} ${text.slice(
            0,
            200,
          )}`,
        );
      }

      try {
        return JSON.parse(text);
      } catch (error) {
        throw new Error(
          `Open-Meteo returned non-JSON content for ${url}: ${text.slice(
            0,
            200,
          )}`,
          { cause: error },
        );
      }
    } catch (error) {
      lastError = error;
      if (attempt < 3) {
        await delay(500 * attempt);
      }
    }
  }

  throw lastError;
}

async function fetchDailyRecordsForRange(start, end, fetchStats) {
  const url = buildOpenMeteoUrl(start, end);

  try {
    const payload = await fetchOpenMeteoJson(url);
    fetchStats.archiveRequests += 1;
    return toDailyRecords(payload.daily);
  } catch (error) {
    if (start >= end) {
      throw error;
    }

    const [first, second] = splitDateRange(start, end);
    return [
      ...(await fetchDailyRecordsForRange(first.start, first.end, fetchStats)),
      ...(await fetchDailyRecordsForRange(
        second.start,
        second.end,
        fetchStats,
      )),
    ];
  }
}

async function fetchRecentDailyRecordsForRange(start, end, fetchStats) {
  const url = buildOpenMeteoRecentUrl(start, end);
  const payload = await fetchOpenMeteoJson(url);
  fetchStats.recentRequests += 1;
  return toDailyRecords(payload.daily);
}

function splitDateRange(start, end) {
  const startTime = Date.parse(`${start}T00:00:00Z`);
  const endTime = Date.parse(`${end}T00:00:00Z`);
  const midTime =
    startTime +
    Math.floor((endTime - startTime) / (2 * 24 * 60 * 60 * 1000)) *
      24 *
      60 *
      60 *
      1000;
  const firstEnd = new Date(midTime).toISOString().slice(0, 10);
  const secondStart = new Date(midTime + 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  return [
    { start, end: firstEnd },
    { start: secondStart, end },
  ];
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toDailyRecords(daily) {
  if (!daily || !Array.isArray(daily.time)) {
    return [];
  }

  return daily.time
    .map((date, index) => ({
      date,
      tMean: numericValue(daily.temperature_2m_mean?.[index]),
      tMin: numericValue(daily.temperature_2m_min?.[index]),
      tMax: numericValue(daily.temperature_2m_max?.[index]),
      precipitation: numericValue(daily.precipitation_sum?.[index]),
    }))
    .filter(isCompleteRawRecord);
}

function numericValue(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function stringifyClimateDataset(dataset) {
  const metadataJson = JSON.stringify(dataset.metadata, null, 2)
    .split("\n")
    .map((line, index) => (index === 0 ? line : `  ${line}`))
    .join("\n");

  return [
    "{",
    `  "schema_version": ${dataset.schema_version},`,
    `  "metadata": ${metadataJson},`,
    `${stringifyCompactArray("daily", dataset.daily)},`,
    stringifyCompactArray("annual", dataset.annual),
    "}",
    "",
  ].join("\n");
}

function stringifyCompactArray(name, records) {
  if (records.length === 0) {
    return `  "${name}": []`;
  }

  return [
    `  "${name}": [`,
    records.map((record) => `    ${JSON.stringify(record)}`).join(",\n"),
    "  ]",
  ].join("\n");
}
