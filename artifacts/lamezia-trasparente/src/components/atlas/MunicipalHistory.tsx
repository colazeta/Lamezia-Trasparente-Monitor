import { Download } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import history from "@/data/istat-storico.json";
import { LAMEZIA_DEMOGRAPHIC_TREND_DATA } from "@/data/lameziaDemographicTrend";

const { years, indicators } = history;
const groups = [...new Set(indicators.map((item) => item.group))];
const periods = years.flatMap((start, from) =>
  years.slice(from + 1).map((end, offset) => ({
    from,
    to: from + offset + 1,
    label: `${start}–${end}`,
  })),
);

const number = new Intl.NumberFormat("it-IT", { useGrouping: "always", maximumFractionDigits: 2 });
const signed = new Intl.NumberFormat("it-IT", {
  useGrouping: "always",
  maximumFractionDigits: 2,
  signDisplay: "exceptZero",
});

function formatChange(value: number, unit: string) {
  if (unit === "%") {
    return `${signed.format(value)} ${Math.abs(value) === 1 ? "punto percentuale" : "punti percentuali"}`;
  }
  if (unit === "persone" && Math.abs(value) === 1)
    return `${signed.format(value)} persona`;
  return `${signed.format(value)} ${unit}`;
}

function csvRow(fields: (string | number)[]) {
  return fields
    .map((field) => `"${String(field).replaceAll('"', '""')}"`)
    .join(",");
}

const csv = [
  "codice_istat,comune,confini,anno,id_indicatore,indicatore,unita,valore,definizione,fonte,tavola,licenza,variabile_istat,acquisizione,metodo",
  ...indicators.flatMap((item) =>
    years.map((year, index) =>
      csvRow([
        history.code,
        history.name,
        history.boundaries,
        year,
        item.id,
        item.label,
        item.unit,
        item.values[index],
        item.description,
        history.source,
        item.url,
        history.license,
        item.sourceLabel,
        history.acquired,
        history.method,
      ]),
    ),
  ),
].join("\r\n");
const csvHref = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;

const selectStyle =
  "mt-1 h-11 w-full rounded-lg border border-border bg-background px-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-primary";

