import { useMemo, useState, type ReactNode } from "react";
import {
  Activity,
  BarChart3,
  Database,
  Download,
  Globe2,
  Package,
  Plane,
  TrendingUp,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  LAMEZIA_AIR_TRAFFIC_DATA,
  LAMEZIA_AIR_TRAFFIC_LATEST_YEAR,
  LAMEZIA_AIR_TRAFFIC_YEARS,
  getLameziaAirTrafficAnnualMetrics,
  getLameziaAirTrafficRecordsForYear,
  getLameziaAirTrafficYearComparison,
  type LameziaAirTrafficAnnualMetrics,
  type LameziaAirTrafficMonthlyRecord,
  type LameziaAirTrafficYearComparison,
} from "@/data/lameziaAirTraffic";
import { LAMEZIA_AIR_TRAFFIC_DOWNLOAD_PATH } from "@/data/lameziaAirTrafficDownloadPath";

type AirTrafficView = "grafico" | "tabella";

const CHART_WIDTH = 1040;
const CHART_HEIGHT = 340;
const PLOT = { left: 74, right: 34, top: 34, bottom: 64 };
const MONTH_LABELS = [
  "Gen",
  "Feb",
  "Mar",
  "Apr",
  "Mag",
  "Giu",
  "Lug",
  "Ago",
  "Set",
  "Ott",
  "Nov",
  "Dic",
];

const numberFormat = new Intl.NumberFormat("it-IT");
const compactNumberFormat = new Intl.NumberFormat("it-IT", {
  maximumFractionDigits: 1,
  notation: "compact",
});
const decimalFormat = new Intl.NumberFormat("it-IT", {
  maximumFractionDigits: 1,
});

