import { type CSSProperties, useMemo, useRef, useState } from "react";
import {
  LAMEZIA_CLIMATE_DATA,
  LAMEZIA_CLIMATE_DATA_URL,
  LAMEZIA_CLIMATE_LATEST_YEAR,
  LAMEZIA_CLIMATE_YEARS,
  getLameziaClimateAnnualMetrics,
  getLameziaClimateRecordsForYear,
  type LameziaClimateDailyRecord,
} from "@/data/lameziaClimate";
import { PrecipitationSeries } from "./PrecipitationSeries";
import { count, decimal, delta, Figures, Night, percent, Source, YearSelect } from "./sheet/parts";
import { useWidth } from "./sheet/useWidth";

const formatNumber = new Intl.NumberFormat("it-IT", { useGrouping: "always", maximumFractionDigits: 1 });
const dayFormat = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", timeZone: "UTC" });
const formatDay = (date: string) => dayFormat.format(new Date(`${date.slice(0, 10)}T12:00:00Z`));
const celsius = (value: number | null) => (value === null ? "n.d." : `${decimal(value)} °C`);
const signedCelsius = (value: number | null) => (value === null ? "n.d." : `${delta(value)} °C`);
const millimetres = (value: number | null) => (value === null ? "n.d." : `${decimal(value)} mm`);

const ARPACAL_AUTUMN_2026 =
  "https://www.arpacal.it/be-arpacal/wp-content/uploads/2025/08/Rapporto-ARPACAL-anomalie-pioggia-temperatura-autunno-2026_def.pdf#page=3";
const OCTOBER_CASE_YEAR = 2026;
const formatRainChange = new Intl.NumberFormat("it-IT", {
  useGrouping: "always",
  style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero",
});

function octoberGridRainfall() {
  const values = new Map<string, number>();
  for (const { date, year, month, precipitation } of LAMEZIA_CLIMATE_DATA.daily) {
    if (month !== 10 || (year !== OCTOBER_CASE_YEAR && (year < 1991 || year > 2020))) continue;
    if (precipitation === null || !Number.isFinite(precipitation) || precipitation < 0 || values.has(date)) return null;
    values.set(date, precipitation);
  }
  function monthlyTotal(year: number) {
    let total = 0;
    for (let day = 1; day <= 31; day++) {
      const rain = values.get(`${year}-10-${String(day).padStart(2, "0")}`);
      if (rain === undefined) return null;
      total += rain;
    }
    return total;
  }
  const actual = monthlyTotal(OCTOBER_CASE_YEAR);
  let cumulativeBaseline = 0;
  for (let year = 1991; year <= 2020; year++) {
    const total = monthlyTotal(year);
    if (total === null) return null;
    cumulativeBaseline += total;
  }
  const normal = cumulativeBaseline / 30;
  return actual !== null && normal > 0 ? { actual, normal } : null;
}

function OctoberRainfallContext() {
  const result = useMemo(octoberGridRainfall, []);
  if (!result) return null;
  const { actual, normal } = result;
  return (
    <section aria-labelledby="clima-ottobre-2026" className="ds-part">
      <h2 id="clima-ottobre-2026">Pioggia · ottobre 2026</h2>
      <p>
        Rispetto al 1991–2020: <strong className="text-foreground">Lamezia su griglia {formatRainChange.format(actual / normal - 1)}</strong>
        {" "}({formatNumber.format(actual)} mm contro {formatNumber.format(normal)} mm);
        {" "}<strong className="text-foreground">Calabria −8%</strong> nella media di ARPACAL.
        {" "}La griglia non è una misura di stazione.
      </p>
      <div className="ds-links">
        <a className="ds-link" href={LAMEZIA_CLIMATE_DATA_URL} download>Scarica la serie su griglia</a>
        <a className="ds-link" href={ARPACAL_AUTUMN_2026}>Rapporto ARPACAL</a>
      </div>
    </section>
  );
}