export function MunicipalHistory() {
  const [indicatorId, setIndicatorId] = useState("residenti");
  const [interval, setInterval] = useState(`${years[0]}–${years.at(-1)}`);
  const indicator =
    indicators.find((item) => item.id === indicatorId) ?? indicators[0];
  const { from, to } =
    periods.find((item) => item.label === interval) ?? periods[0];
  const { unit, values } = indicator;
  const max = Math.max(...values);
  const delta = Number((values[to] - values[from]).toFixed(2));

  return (
    <section
      id="storia-comunale"
      aria-labelledby="storia-comunale-titolo"
      className="scroll-mt-20 rounded-xl border border-border bg-card p-4 text-foreground sm:p-6"
    >
      <div className="grid items-center gap-5 lg:grid-cols-2 lg:gap-10">
        <div className="min-w-0">
          <h2
            id="storia-comunale-titolo"
            className="title-block"
          >
            Lamezia ai censimenti
          </h2>
          <p className="mt-1 text-sm leading-5 text-muted-foreground">
            Dati dell’intero comune ai confini del {history.boundaries}. Le
            serie storiche non descrivono le singole sezioni della mappa.
          </p>
          <div className="mt-4 grid gap-3 text-xs font-semibold sm:grid-cols-[minmax(0,1fr)_9rem]">
            <label className="min-w-0">
              Indicatore storico
              <select
                className={selectStyle}
                value={indicator.id}
                onChange={(event) => setIndicatorId(event.target.value)}
              >
                {groups.map((group) => (
                  <optgroup key={group} label={group}>
                    {indicators
                      .filter((item) => item.group === group)
                      .map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.label}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <label>
              Periodo di confronto
              <select
                className={selectStyle}
                value={interval}
                onChange={(event) => setInterval(event.target.value)}
              >
                {periods.map(({ label }) => (
                  <option key={label}>{label}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {indicator.description}
          </p>
        </div>
        <div className="min-w-0">
          <p role="status" className="text-sm font-semibold">
            {indicator.label} · {interval}
            <span className="mt-1 block font-display text-2xl font-bold tabular-nums text-primary">
              {formatChange(delta, unit)}
            </span>
          </p>
          <dl
            aria-label={`${indicator.label} per anno di censimento`}
            className="mt-4 space-y-3 text-sm tabular-nums"
          >
            {years.map((year, index) => (
              <div
                key={year}
                className="grid grid-cols-[auto_1fr] items-center gap-3"
              >
                <dt>{year}</dt>
                <dd className="grid grid-cols-[minmax(0,1fr)_8rem] items-center gap-1">
                  <div
                    aria-hidden="true"
                    className="h-3 overflow-hidden rounded-sm bg-muted"
                  >
                    <div
                      className={`h-full ${index === from || index === to ? "bg-primary" : "bg-muted-foreground"}`}
                      style={{
                        width: `${max ? (values[index] / max) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="text-right font-semibold">
                    {number.format(values[index])}
                    {unit === "%" || unit === "‰" ? "" : " "}
                    {unit}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-muted-foreground">
            Barre da zero al massimo dei tre censimenti.
          </p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs leading-5">
        <div className="text-muted-foreground">
          <a
            className="font-semibold text-primary underline underline-offset-2"
            href={history.url}
          >
            {history.source}
          </a>
          {" · "}
          <a className="underline underline-offset-2" href={history.licenseUrl}>
            {history.license}
          </a>
          <p className="max-w-xl">{history.method}</p>
          <details className="mt-1 max-w-xl">
            <summary className="cursor-pointer font-semibold">
              Tavola di origine
            </summary>
            <p>
              <a className="underline underline-offset-2" href={indicator.url}>
                {indicator.sourceLabel}
              </a>
              {" · "}Acquisizione del{" "}
              {new Date(history.acquired).toLocaleDateString("it-IT", {
                timeZone: "UTC",
              })}
              . Le tavole storiche ISTAT possono essere temporaneamente
              indisponibili.
            </p>
          </details>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-semibold text-primary">
          <Link
            className="underline underline-offset-2"
            href="/opendata?tema=population-society&dataset=lamezia-demographic-trend"
          >
            Osservatorio demografico
          </Link>
          <a
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-3 hover:bg-muted"
            download={`${history.id}.csv`}
            href={csvHref}
          >
            <Download className="size-4" aria-hidden="true" />
            Serie ISTAT in CSV
          </a>
        </div>
      </div>
      <AnnualComparison />
    </section>
  );
}

function AnnualComparison() {
  const { annual, metadata } = LAMEZIA_DEMOGRAPHIC_TREND_DATA;
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(annual.length - 1);
  if (annual.length < 2) return null;
  const delta =
    annual[end].population_resident - annual[start].population_resident;

  return (
    <details className="mt-3 border-t border-border pt-3">
      <summary className="cursor-pointer py-2 text-sm font-semibold">
        Residenti secondo il Comune · {metadata.first_year}–
        {metadata.latest_year}
      </summary>
      <p className="max-w-3xl text-sm leading-5 text-muted-foreground">
        La serie annuale del Comune è distinta dai censimenti ISTAT. I valori
        possono differire anche a parità di anno. Il confronto usa solo la serie
        comunale.
      </p>
      <div className="my-4 grid max-w-3xl grid-cols-2 items-center gap-4 text-sm sm:grid-cols-3">
        {[
          {
            label: "Anno iniziale",
            index: start,
            update: setStart,
            min: 0,
            max: end - 1,
          },
          {
            label: "Anno finale",
            index: end,
            update: setEnd,
            min: start + 1,
            max: annual.length - 1,
          },
        ].map(({ label, index, update, min, max }) => (
          <div key={label}>
            <label className="text-xs font-semibold">
              {label}
              <select
                className={selectStyle}
                value={index}
                onChange={(event) => update(Number(event.target.value))}
              >
                {annual.map(({ year }, i) => (
                  <option key={year} disabled={i < min || i > max} value={i}>
                    {year}
                  </option>
                ))}
              </select>
            </label>
            <p className="mt-1 font-semibold tabular-nums">
              {number.format(annual[index].population_resident)} residenti
            </p>
          </div>
        ))}
        <p
          role="status"
          className="col-span-2 text-xs font-semibold sm:col-span-1"
        >
          Differenza {annual[start].year}–{annual[end].year}
          <span className="block font-display text-xl tabular-nums text-primary">
            {signed.format(delta)}{" "}
            {Math.abs(delta) === 1 ? "residente" : "residenti"}
          </span>
        </p>
      </div>
      <a
        className="text-xs font-semibold text-primary underline underline-offset-2"
        href={metadata.source_csv_url}
      >
        {metadata.source} · CSV
      </a>
      <p className="mt-1 text-xs text-muted-foreground">
        {metadata.license_title}
      </p>
    </details>
  );
}
