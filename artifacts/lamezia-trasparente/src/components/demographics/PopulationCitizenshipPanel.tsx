import { useEffect, useMemo, useState } from "react";
import { Globe2, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Figures, Values, count, percent } from "@/components/opendata/sheet/parts";
import reference from "@/data/generated/lameziaIstatRcsCitizenship2026.json";
import { useSettledDemographicFragment } from "./useSettledDemographicFragment";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type SourceStatus =
  | "final"
  | "provisional"
  | "estimated"
  | "reconstructed"
  | "forecast"
  | "unknown";

type CitizenshipResponse = {
  geography: { code: string; name: string; level: string };
  period: string;
  availablePeriods: string[];
  sourceStatus: SourceStatus;
  counts: {
    population: number | null;
    foreign: number;
    italian: number | null;
    foreignShare: number | null;
  };
  foreignAgeBands: Array<{
    key: "0-14" | "15-64" | "65+";
    count: number;
    shareOfForeign: number | null;
  }>;
  history: Array<{
    period: string;
    population: number | null;
    foreign: number;
    foreignShare: number | null;
    sourceStatus: SourceStatus;
  }>;
  citizenshipDetail: {
    period: string;
    availablePeriods: string[];
    topCountries: Array<{
      code: string;
      name: string;
      total: number;
      male: number;
      female: number;
      shareOfForeign: number | null;
    }>;
    countryLeafTotal: number;
    foreignTotal: number | null;
    coverageDifference: number | null;
  } | null;
  source: {
    name: string;
    foreignDataset: string;
    citizenshipDataset: string;
    url: string;
  };
  methodology: {
    citizenship: string;
    referencePeriod: string;
    temporalBreak: string;
    countryDetail: string;
    coverage: string;
    birthplace: string;
  };
};

function formatPeople(value: number | null) {
  return value === null
    ? "—"
    : new Intl.NumberFormat("it-IT", {
        maximumFractionDigits: 0,
        useGrouping: "always",
      }).format(value);
}