export function ClimateTerritoryDatasetCard() {
  const [year, setYear] = useState(LAMEZIA_CLIMATE_LATEST_YEAR);
  const records = useMemo(() => getLameziaClimateRecordsForYear(year), [year]);
  const summary = useMemo(() => summarizeAnomalies(records), [records]);
  const annual = getLameziaClimateAnnualMetrics(year);
  const { metadata } = LAMEZIA_CLIMATE_DATA;
  const latest = records.at(-1) ?? null;
  const expectedDays = climateYearDays(year);
  const partial = records.length < expectedDays;
  const current = year === Number(metadata.latest_complete_date.slice(0, 4));
  const forecastStart = metadata.source_recent_fetch_start_date;
  const fromForecast = current && Boolean(metadata.source_recent_url) &&
    typeof forecastStart === "string" && forecastStart <= metadata.latest_complete_date;
  const classes = [
    { label: "Più freschi", days: summary.coolDays, tone: "var(--ds-cool)" },
    { label: "Vicini alla normale", days: summary.nearNormalDays, tone: "hsl(var(--muted-foreground) / .35)" },
    { label: "Più caldi", days: summary.warmDays, tone: "var(--ds-warm)" },
  ];

  return (
    <>
      <div id="clima-territorio">
        <Night
          caption={`${year}${partial ? " · periodo parziale" : ""} rispetto al 1991–2020`}
          control={
            <YearSelect label="Anno del dataset climatico" years={LAMEZIA_CLIMATE_YEARS} value={year} onChange={setYear} />
          }
          value={signedCelsius(annual?.meanAnomalyTMean ?? null)}
          aside={`${count(summary.positiveDays)} giorni su ${count(summary.validDays)} sopra la normale`}
          legend={[
            { label: "Più caldo della normale", tone: "var(--ds-heat)" },
            { label: "Più fresco", tone: "var(--ds-ice)" },
            { label: "Temperatura media", tone: "var(--ds-ink)", line: "solid" },
            { label: "Normale 1991–2020", tone: "var(--ds-sun)", line: "dash" },
          ]}
          note={fromForecast
            ? "L’ultimo giorno disponibile proviene da Open-Meteo Forecast: è un dato su griglia, non una misura di stazione."
            : "Dati su griglia, non misure di stazione."}
        >
          {latest && (
            <section aria-labelledby="clima-ultimo-dato" className="ds-day">
              <h2 id="clima-ultimo-dato">{current ? "Ultimo giorno completo" : "Ultimo dato dell’anno selezionato"}</h2>
              <time dateTime={latest.date}>{formatDay(latest.date)}</time>
              <dl>
                <div><dt>Temperatura media</dt><dd>{celsius(latest.tMean)}</dd></div>
                <div><dt>Pioggia</dt><dd>{millimetres(latest.precipitation)}</dd></div>
                <div><dt>Rispetto alla normale</dt><dd>{signedCelsius(latest.anomalyTMean)}</dd></div>
              </dl>
            </section>
          )}
          <ClimateChart records={records} year={year} summary={summary} />
        </Night>
      </div>

      <section className="ds-part" aria-labelledby="climate-year">
        <h2 id="climate-year">Il {year} in numeri</h2>
        {partial && (
          <p className="mt-2 text-sm">{count(records.length)} di {count(expectedDays)} giorni disponibili · periodo parziale</p>
        )}
        <Figures items={[
          { label: "Notti tropicali", value: count(annual?.tropicalNights), detail: "Mai sotto i 20 °C" },
          { label: "Giorni oltre 30 °C", value: count(annual?.warmDaysOver30C) },
          { label: "Di fila sopra la normale", value: `${count(summary.longestWarmRun)} giorni` },
          { label: "Lo scarto più caldo", value: signedCelsius(summary.strongestWarm?.anomalyTMean ?? null),
            detail: summary.strongestWarm && formatDay(summary.strongestWarm.date) },
          { label: "Lo scarto più fresco", value: signedCelsius(summary.strongestCold?.anomalyTMean ?? null),
            detail: summary.strongestCold && formatDay(summary.strongestCold.date) },
        ]} />
        <h3 className="mt-5 text-sm font-semibold">Quanti giorni fuori dalla normale</h3>
        <div className="ds-share-bar mt-2" aria-hidden="true">
          {classes.map((item) => item.days > 0 && (
            <i key={item.label} style={{ flex: item.days, "--tone": item.tone } as CSSProperties} />
          ))}
        </div>
        <ul className="ds-key" data-light>
          {classes.map((item) => (
            <li key={item.label}>
              <i style={{ "--tone": item.tone } as CSSProperties} />
              {item.label}: {count(item.days)} ({percent((100 * item.days) / (summary.validDays || 1))})
            </li>
          ))}
        </ul>
        <p className="mt-2">Fuori dalla normale: oltre un grado in più o in meno.</p>
      </section>

      <PrecipitationSeries key={year} records={LAMEZIA_CLIMATE_DATA.daily} year={year} />
      {year === OCTOBER_CASE_YEAR && <OctoberRainfallContext />}

      <Source id="lamezia-climate-daily"
        from={[{ label: "Open-Meteo, archivio ERA5 e Forecast", url: metadata.source_documentation_url ?? metadata.source_url }]}
        licence={{ label: "CC BY 4.0", url: "https://open-meteo.com/en/license" }}
      >
        <p>{metadata.caveat}</p>
      </Source>
    </>
  );
}