export function AirTrafficDatasetCard() {
  const [selectedYear, setSelectedYear] = useState(
    LAMEZIA_AIR_TRAFFIC_LATEST_YEAR,
  );
  const isMobile = useIsMobile();
  const [preferredView, setPreferredView] = useState<AirTrafficView | null>(
    null,
  );
  const view = preferredView ?? (isMobile ? "tabella" : "grafico");
  const records = useMemo(
    () => getLameziaAirTrafficRecordsForYear(selectedYear),
    [selectedYear],
  );
  const previousYearRecords = useMemo(
    () => getLameziaAirTrafficRecordsForYear(selectedYear - 1),
    [selectedYear],
  );
  const yearComparison = useMemo(
    () => getLameziaAirTrafficYearComparison(selectedYear),
    [selectedYear],
  );
  const annualMetrics = getLameziaAirTrafficAnnualMetrics(selectedYear);
  const metadata = LAMEZIA_AIR_TRAFFIC_DATA.metadata;
  const latestAvailableYear = Number(
    metadata.latest_complete_month.slice(0, 4),
  );
  const isLatestYear = selectedYear === latestAvailableYear;
  const latestRecord = records[records.length - 1] ?? null;

  return (
    <section
      aria-labelledby="trasporto-aereo-title"
      className="mb-8 overflow-hidden rounded-xl border border-card-border bg-card shadow-sm"
      id="trasporto-aereo-lamezia"
    >
      <header className="border-b border-border p-4 sm:p-6">
        <p className="eyebrow text-primary">
          <Plane aria-hidden="true" className="h-3.5 w-3.5" />
          Mobilità e collegamenti
        </p>
        <h2
          className="mt-2 font-display text-xl font-bold text-foreground sm:text-2xl"
          id="trasporto-aereo-title"
        >
          Traffico aeroportuale mensile - Lamezia Terme
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Aeroporto di Lamezia Terme (SUF) · Serie da{" "}
          {formatMonth(metadata.first_month)}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-foreground">
            Dati fino a{" "}
            <time dateTime={metadata.latest_complete_month}>
              {formatMonth(metadata.latest_complete_month)}
            </time>
          </p>
          <Button asChild size="sm" variant="outline" className="min-h-10">
            <a
              href={`${import.meta.env.BASE_URL}${LAMEZIA_AIR_TRAFFIC_DOWNLOAD_PATH}`}
              download="lamezia-traffico-aeroportuale-mensile.json"
            >
              <Download aria-hidden="true" className="h-4 w-4" />
              Scarica JSON
            </a>
          </Button>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          <a
            className="font-medium text-primary underline underline-offset-2"
            href={metadata.source_url}
          >
            {metadata.source}
          </a>
          {" · "}
          <a
            className="font-medium text-primary underline underline-offset-2"
            href="https://www.enac.gov.it/aeroporti/statistiche/dashboarddatiditraffico/"
          >
            dashboard ufficiale ENAC
          </a>
          {" (serie distinta)"}
        </p>
      </header>

      <div className="p-4 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <label className="grid gap-1 text-sm font-medium text-foreground">
            <span>Anno</span>
            <select
              aria-label="Anno del dataset sul traffico aeroportuale"
              className="h-10 min-w-28 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm"
              onChange={(event) => setSelectedYear(Number(event.target.value))}
              value={selectedYear}
            >
              {LAMEZIA_AIR_TRAFFIC_YEARS.slice()
                .reverse()
                .map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
            </select>
          </label>
          <div
            className="flex gap-1"
            role="group"
            aria-label="Visualizzazione dei dati mensili"
          >
            <Button
              aria-pressed={view === "grafico"}
              className="min-h-10"
              onClick={() => setPreferredView("grafico")}
              size="sm"
              type="button"
              variant={view === "grafico" ? "default" : "outline"}
            >
              Grafico
            </Button>
            <Button
              aria-pressed={view === "tabella"}
              className="min-h-10"
              onClick={() => setPreferredView("tabella")}
              size="sm"
              type="button"
              variant={view === "tabella" ? "default" : "outline"}
            >
              Tabella
            </Button>
          </div>
        </div>

        {latestRecord ? (
          <AirTrafficPeriodSummary
            record={latestRecord}
            hasPreviousYear={previousYearRecords.some(
              (record) =>
                record.month_number === latestRecord.month_number &&
                record.passengers.total !== null,
            )}
          />
        ) : null}

        {view === "grafico" ? (
          <>
            <AirTrafficChart
              isLatestYear={isLatestYear}
              latestCompleteMonth={metadata.latest_complete_month}
              previousYearRecords={previousYearRecords}
              records={records}
              year={selectedYear}
            />
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {yearComparison
                ? "La linea tratteggiata confronta gli stessi mesi dell’anno precedente. I mesi mancanti non sono zeri."
                : `Il ${selectedYear} è il primo anno della serie: non c’è un confronto con l’anno precedente.`}
            </p>
          </>
        ) : (
          <AirTrafficMonthlyTable
            records={records}
            previousYearRecords={previousYearRecords}
            year={selectedYear}
          />
        )}

        <details className="mt-5 rounded-lg border border-border bg-muted/20 text-sm leading-6">
          <summary className="cursor-pointer px-4 py-3 font-semibold text-foreground">
            Dettagli del dataset
          </summary>
          <div className="border-t border-border p-4">
            <AirTrafficInsightBoard
              annualMetrics={annualMetrics}
              comparison={yearComparison}
              isLatestYear={isLatestYear}
              latestRecord={latestRecord}
              year={selectedYear}
            />
          </div>
        </details>
        <MethodDisclosure metadata={metadata} />
      </div>
    </section>
  );
}

function AirTrafficChart({
  records,
  year,
  latestCompleteMonth,
  isLatestYear,
  previousYearRecords,
}: {
  records: LameziaAirTrafficMonthlyRecord[];
  year: number;
  latestCompleteMonth: string;
  isLatestYear: boolean;
  previousYearRecords: LameziaAirTrafficMonthlyRecord[];
}) {
  const recordsByMonth = new Map(
    records.map((record) => [record.month_number, record]),
  );
  const availableMonths = new Set(recordsByMonth.keys());
  const comparablePreviousYearRecords = previousYearRecords.filter((record) =>
    availableMonths.has(record.month_number),
  );
  const previousRecordsByMonth = new Map(
    comparablePreviousYearRecords.map((record) => [
      record.month_number,
      record,
    ]),
  );
  const plotWidth = CHART_WIDTH - PLOT.left - PLOT.right;
  const plotHeight = CHART_HEIGHT - PLOT.top - PLOT.bottom;
  const maxPassengers = Math.max(
    1,
    ...records.map((record) => record.passengers.total ?? 0),
    ...comparablePreviousYearRecords.map(
      (record) => record.passengers.total ?? 0,
    ),
  );
  const yMax = Math.ceil(maxPassengers / 50_000) * 50_000;
  const yForValue = (value: number) =>
    PLOT.top + plotHeight - (value / yMax) * plotHeight;
  const xForMonth = (month: number) =>
    PLOT.left + ((month - 1) / 11) * plotWidth;
  const barWidth = 46;
  const gridValues = buildPassengerGrid(yMax);
  const comparisonPoints = comparablePreviousYearRecords
    .filter((record) => record.passengers.total !== null)
    .map((record) => ({
      month: record.month_number,
      x: xForMonth(record.month_number),
      y: yForValue(record.passengers.total ?? 0),
    }));
  const comparisonPath = comparisonPoints
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const hasPreviousYearComparison = comparisonPoints.length > 0;

  return (
    <div
      aria-label="Grafico mensile, scorribile orizzontalmente se necessario"
      className="mt-5 overflow-x-auto rounded-xl border border-border bg-background p-3 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
      role="region"
      tabIndex={0}
    >
      <svg
        aria-describedby="air-traffic-chart-desc"
        aria-labelledby="air-traffic-chart-title"
        className="block min-w-[820px] w-full"
        role="img"
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
      >
        <title id="air-traffic-chart-title">
          Grafico del traffico aeroportuale mensile di Lamezia Terme
        </title>
        <desc id="air-traffic-chart-desc">
          Anno {year}: barre mensili dei passeggeri totali con segmenti per
          traffico nazionale, internazionale e residuale.
          {hasPreviousYearComparison
            ? ` La linea tratteggiata mostra il totale dello stesso mese del ${year - 1}, limitato ai mesi disponibili nel ${year}.`
            : " Il confronto con l'anno precedente non e disponibile."}
          {isLatestYear
            ? " Il marker evidenzia l'ultimo mese completo disponibile."
            : ""}
        </desc>
        <rect
          fill="hsl(var(--background))"
          height={CHART_HEIGHT}
          width={CHART_WIDTH}
        />
        <text
          fill="hsl(var(--foreground))"
          fontSize="13"
          fontWeight="700"
          x={PLOT.left}
          y={24}
        >
          Passeggeri mensili dello scalo SUF
        </text>
        <text
          fill="hsl(var(--muted-foreground))"
          fontSize="12"
          textAnchor="end"
          x={CHART_WIDTH - PLOT.right}
          y={24}
        >
          {hasPreviousYearComparison
            ? `barre ${year} · linea ${year - 1}`
            : `barre ${year}`}
        </text>
        {gridValues.map((value) => (
          <g key={value}>
            <line
              stroke="hsl(var(--border))"
              strokeDasharray="4 5"
              strokeWidth="1"
              x1={PLOT.left}
              x2={CHART_WIDTH - PLOT.right}
              y1={yForValue(value)}
              y2={yForValue(value)}
            />
            <text
              fill="hsl(var(--muted-foreground))"
              fontSize="12"
              textAnchor="end"
              x={PLOT.left - 10}
              y={yForValue(value) + 4}
            >
              {compactNumberFormat.format(value)}
            </text>
          </g>
        ))}
        {hasPreviousYearComparison ? (
          <path
            d={comparisonPath}
            fill="none"
            pointerEvents="none"
            stroke="hsl(var(--foreground) / 0.58)"
            strokeDasharray="7 6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
          />
        ) : null}
        {MONTH_LABELS.map((label, index) => {
          const month = index + 1;
          const record = recordsByMonth.get(month);
          const previousRecord = previousRecordsByMonth.get(month);
          const x = xForMonth(month);
          const total = record?.passengers.total ?? 0;
          const national = record?.passengers.national ?? 0;
          const international = record?.passengers.international ?? 0;
          const other = Math.max(0, total - national - international);
          const nationalHeight = yForValue(0) - yForValue(national);
          const internationalHeight = yForValue(0) - yForValue(international);
          const otherHeight = yForValue(0) - yForValue(other);
          const baseY = PLOT.top + plotHeight;
          const isLatestMarker =
            isLatestYear && record?.month === latestCompleteMonth;
          const monthDescription = buildMonthComparisonDescription(
            record,
            previousRecord,
            label,
            year,
          );

          return (
            <g aria-label={monthDescription} key={label} role="group">
              <title>{monthDescription}</title>
              {record ? (
                <>
                  <rect
                    fill="hsl(var(--chart-1) / 0.88)"
                    height={nationalHeight}
                    rx="4"
                    width={barWidth}
                    x={x - barWidth / 2}
                    y={baseY - nationalHeight}
                  />
                  <rect
                    fill="hsl(var(--chart-2) / 0.88)"
                    height={internationalHeight}
                    rx="4"
                    width={barWidth}
                    x={x - barWidth / 2}
                    y={baseY - nationalHeight - internationalHeight}
                  />
                  {otherHeight > 0 ? (
                    <rect
                      fill="hsl(var(--muted-foreground) / 0.45)"
                      height={otherHeight}
                      rx="4"
                      width={barWidth}
                      x={x - barWidth / 2}
                      y={
                        baseY -
                        nationalHeight -
                        internationalHeight -
                        otherHeight
                      }
                    />
                  ) : null}
                  <text
                    fill="hsl(var(--foreground))"
                    fontSize="11"
                    fontWeight="700"
                    textAnchor="middle"
                    x={x}
                    y={
                      baseY -
                      nationalHeight -
                      internationalHeight -
                      otherHeight -
                      8
                    }
                  >
                    {compactNumberFormat.format(total)}
                  </text>
                </>
              ) : (
                <rect
                  fill="hsl(var(--muted) / 0.34)"
                  height={plotHeight}
                  rx="4"
                  width={barWidth}
                  x={x - barWidth / 2}
                  y={PLOT.top}
                />
              )}
              {isLatestMarker ? (
                <line
                  stroke="hsl(var(--brand))"
                  strokeDasharray="5 5"
                  strokeWidth="2"
                  x1={x}
                  x2={x}
                  y1={PLOT.top}
                  y2={baseY}
                />
              ) : null}
              <text
                fill="hsl(var(--muted-foreground))"
                fontSize="12"
                fontWeight="600"
                textAnchor="middle"
                x={x}
                y={CHART_HEIGHT - 28}
              >
                {label}
              </text>
            </g>
          );
        })}
        {comparisonPoints.map((point) => (
          <circle
            cx={point.x}
            cy={point.y}
            fill="hsl(var(--background))"
            key={point.month}
            pointerEvents="none"
            r="4"
            stroke="hsl(var(--foreground) / 0.68)"
            strokeWidth="2"
          />
        ))}
      </svg>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
        <LegendItem color="hsl(var(--chart-1))" label="Nazionali" />
        <LegendItem color="hsl(var(--chart-2))" label="Internazionali" />
        <LegendItem
          color="hsl(var(--muted-foreground) / 0.45)"
          label="Transiti diretti e altri"
        />
        {hasPreviousYearComparison ? (
          <LineLegendItem label={`Totale ${year - 1}`} />
        ) : (
          <span>Confronto con {year - 1} non disponibile</span>
        )}
        {isLatestYear ? (
          <span className="inline-flex items-center gap-2">
            <span className="h-4 border-l-2 border-dashed border-brand" />
            ultimo mese completo disponibile
          </span>
        ) : null}
      </div>
    </div>
  );
}

function AirTrafficInsightBoard({
  annualMetrics,
  comparison,
  latestRecord,
  isLatestYear,
  year,
}: {
  annualMetrics: LameziaAirTrafficAnnualMetrics | null;
  comparison: LameziaAirTrafficYearComparison | null;
  latestRecord: LameziaAirTrafficMonthlyRecord | null;
  isLatestYear: boolean;
  year: number;
}) {
  return (
    <div className="mt-5 grid gap-3 lg:grid-cols-6">
      <InsightItem
        className="lg:col-span-2"
        detail={formatMonthlyComparisonDetail(latestRecord, year - 1)}
        icon={<Users className="h-4 w-4" />}
        label={isLatestYear ? "Ultimo mese completo" : "Ultimo mese dell'anno"}
        tone={toneForValue(latestRecord?.passengers.total_yoy_pct ?? null)}
        value={formatInteger(latestRecord?.passengers.total ?? null)}
      />
      <InsightItem
        className="lg:col-span-2"
        detail={formatPeriodComparisonDetail(
          comparison?.months ?? annualMetrics?.months ?? null,
          comparison?.passengers_yoy_pct ?? null,
          year - 1,
        )}
        icon={<TrendingUp className="h-4 w-4" />}
        label={isLatestYear ? "Passeggeri da gennaio" : "Passeggeri annui"}
        tone={toneForValue(comparison?.passengers_yoy_pct ?? null)}
        value={formatInteger(annualMetrics?.passengers_total ?? null)}
      />
      <InsightItem
        className="lg:col-span-2"
        detail={formatInteger(
          annualMetrics?.international_passengers_total ?? null,
        )}
        icon={<Globe2 className="h-4 w-4" />}
        label="Quota internazionale"
        tone="cool"
        value={formatPercent(
          annualMetrics?.international_passenger_share ?? null,
        )}
      />
      <InsightItem
        className="lg:col-span-2"
        detail={formatPeriodComparisonDetail(
          comparison?.months ?? annualMetrics?.months ?? null,
          comparison?.movements_yoy_pct ?? null,
          year - 1,
        )}
        icon={<Activity className="h-4 w-4" />}
        label={isLatestYear ? "Movimenti da gennaio" : "Movimenti annui"}
        tone={toneForValue(comparison?.movements_yoy_pct ?? null)}
        value={formatInteger(annualMetrics?.movements_total ?? null)}
      />
      <InsightItem
        className="lg:col-span-2"
        detail={formatPeriodComparisonDetail(
          comparison?.months ?? annualMetrics?.months ?? null,
          comparison?.cargo_tons_yoy_pct ?? null,
          year - 1,
        )}
        icon={<Package className="h-4 w-4" />}
        label="Cargo cumulato"
        tone={toneForValue(comparison?.cargo_tons_yoy_pct ?? null)}
        value={formatTons(annualMetrics?.cargo_tons_total ?? null)}
      />
      <InsightItem
        className="lg:col-span-2"
        detail={formatInteger(annualMetrics?.busiest_month_passengers ?? null)}
        icon={<BarChart3 className="h-4 w-4" />}
        label="Mese piu trafficato"
        tone="warm"
        value={
          annualMetrics ? formatMonthShort(annualMetrics.busiest_month) : "n.d."
        }
      />
    </div>
  );
}

function AirTrafficPeriodSummary({
  record,
  hasPreviousYear,
}: {
  record: LameziaAirTrafficMonthlyRecord;
  hasPreviousYear: boolean;
}) {
  const cargo = record.cargo_tons.total;
  return (
    <section
      className="mt-4 rounded-lg border border-border bg-muted/20 p-3 sm:p-4"
      aria-label="Ultimo mese dell’anno selezionato"
      aria-describedby="airport-monthly-summary-source"
    >
      <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-sm font-semibold capitalize text-foreground">
          <time dateTime={record.month}>{formatMonth(record.month)}</time>
        </h3>
        <p id="airport-monthly-summary-source" className="text-xs text-muted-foreground">
          {LAMEZIA_AIR_TRAFFIC_DATA.metadata.source}
        </p>
      </div>
      <dl className="grid grid-cols-3 gap-2 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">Passeggeri totali</dt>
          <dd className="font-semibold tabular-nums">
            {formatInteger(record.passengers.total)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Movimenti totali</dt>
          <dd className="font-semibold tabular-nums">
            {formatInteger(record.movements.total)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Merci (t)</dt>
          <dd className="font-semibold tabular-nums">
            {cargo === null ? "n.d." : numberFormat.format(cargo)}
          </dd>
        </div>
      </dl>
      {hasPreviousYear && record.passengers.total_yoy_pct !== null && (
        <p className="mt-2 text-xs text-muted-foreground">
          Passeggeri: {formatSignedPercent(record.passengers.total_yoy_pct)}{" "}
          rispetto allo stesso mese del {record.year - 1}.
        </p>
      )}
    </section>
  );
}

function AirTrafficMonthlyTable({
  records,
  previousYearRecords,
  year,
}: {
  records: LameziaAirTrafficMonthlyRecord[];
  previousYearRecords: LameziaAirTrafficMonthlyRecord[];
  year: number;
}) {
  const comparableMonths = new Set(
    previousYearRecords
      .filter((row) => row.passengers.total !== null)
      .map((row) => row.month_number),
  );

  return (
    <div className="mt-4 overflow-hidden rounded-lg border border-border">
      <table className="w-full table-fixed text-xs sm:text-sm">
        <caption className="p-3 text-left font-semibold text-foreground">
          Passeggeri per mese · {year}
        </caption>
        <thead className="bg-muted/40">
          <tr>
            <th scope="col" className="px-2 py-2 text-left sm:px-3">
              Mese
            </th>
            <th scope="col" className="px-2 py-2 text-right sm:px-3">
              Passeggeri
            </th>
            <th scope="col" className="px-2 py-2 text-right sm:px-3">
              Var. vs {year - 1}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {records
            .slice()
            .reverse()
            .map((row) => (
              <tr key={row.month}>
                <th
                  scope="row"
                  className="px-2 py-2 text-left font-medium capitalize sm:px-3"
                >
                  <time dateTime={row.month}>
                    {formatMonthShort(row.month)}
                  </time>
                </th>
                <td className="px-2 py-2 text-right tabular-nums sm:px-3">
                  {formatInteger(row.passengers.total)}
                </td>
                <td className="px-2 py-2 text-right tabular-nums sm:px-3">
                  {formatSignedPercent(
                    comparableMonths.has(row.month_number)
                      ? row.passengers.total_yoy_pct
                      : null,
                  )}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
      <p className="border-t border-border p-3 text-xs leading-relaxed text-muted-foreground">
        La variazione confronta lo stesso mese dell’anno precedente. n.d. = dato
        non disponibile.
      </p>
    </div>
  );
}

function MethodDisclosure({
  metadata,
}: {
  metadata: typeof LAMEZIA_AIR_TRAFFIC_DATA.metadata;
}) {
  return (
    <details className="mt-5 rounded-lg border border-border bg-muted/20 text-sm leading-6">
      <summary className="cursor-pointer px-4 py-3 font-semibold text-foreground">
        Fonte, metodo e limiti del dato
      </summary>
      <div className="grid border-t border-border md:grid-cols-3 md:divide-x md:divide-border">
        <MethodBox title="Fonte">
          {metadata.source}. Ogni record deriva dal file Excel mensile scaricato
          dal portale pubblico Assaeroporti. Le statistiche ENAC sono una fonte
          distinta: non sono usate per prolungare il grafico Assaeroporti.
        </MethodBox>
        <MethodBox title="Metodo">
          La serie JSON riporta solo lo scalo {metadata.airport_name} a partire
          dai file ufficiali mensili. {metadata.update_policy} Il confronto
          allinea ogni mese con lo stesso mese dell'anno precedente e, per gli
          anni parziali, usa soltanto il periodo disponibile. La variazione
          mensile riprende il dato della fonte; i riepiloghi cumulati sono
          ricalcolati sui totali dei mesi allineati.
        </MethodBox>
        <MethodBox title="Limiti">{metadata.caveat} {metadata.licence_or_terms_note}</MethodBox>
      </div>
    </details>
  );
}

function InsightItem({
  className = "",
  icon,
  label,
  value,
  detail,
  tone,
}: {
  className?: string;
  icon: ReactNode;
  label: string;
  value: string;
  detail: string;
  tone: "warm" | "cool" | "neutral";
}) {
  const toneClasses = {
    cool: "bg-primary/10 text-primary ring-primary/20",
    neutral: "bg-muted text-muted-foreground ring-border",
    warm: "bg-brand/10 text-brand ring-brand/20",
  };

  return (
    <dl
      className={`rounded-lg border border-border bg-background p-4 shadow-sm ${className}`}
    >
      <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span
          className={`inline-flex h-7 w-7 items-center justify-center rounded-md ring-1 ${toneClasses[tone]}`}
        >
          {icon}
        </span>
        {label}
      </dt>
      <dd className="mt-2 text-2xl font-display font-bold tabular-nums text-foreground">
        {value}
      </dd>
      <dd className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</dd>
    </dl>
  );
}

function MethodBox({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-border p-4 last:border-b-0 md:border-b-0">
      <h4 className="font-semibold text-foreground">{title}</h4>
      <p className="mt-2 text-muted-foreground">{children}</p>
    </section>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className="h-3 w-6 rounded-sm border border-border"
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  );
}

function LineLegendItem({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className="h-0 w-7 border-t-2 border-dashed border-foreground/60"
      />
      {label}
    </span>
  );
}

function buildPassengerGrid(max: number) {
  const step = max <= 250_000 ? 50_000 : 100_000;
  const values = [];
  for (let value = 0; value <= max; value += step) {
    values.push(value);
  }
  return values;
}

function toneForValue(value: number | null): "warm" | "cool" | "neutral" {
  if (value === null || value === 0) {
    return "neutral";
  }
  return value > 0 ? "warm" : "cool";
}

function buildMonthComparisonDescription(
  record: LameziaAirTrafficMonthlyRecord | undefined,
  previousRecord: LameziaAirTrafficMonthlyRecord | undefined,
  monthLabel: string,
  year: number,
) {
  if (!record) {
    return `${monthLabel} ${year}: dato mensile non disponibile`;
  }

  const currentDescription = `${formatMonth(record.month)}: ${formatInteger(record.passengers.total)} passeggeri`;
  if (!previousRecord) {
    return `${currentDescription}; confronto con l'anno precedente non disponibile`;
  }

  return `${currentDescription}; ${formatInteger(previousRecord.passengers.total)} nello stesso mese dell'anno precedente; variazione ${formatSignedPercent(record.passengers.total_yoy_pct)}`;
}

function formatMonthlyComparisonDetail(
  record: LameziaAirTrafficMonthlyRecord | null,
  previousYear: number,
) {
  if (!record) {
    return "n.d.";
  }
  if (record.passengers.total_yoy_pct === null) {
    return `${formatMonth(record.month)} · confronto con il ${previousYear} non disponibile`;
  }
  return `${formatMonth(record.month)} · ${formatSignedPercent(record.passengers.total_yoy_pct)} sullo stesso mese del ${previousYear}`;
}

function formatPeriodComparisonDetail(
  months: number | null,
  yearOverYearChange: number | null,
  previousYear: number,
) {
  const period = months === null ? "periodo n.d." : `${months} mesi`;
  return yearOverYearChange === null
    ? `${period} · confronto con il ${previousYear} non disponibile`
    : `${period} · ${formatSignedPercent(yearOverYearChange)} sullo stesso periodo del ${previousYear}`;
}

function formatMonth(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("it-IT", {
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(year, monthNumber - 1, 1, 12)));
}

function formatMonthShort(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("it-IT", {
    month: "short",
    year: "numeric",
  }).format(new Date(Date.UTC(year, monthNumber - 1, 1, 12)));
}

function formatInteger(value: number | null) {
  return value === null ? "n.d." : numberFormat.format(value);
}

function formatTons(value: number | null) {
  return value === null ? "n.d." : `${decimalFormat.format(value)} t`;
}

function formatPercent(value: number | null) {
  return value === null
    ? "n.d."
    : new Intl.NumberFormat("it-IT", {
        maximumFractionDigits: 1,
        style: "percent",
      }).format(value);
}

function formatSignedPercent(value: number | null) {
  if (value === null) {
    return "n.d.";
  }
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${new Intl.NumberFormat("it-IT", {
    maximumFractionDigits: 1,
    style: "percent",
  }).format(Math.abs(value))}`;
}