function formatPercent(value: number | null) {
  return value === null
    ? "—"
    : `${new Intl.NumberFormat("it-IT", { useGrouping: "always", maximumFractionDigits: 1 }).format(value)}%`;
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

/** Copia ufficiale della cittadinanza, distinta da STR, nascita e archivio SDMX. */
function CitizenshipReference() {
  const { counts, source, topCountries } = reference;
  return (
    <section id="cittadinanza" tabIndex={-1} className="ds-part" aria-labelledby="cittadinanza-riferimento-title">
      <h2 id="cittadinanza-riferimento-title">Cittadinanza · 1° gennaio 2026</h2>
      <p>Copia ISTAT verificata il 2 gennaio 2027. Stato definitivo non attestato.</p>
      <Figures items={[
        { label: "Cittadinanza non italiana", value: count(counts.foreign), detail: percent(100 * counts.foreign / counts.population) + " dei residenti" },
        { label: "Cittadinanza italiana", value: count(counts.italian) },
        { label: "Residenti", value: count(counts.population) },
      ]} />
      <p>La cittadinanza non indica il paese di nascita.</p>
      <Values id="rcs-istat-top-citizenships" title="Cinque cittadinanze principali, esclusa Italia" caption="Cinque cittadinanze non italiane con più residenti, 1° gennaio 2026"
        head={["Cittadinanza", "Residenti"]} rows={topCountries.map(({ name, total }) => [name, count(total)])} />
      <div className="ds-links">
        <a className="ds-link" href={source.url}>Fonte ISTAT · RCS</a>
        <a className="ds-link" href={source.licenceUrl}>{source.licence}</a>
      </div>
      <details className="ds-table"><summary>Metodo e verifica</summary><p>
        {reference.countryRows} righe di cittadinanza, escluso il totale, sommate e quadrate con il totale ufficiale,
        la popolazione POSAS e i residenti stranieri STR dello stesso giorno. Copia annuale, non servizio corrente.
        Nessun incrocio con il paese di nascita.
      </p></details>
    </section>
  );
}

/** La copia preserva l’informazione quando l’archivio non risponde. */
export function PopulationCitizenshipPanel() {
  const [selectedPeriod, setSelectedPeriod] = useState("latest");
  const [data, setData] = useState<CitizenshipResponse | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const query =
          selectedPeriod === "latest"
            ? ""
            : `?period=${encodeURIComponent(selectedPeriod)}`;
        const response = await fetch(`/api/demographics/citizenship${query}`);
        if (!response.ok) {
          throw new Error(`Citizenship API returned ${response.status}`);
        }
        const payload = (await response.json()) as CitizenshipResponse;
        if (active) setData(payload);
      } catch {
        // Un anno che non si carica riporta all’ultimo disponibile.
        if (active) setSelectedPeriod("latest");
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [selectedPeriod]);

  useSettledDemographicFragment("cittadinanza");

  const historyMaxShare = useMemo(
    () =>
      Math.max(
        1,
        ...(data?.history.map((point) => point.foreignShare ?? 0) ?? [1]),
      ),
    [data],
  );

  if (!data) return <CitizenshipReference />;
  const referenceYear = Number(reference.source.referenceDate.slice(0, 4));
  const showReference = Number(data.period) < referenceYear || Number(data.citizenshipDetail?.period ?? 0) < referenceYear || data.citizenshipDetail?.coverageDifference !== 0;

  const band = (key: CitizenshipResponse["foreignAgeBands"][number]["key"]) =>
    data.foreignAgeBands.find((item) => item.key === key)!;
  const firstHistory = data.history[0] ?? null;
  const selectedHistory =
    data.history.find((point) => point.period === data.period) ??
    data.history.at(-1) ??
    null;
  const shareDelta =
    firstHistory?.foreignShare !== null &&
    firstHistory?.foreignShare !== undefined &&
    selectedHistory?.foreignShare !== null &&
    selectedHistory?.foreignShare !== undefined
      ? selectedHistory.foreignShare - firstHistory.foreignShare
      : null;

  return (
    <>
    {showReference && <CitizenshipReference />}
    <section
      id={showReference ? "cittadinanza-archivio" : "cittadinanza"}
      tabIndex={-1}
      className="scroll-mt-24 space-y-6"
      aria-labelledby="citizenship-title"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow text-primary">
            <Globe2 className="h-3.5 w-3.5" />
            Cittadinanza
          </span>
          <h3
            className="mt-2 text-xl md:text-2xl font-display font-bold tracking-tight"
            id="citizenship-title"
          >
            Cittadinanza e presenza straniera
          </h3>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
            Residenti con cittadinanza non italiana. La cittadinanza non indica
            il paese di nascita.
          </p>
        </div>
        <label className="text-sm font-medium text-foreground">
          <span className="mb-1.5 block text-xs text-muted-foreground">
            Anno
          </span>
          <select
            aria-label="Anno dei dati di cittadinanza"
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
          1° gennaio {data.period}
        </Badge>
        <Badge variant="outline" className="shadow-none">
          {statusLabel(data.sourceStatus)}
        </Badge>
        <span>{data.source.name} · cittadinanza, non luogo di nascita</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Cittadini stranieri"
          value={formatPeople(data.counts.foreign)}
          detail="residenti con cittadinanza non italiana"
        />
        <MetricCard
          label="Incidenza"
          value={formatPercent(data.counts.foreignShare)}
          detail="sulla popolazione residente dello stesso anno"
        />
        <MetricCard
          label="Cittadini italiani"
          value={formatPeople(data.counts.italian)}
          detail="totale residenti meno cittadini stranieri"
        />
        <MetricCard
          label="Variazione dal primo anno"
          value={
            shareDelta === null
              ? "—"
              : `${shareDelta >= 0 ? "+" : ""}${new Intl.NumberFormat("it-IT", {
                  useGrouping: "always",
                  maximumFractionDigits: 1,
                }).format(shareDelta)} p.p.`
          }
          detail={
            firstHistory
              ? `incidenza ${data.period} rispetto al ${firstHistory.period}`
              : "serie storica non disponibile"
          }
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="Stranieri 0–14"
          value={formatPercent(band("0-14").shareOfForeign)}
          detail={`${formatPeople(band("0-14").count)} persone`}
        />
        <MetricCard
          label="Stranieri 15–64"
          value={formatPercent(band("15-64").shareOfForeign)}
          detail={`${formatPeople(band("15-64").count)} persone`}
        />
        <MetricCard
          label="Stranieri 65+"
          value={formatPercent(band("65+").shareOfForeign)}
          detail={`${formatPeople(band("65+").count)} persone`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-base">
              Evoluzione dell'incidenza
            </CardTitle>
            <CardDescription>
              Quota di cittadini stranieri sulla popolazione residente · 1° gennaio
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className="space-y-2"
              role="img"
              aria-label="Serie storica dell'incidenza dei cittadini stranieri a Lamezia Terme"
            >
              {data.history.map((point) => (
                <div
                  className="grid grid-cols-[3rem_1fr_4rem] items-center gap-3 text-xs"
                  key={point.period}
                >
                  <span className="tabular-nums text-muted-foreground">
                    {point.period}
                  </span>
                  <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${Math.max(
                          0,
                          Math.min(
                            100,
                            ((point.foreignShare ?? 0) / historyMaxShare) * 100,
                          ),
                        )}%`,
                      }}
                    />
                  </div>
                  <span className="text-right tabular-nums font-medium">
                    {formatPercent(point.foreignShare)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-base">
              Principali cittadinanze
            </CardTitle>
            <CardDescription>
              {data.citizenshipDetail
                ? `Dettaglio disponibile per il ${data.citizenshipDetail.period}`
                : "Il dettaglio per paese non è disponibile per l'anno selezionato"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.citizenshipDetail ? (
              <div className="space-y-3">
                {data.citizenshipDetail.topCountries.map((country, index) => (
                  <div
                    className="grid grid-cols-[1.5rem_1fr_auto] items-baseline gap-2 text-sm"
                    key={country.code}
                  >
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {index + 1}
                    </span>
                    <span>{country.name}</span>
                    <span className="text-right tabular-nums font-medium">
                      {formatPeople(country.total)} ·{" "}
                      {formatPercent(country.shareOfForeign)}
                    </span>
                  </div>
                ))}
                <p className="border-t border-border pt-3 text-xs leading-5 text-muted-foreground">
                  Differenza tra la somma dei paesi e il totale degli stranieri:{" "}
                  {formatPeople(data.citizenshipDetail.coverageDifference)}.
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                L’incidenza ha la serie storica. Il dettaglio per paese parte dal
                2019.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-dashed">
        <CardContent className="flex gap-3 p-5 text-sm leading-6 text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div className="space-y-2">
            <p>{data.methodology.citizenship}</p>
            <p>{data.methodology.temporalBreak}</p>
            <p>{data.methodology.coverage}</p>
            <p>
              <strong className="font-medium text-foreground">
                Luogo di nascita:
              </strong>{" "}
              {data.methodology.birthplace}
            </p>
          </div>
        </CardContent>
      </Card>
    </section>
    </>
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
        <p className="mt-1 text-2xl font-display font-bold tabular-nums">
          {value}
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}