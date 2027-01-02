import { useEffect, useMemo, useState } from "react";
import type { DemographicHouseholdsResponse } from "@workspace/api-client-react";
import { FileJson, Home, Info, UsersRound } from "lucide-react";
import { HouseholdCompositionDatasetCard } from "@/components/opendata/HouseholdCompositionDatasetCard";
import { LAMEZIA_HOUSEHOLD_COMPOSITION_2023_DATA_URL } from "@/data/lameziaHouseholdComposition2023";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { apiFetch, apiUrl } from "@/lib/apiBaseUrl";
import {
  annualHouseholdP02Copy,
  annualHouseholdP02Source,
  mayShowAnnualHouseholdCopy,
} from "./annualHouseholdP02Copy";

type SourceStatus = DemographicHouseholdsResponse["sourceStatus"];
type HouseholdResponse = DemographicHouseholdsResponse;

function formatInteger(value: number | null) {
  return value === null
    ? "—"
    : new Intl.NumberFormat("it-IT", { useGrouping: "always", maximumFractionDigits: 0 }).format(
        value,
      );
}

function formatDecimal(value: number | null, digits = 2) {
  return value === null
    ? "—"
    : new Intl.NumberFormat("it-IT", {
        useGrouping: "always",
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(value);
}

function formatPercent(value: number | null) {
  return value === null
    ? "—"
    : `${new Intl.NumberFormat("it-IT", { useGrouping: "always", maximumFractionDigits: 1 }).format(value)}%`;
}

function formatSourceDate(value: string) {
  return new Intl.DateTimeFormat("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function statusLabel(status: SourceStatus) {
  switch (status) {
    case "final":
      return "definitivo";
    case "provisional":
      return "provvisorio";
    case "estimated":
      return "stima";
    case "reconstructed":
      return "ricostruito";
    case "forecast":
      return "previsione";
    default:
      return "status non specificato";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isHouseholdResponse(value: unknown): value is HouseholdResponse {
  if (!isRecord(value) || !isRecord(value.geography) ||
      value.geography.code !== "079160" || value.geography.level !== "municipality" ||
      typeof value.period !== "string" ||
      !Array.isArray(value.availablePeriods) ||
      !value.availablePeriods.every((period) => typeof period === "string") ||
      !value.availablePeriods.includes(value.period) ||
      !Array.isArray(value.history) ||
      !value.history.every((point) => isRecord(point) &&
        typeof point.period === "string" && typeof point.households === "number" &&
        Number.isFinite(point.households)) ||
      !isRecord(value.counts) || !isRecord(value.changeFromFirst) ||
      !isRecord(value.quality) || !isRecord(value.source) ||
      !isRecord(value.methodology) || !isRecord(value.composition)) return false;
  const composition = value.composition;
  return composition.referenceYear === 2023 &&
    Array.isArray(composition.byComponents) &&
    composition.byComponents.every((item) => isRecord(item) &&
      typeof item.key === "string" && typeof item.households === "number" &&
      typeof item.share === "number") &&
    isRecord(composition.indicators) && isRecord(composition.source) &&
    typeof composition.source.sourceUpdateDate === "string" &&
    Number.isFinite(Date.parse(composition.source.sourceUpdateDate));
}

/** Quiet while loading; preserve the separately verified public data if the API fails. */
export function PopulationHouseholdsPanel() {
  const [selectedPeriod, setSelectedPeriod] = useState("latest");
  const [data, setData] = useState<HouseholdResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [allowAnnualCopy, setAllowAnnualCopy] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setIsLoading(true);
      setIsError(false);
      setAllowAnnualCopy(false);
      let responseReceived = false;
      let status: number | undefined;
      try {
        const query =
          selectedPeriod === "latest"
            ? ""
            : `?period=${encodeURIComponent(selectedPeriod)}`;
        const response = await apiFetch(`/api/demographics/households${query}`);
        responseReceived = true;
        status = response.status;
        if (!response.ok) {
          throw new Error(`Households API returned ${response.status}`);
        }
        const payload: unknown = await response.json();
        if (!isHouseholdResponse(payload) ||
            (selectedPeriod !== "latest" && payload.period !== selectedPeriod)) {
          throw new Error("Invalid households response");
        }
        if (active) setData(payload);
      } catch (error) {
        if (active) {
          setData(null);
          setIsError(true);
          setAllowAnnualCopy(
            mayShowAnnualHouseholdCopy(responseReceived, status, error),
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [selectedPeriod]);

  const maxHouseholds = useMemo(
    () =>
      Math.max(1, ...(data?.history.map((point) => point.households) ?? [1])),
    [data],
  );
  const maxCompositionShare = useMemo(
    () =>
      Math.max(
        1,
        ...(data?.composition.byComponents.map((item) => item.share) ?? [1]),
      ),
    [data],
  );

  if (isLoading && !data) return null;

  if (isError || !data) {
    return <StaticHouseholdCompositionFallback
      showAnnualCopy={allowAnnualCopy}
      onReturnLatest={selectedPeriod !== "latest" ? () => setSelectedPeriod("latest") : undefined}
    />;
  }

  return (
    <section
      id="famiglie-lamezia"
      className="space-y-6"
      aria-labelledby="households-title"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow text-primary">
            <UsersRound className="h-3.5 w-3.5" />
            Famiglie
          </span>
          <h3
            className="mt-2 text-xl md:text-2xl font-display font-bold tracking-tight"
            id="households-title"
          >
            Come cambiano le famiglie
          </h3>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
            Quante famiglie, quante persone ci vivono e quanto sono grandi in
            media.
          </p>
        </div>
        <label className="text-sm font-medium text-foreground">
          <span className="mb-1.5 block text-xs text-muted-foreground">
            Anno
          </span>
          <select
            aria-label="Anno dei dati sulle famiglie"
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            onChange={(event) => setSelectedPeriod(event.target.value)}
            value={selectedPeriod}
          >
            <option value="latest">
              Ultimo disponibile · {data.availablePeriods.at(-1)}
            </option>
            {[...data.availablePeriods].reverse().map((period) => (
              <option key={period} value={period}>
                {period}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="outline" className="shadow-none">
          31 dicembre {data.period}
        </Badge>
        <Badge variant="outline" className="shadow-none">
          {statusLabel(data.sourceStatus)}
        </Badge>
        <span>
          {data.source.name} · {data.source.dataset}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Famiglie"
          value={formatInteger(data.counts.households)}
          detail="unità familiari anagrafiche"
        />
        <MetricCard
          label="Componenti medi"
          value={formatDecimal(data.counts.averageHouseholdSize)}
          detail="residenti in famiglia / famiglie"
        />
        <MetricCard
          label="Residenti in famiglia"
          value={formatInteger(data.counts.householdPopulation)}
          detail="persone residenti in unità familiari"
        />
        <MetricCard
          label="Quota della popolazione"
          value={formatPercent(data.counts.householdPopulationShare)}
          detail="residenti in famiglia sul totale residente"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Numero di famiglie nel tempo</CardTitle>
            <CardDescription>
              Famiglie al 31 dicembre, per gli anni presenti in archivio.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              role="img"
              aria-label="Serie storica del numero di famiglie a Lamezia Terme"
              className="flex h-48 items-end gap-1 border-b border-l border-border px-2 pt-4"
            >
              {data.history.map((point) => (
                <div
                  key={point.period}
                  className="group relative flex min-w-0 flex-1 items-end justify-center"
                  title={`${point.period}: ${formatInteger(point.households)} famiglie`}
                >
                  <div
                    className="w-full max-w-5 rounded-t bg-primary/70 transition-colors group-hover:bg-primary"
                    style={{
                      height: `${Math.max(3, (point.households / maxHouseholds) * 100)}%`,
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>{data.history[0]?.period}</span>
              <span>{data.history.at(-1)?.period}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rispetto al primo anno disponibile</CardTitle>
            <CardDescription>
              Confronto descrittivo, non una spiegazione causale del
              cambiamento.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ChangeRow
              label="Numero di famiglie"
              value={`${data.changeFromFirst.householdsAbsolute >= 0 ? "+" : ""}${formatInteger(
                data.changeFromFirst.householdsAbsolute,
              )}`}
              detail={
                data.changeFromFirst.householdsPercent === null
                  ? `dal ${data.changeFromFirst.firstPeriod}`
                  : `${data.changeFromFirst.householdsPercent >= 0 ? "+" : ""}${formatPercent(
                      data.changeFromFirst.householdsPercent,
                    )} dal ${data.changeFromFirst.firstPeriod}`
              }
            />
            <ChangeRow
              label="Dimensione media"
              value={`${data.changeFromFirst.averageHouseholdSize >= 0 ? "+" : ""}${formatDecimal(
                data.changeFromFirst.averageHouseholdSize,
              )}`}
              detail="componenti per famiglia"
            />
            <div className="border-t border-border py-4 text-sm leading-6 text-muted-foreground">
              <Home className="mb-2 h-4 w-4 text-primary" />
              La famiglia anagrafica può essere composta anche da una sola
              persona. Non coincide necessariamente con un nucleo familiare.
            </div>
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="household-composition-title">
        <Card>
          <CardHeader>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="shadow-none">
                Censimento {data.composition.referenceYear}
              </Badge>
              <Badge variant="outline" className="shadow-none">
                fotografia distinta dallo storico P02
              </Badge>
            </div>
            <CardTitle id="household-composition-title">
              Composizione delle famiglie nel 2023
            </CardTitle>
            <CardDescription>
              Famiglie per numero di componenti. La fotografia è del 2023 e non
              cambia con l’anno scelto.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="space-y-3">
              <div
                role="list"
                aria-label="Distribuzione delle famiglie di Lamezia Terme per numero di componenti nel 2023"
                className="space-y-3"
              >
                {data.composition.byComponents.map((item) => {
                  const label =
                    item.key === "1"
                      ? "1 componente"
                      : item.key === "6+"
                        ? "6 o più componenti"
                        : `${item.key} componenti`;
                  return (
                    <div
                      key={item.key}
                      role="listitem"
                      aria-label={`${label}: ${formatInteger(item.households)} famiglie, ${formatPercent(item.share)}`}
                      className="grid grid-cols-[7rem_1fr_auto] items-center gap-2 sm:grid-cols-[8.5rem_1fr_auto] sm:gap-3"
                    >
                      <span className="text-sm font-medium text-foreground">
                        {label}
                      </span>
                      <div
                        aria-hidden="true"
                        className="h-3 overflow-hidden rounded-full bg-muted"
                      >
                        <div
                          className="h-full rounded-full bg-primary/75"
                          style={{
                            width: `${(item.share / maxCompositionShare) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="min-w-20 text-right text-sm tabular-nums text-muted-foreground sm:min-w-24">
                        {formatInteger(item.households)} ·{" "}
                        {formatPercent(item.share)}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="pt-1 text-xs leading-5 text-muted-foreground">
                Quote arrotondate a un decimale; la quadratura è verificata sui
                conteggi interi.
              </p>
            </div>

            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <MetricCard
                  label="Famiglie unipersonali"
                  value={formatInteger(
                    data.composition.indicators.onePersonHouseholds,
                  )}
                  detail={`${formatPercent(data.composition.indicators.onePersonShare)} del totale censuario`}
                />
                <MetricCard
                  label="Famiglie con almeno 5 componenti"
                  value={formatInteger(
                    data.composition.indicators.fivePlusHouseholds,
                  )}
                  detail={`${formatPercent(data.composition.indicators.fivePlusShare)} del totale censuario`}
                />
              </div>
              <div className="border-t border-border py-4 text-sm leading-6 text-muted-foreground">
                <p>
                  Totale di controllo:{" "}
                  {formatInteger(data.composition.totalHouseholds)} famiglie;
                  PF3–PF8 = PF1, senza residui.
                </p>
                <p className="mt-2">{data.methodology.familyRelationships}</p>
                <a
                  className="mt-2 inline-block font-medium text-primary hover:underline"
                  href={data.composition.source.pageUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  Fonte ISTAT
                </a>
                <span className="ml-2 text-xs">
                  edizione aggiornata il{" "}
                  {formatSourceDate(data.composition.source.sourceUpdateDate)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <Card className="border-dashed">
        <CardContent className="space-y-3 p-5 text-sm leading-6 text-muted-foreground">
          <div className="flex gap-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div>
              <p className="font-medium text-foreground">Fonte e controlli</p>
              <p>{data.methodology.provenance}</p>
            </div>
          </div>
          <p>{data.methodology.averageHouseholdSize}</p>
          <p>{data.methodology.coverage}</p>
          <p>
            <strong className="font-medium text-foreground">
              Composizione 2023:
            </strong>{" "}
            {data.methodology.composition} {data.methodology.compositionQuality}
          </p>
          <p>
            <strong className="font-medium text-foreground">
              Famiglie per numero di figli:
            </strong>{" "}
            {data.methodology.childrenDataset}
          </p>
          {data.quality.averageDifference !== null ? (
            <p>
              Controllo della media pubblicata:{" "}
              {formatDecimal(data.quality.publishedAverageHouseholdSize, 3)}{" "}
              dalla fonte contro{" "}
              {formatDecimal(data.quality.derivedAverageHouseholdSize, 3)}{" "}
              ricalcolato; differenza{" "}
              {formatDecimal(data.quality.averageDifference, 3)}.
            </p>
          ) : null}
        </CardContent>
      </Card>
    </section>
  );
}

function StaticHouseholdCompositionFallback({
  showAnnualCopy,
  onReturnLatest,
}: {
  showAnnualCopy: boolean;
  onReturnLatest?: () => void;
}) {
  return (
    <section
      id="famiglie-lamezia"
      className="space-y-6"
      aria-labelledby="households-title"
    >
      <div>
        <span className="eyebrow text-primary">
          <UsersRound className="h-3.5 w-3.5" />
          Famiglie
        </span>
        <h3
          className="mt-2 text-xl md:text-2xl font-display font-bold tracking-tight"
          id="households-title"
        >
          Come cambiano le famiglie
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          Serie annuale e fotografia 2023 sono dati distinti. Se la prima non
          risponde, la seconda resta disponibile.
        </p>
      </div>

      <Card className="border-dashed" role="status">
        <CardContent className="flex flex-col gap-3 p-5 text-sm leading-6 text-muted-foreground sm:flex-row sm:items-start sm:justify-between">
          <div className="flex gap-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div>
              <p className="font-medium text-foreground">
                Serie annuale non disponibile in questa sessione
              </p>
              <p>
                {showAnnualCopy
                  ? "L’API non ha restituito la serie annuale. La copia verificata P02 qui sotto è separata dai dati in tempo reale."
                  : "I conteggi annuali non sono disponibili ora. Qui sotto trovi la fotografia ISTAT 2023."}
              </p>
            </div>
          </div>
          <a
            className="inline-flex shrink-0 items-center gap-1.5 font-medium text-primary hover:underline"
            href={apiUrl("/api/demographics/households")}
            rel="noreferrer"
            target="_blank"
          >
            <FileJson className="h-4 w-4" />
            Verifica API annuale
          </a>
          {onReturnLatest && (
            <button type="button" className="min-h-11 shrink-0 rounded-md border border-input px-3 text-primary"
              onClick={onReturnLatest}>
              Torna all’anno più recente
            </button>
          )}
        </CardContent>
      </Card>

      {showAnnualCopy ? <AnnualHouseholdP02CopyCard /> : null}
      <section aria-labelledby="households-census-copy">
        <h4 id="households-census-copy" className="title-section mb-2">Composizione delle famiglie nel 2023</h4>
        <p className="mb-3 text-sm text-muted-foreground">Fotografia delle sezioni censuarie reali, distinta dagli stock annuali P02.</p>
        <HouseholdCompositionDatasetCard />
        <a className="ds-link" href={LAMEZIA_HOUSEHOLD_COMPOSITION_2023_DATA_URL}
          download="lamezia-famiglie-componenti-2023.json">Scarica JSON</a>
      </section>
    </section>
  );
}

function AnnualHouseholdP02CopyCard() {
  const latest = annualHouseholdP02Copy[annualHouseholdP02Copy.length - 1]!;
  return (
    <Card aria-labelledby="annual-households-copy-title">
      <CardHeader>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="shadow-none">Copia verificata · 29 dicembre 2026</Badge>
          <Badge variant="outline" className="shadow-none">Definitivo · 2019–2025</Badge>
        </div>
        <CardTitle id="annual-households-copy-title">Famiglie: sette annualità ISTAT P02</CardTitle>
        <CardDescription>
          Lamezia Terme · stock al 31 dicembre. Non è una risposta dell’API corrente.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <MetricCard label="Famiglie al 31 dicembre 2025"
            value={formatInteger(latest.households)} detail="Unità familiari anagrafiche" />
          <MetricCard label="Componenti medi nel 2025"
            value={formatDecimal(latest.averageHouseholdSize)}
            detail="Residenti in famiglia / famiglie" />
        </div>
        <table className="w-full text-sm tabular-nums" aria-label="Famiglie e residenti in famiglia per anno">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th scope="col" className="py-2">Anno</th>
              <th scope="col" className="py-2 text-right">Famiglie</th>
              <th scope="col" className="py-2 text-right">Residenti in famiglia</th>
              <th scope="col" className="py-2 text-right">Media</th>
            </tr>
          </thead>
          <tbody>
            {annualHouseholdP02Copy.map((row) => (
              <tr key={row.period} className="border-b border-border last:border-b-0">
                <th scope="row" className="py-2 text-left font-medium">{row.period}</th>
                <td className="py-2 text-right">{formatInteger(row.households)}</td>
                <td className="py-2 text-right">{formatInteger(row.householdPopulation)}</td>
                <td className="py-2 text-right">{formatDecimal(row.averageHouseholdSize)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <details className="text-xs leading-5 text-muted-foreground">
          <summary className="cursor-pointer font-medium text-foreground">Fonti e metodo</summary>
          <p>Medie ricalcolate dagli stock; famiglie anagrafiche distinte dalle convivenze.</p>
          <p>Il censimento 2023 esclude le sezioni fittizie e non si estende agli altri anni.</p>
        </details>
        <p className="text-xs text-muted-foreground">
          Elaborazione su dati <a href={annualHouseholdP02Source.url}
            className="font-medium text-primary hover:underline" target="_blank" rel="noreferrer">ISTAT P02</a>
          {" · "}<a href={annualHouseholdP02Source.licenceUrl}
            className="font-medium text-primary hover:underline" target="_blank" rel="noreferrer">CC BY 4.0</a>
        </p>
      </CardContent>
    </Card>
  );
}

function MetricCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-xs font-medium text-muted-foreground">
          {label}
        </p>
        <p className="mt-2 text-2xl font-display font-bold tabular-nums text-foreground">
          {value}
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}

function ChangeRow({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border pb-3 last:border-b-0 last:pb-0">
      <div>
        <p className="font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </div>
      <p className="shrink-0 text-lg font-semibold tabular-nums text-foreground">
        {value}
      </p>
    </div>
  );
}