export function climateYearDays(year: number) {
  return new Date(Date.UTC(year, 2, 0)).getUTCDate() === 29 ? 366 : 365;
}

const MONTHS = ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"];

/** Sopra lo scarto dalla normale, sotto la temperatura. Largo quanto la pagina, mai tagliato. */
function ClimateChart({ records, year, summary }: {
  records: LameziaClimateDailyRecord[];
  year: number;
  summary: ClimateAnomalySummary;
}) {
  const box = useRef<HTMLDivElement>(null);
  const width = useWidth(box, 960);
  const left = 44, right = 8;
  const upper = { top: 24, height: 130 }, lower = { top: 214, height: 140 };
  const days = climateYearDays(year);
  const x = (day: number) => left + ((day - 1) / (days - 1)) * (width - left - right);

  const reach = Math.max(4, Math.ceil(records.reduce((max, { anomalyTMean }) =>
    anomalyTMean === null ? max : Math.max(max, Math.abs(anomalyTMean)), 0)));
  const yAnomaly = (value: number) => upper.top + ((reach - value) / (2 * reach)) * upper.height;
  const temperatures = records.flatMap(({ tMean, normalTMean, normalRange }) =>
    [tMean, normalTMean, normalRange.p10, normalRange.p90]).filter((value): value is number => Number.isFinite(value));
  const coldest = Math.floor(Math.min(...temperatures) / 5) * 5, hottest = Math.ceil(Math.max(...temperatures) / 5) * 5;
  const yTemperature = (value: number) => lower.top + ((hottest - value) / (hottest - coldest || 1)) * lower.height;

  const path = (value: (record: LameziaClimateDailyRecord) => number | null, y: (value: number) => number) =>
    records.flatMap((record) => {
      const found = value(record);
      return found === null || !Number.isFinite(found) ? [] : [`${x(record.dayOfYear).toFixed(1)} ${y(found).toFixed(1)}`];
    });
  const band = [
    ...path(({ normalRange }) => normalRange.p90, yTemperature),
    ...path(({ normalRange }) => normalRange.p10, yTemperature).reverse(),
  ];
  const stripe = Math.max(1, ((width - left - right) / days) * 0.85);
  const ticks = MONTHS.map((label, index) => ({
    label, day: Math.floor((Date.UTC(year, index, 1) - Date.UTC(year, 0, 1)) / 86_400_000) + 1,
  }));

  return (
    <div ref={box} className="ds-climate">
      <svg viewBox={`0 0 ${width} 382`} width={width} height="382" role="img"
        aria-labelledby="climate-chart-title" aria-describedby="climate-chart-desc">
        <title id="climate-chart-title">Grafico delle anomalie climatiche giornaliere di Lamezia Terme</title>
        <desc id="climate-chart-desc">
          Anno {year}: sopra, lo scarto di ogni giorno dalla normale 1991–2020; sotto, la temperatura
          media con la normale e la fascia in cui cade di solito.
        </desc>
        <text className="ds-chart-title" x={left} y="12">Scarto dalla normale</text>
        <text className="ds-chart-title" x={left} y={lower.top - 14}>Temperatura media del giorno</text>
        {[reach, Math.round(reach / 2), 0, -Math.round(reach / 2), -reach].map((value) => (
          <g key={value}>
            <line x1={left} x2={width - right} y1={yAnomaly(value)} y2={yAnomaly(value)} data-zero={value === 0 || undefined} />
            <text x={left - 7} y={yAnomaly(value) + 4} textAnchor="end">{value > 0 ? "+" : ""}{value}°</text>
          </g>
        ))}
        {records.map(({ date, dayOfYear, anomalyTMean }) => anomalyTMean !== null && (
          <rect key={date} x={x(dayOfYear) - stripe / 2} width={stripe}
            y={Math.min(yAnomaly(anomalyTMean), yAnomaly(0))}
            height={Math.max(1, Math.abs(yAnomaly(anomalyTMean) - yAnomaly(0)))}
            fill={anomalyTMean >= 0 ? "var(--ds-heat)" : "var(--ds-ice)"} />
        ))}
        {[summary.strongestWarm, summary.strongestCold].map((record) => {
          if (!record || record.anomalyTMean === null) return null;
          const at = x(record.dayOfYear), end = at > width - 90;
          return (
            <text key={record.date} className="ds-chart-peak" x={at + (end ? -5 : 5)}
              y={yAnomaly(record.anomalyTMean) + (record.anomalyTMean > 0 ? 4 : 8)} textAnchor={end ? "end" : "start"}>
              {signedCelsius(record.anomalyTMean)}
            </text>
          );
        })}
        {Array.from({ length: (hottest - coldest) / 5 + 1 }, (_, index) => coldest + index * 5)
          .filter((value) => value % 10 === 0).map((value) => (
            <g key={value}>
              <line x1={left} x2={width - right} y1={yTemperature(value)} y2={yTemperature(value)} />
              <text x={left - 7} y={yTemperature(value) + 4} textAnchor="end">{value}°</text>
            </g>
          ))}
        {band.length > 0 && <path d={`M${band.join("L")}Z`} fill="var(--ds-sun)" opacity=".2" />}
        <path d={`M${path((record) => record.tMean, yTemperature).join("L")}`} fill="none" stroke="var(--ds-ink)" strokeWidth="1.6" strokeLinejoin="round" />
        <path d={`M${path((record) => record.normalTMean, yTemperature).join("L")}`} fill="none" stroke="var(--ds-sun)" strokeWidth="2" strokeDasharray="5 4" />
        {ticks.map((tick, index) => (width >= 560 || index % 2 === 0) && (
          <text key={tick.label} x={x(tick.day)} y="376">{tick.label}</text>
        ))}
      </svg>
    </div>
  );
}

interface ClimateAnomalySummary {
  validDays: number;
  positiveDays: number;
  negativeDays: number;
  coolDays: number;
  nearNormalDays: number;
  warmDays: number;
  longestWarmRun: number;
  warmShare: number | null;
  strongestWarm: LameziaClimateDailyRecord | null;
  strongestCold: LameziaClimateDailyRecord | null;
}

function summarizeAnomalies(
  records: LameziaClimateDailyRecord[],
): ClimateAnomalySummary {
  const validRecords = records.filter((record) =>
    Number.isFinite(record.anomalyTMean),
  );
  let strongestWarm: LameziaClimateDailyRecord | null = null;
  let strongestCold: LameziaClimateDailyRecord | null = null;
  let positiveDays = 0;
  let negativeDays = 0;
  let coolDays = 0;
  let nearNormalDays = 0;
  let warmDays = 0;
  let currentWarmRun = 0;
  let longestWarmRun = 0;

  for (const record of validRecords) {
    const anomaly = record.anomalyTMean as number;
    if (anomaly > 0) {
      positiveDays += 1;
      currentWarmRun += 1;
      longestWarmRun = Math.max(longestWarmRun, currentWarmRun);
      if (
        !strongestWarm ||
        anomaly > (strongestWarm.anomalyTMean as number)
      ) {
        strongestWarm = record;
      }
    } else if (anomaly < 0) {
      negativeDays += 1;
      currentWarmRun = 0;
      if (
        !strongestCold ||
        anomaly < (strongestCold.anomalyTMean as number)
      ) {
        strongestCold = record;
      }
    } else {
      currentWarmRun = 0;
    }

    if (anomaly < -1) {
      coolDays += 1;
    } else if (anomaly > 1) {
      warmDays += 1;
    } else {
      nearNormalDays += 1;
    }
  }

  return {
    validDays: validRecords.length,
    positiveDays,
    negativeDays,
    coolDays,
    nearNormalDays,
    warmDays,
    longestWarmRun,
    warmShare:
      validRecords.length === 0 ? null : positiveDays / validRecords.length,
    strongestWarm,
    strongestCold,
  };
}
