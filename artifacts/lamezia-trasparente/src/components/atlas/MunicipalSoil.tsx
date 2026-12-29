import { useState } from "react";
import soil from "@/data/suolo-snpa.json";

const { periods } = soil;
const hectares = new Intl.NumberFormat("it-IT", {
  useGrouping: "always",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const average = (period: (typeof periods)[number]) =>
  period.net / (period.to - period.from);
const peak = Math.max(0, ...periods.map(average));
const csv = [
  "codice_istat;dal;al;lordo_ha;ripristini_ha;netto_ha;fonte;edizione;licenza;url",
  ...periods.map((p) =>
    [
      soil.code,
      p.from,
      p.to,
      ...[p.gross, p.restored, p.net].map((n) =>
        n.toFixed(2).replace(".", ","),
      ),
      soil.source,
      soil.edition,
      soil.license,
      soil.downloadUrl,
    ].join(";"),
  ),
].join("\r\n");

export function MunicipalSoil() {
  const [first, setFirst] = useState(periods.length - 2);
  const [last, setLast] = useState(periods.length - 1);

  return (
    <section
      id="consumo-suolo"
      aria-labelledby="titolo-suolo"
      className="scroll-mt-20 rounded-xl border border-border bg-card p-4 text-foreground sm:p-6"
    >
      <div className="grid items-center gap-5 lg:grid-cols-2 lg:gap-10">
        <div>
          <h2 id="titolo-suolo" className="font-display text-xl font-bold">
            Il consumo di suolo a Lamezia
          </h2>
          <p className="mt-2 text-sm leading-6">
            Nel {soil.year} il suolo consumato copriva{" "}
            <strong>{hectares.format(soil.hectares)} ettari</strong>, il{" "}
            <strong>{soil.percent.toLocaleString("it-IT")}%</strong> del
            territorio comunale. Non dice dove, nelle singole sezioni censuarie.
          </p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Netto: nuovo consumo meno ripristini, diviso per gli anni del
            periodo. La media non dice quando è avvenuto.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs sm:gap-5">
          {[
            {
              index: first,
              change: setFirst,
              label: "Primo periodo",
              min: 0,
              max: last - 1,
            },
            {
              index: last,
              change: setLast,
              label: "Secondo periodo",
              min: first + 1,
              max: periods.length - 1,
            },
          ].map(({ index, label, min, max, change }) => {
            const period = periods[index];
            const rate = average(period);
            return (
              <div key={label} className="min-w-0">
                <label className="font-semibold">
                  {label}
                  <select
                    className="mt-1 h-11 w-full rounded-lg border border-border bg-background px-1 text-sm focus-visible:outline-2 focus-visible:outline-primary"
                    value={index}
                    onChange={(event) => change(Number(event.target.value))}
                  >
                    {periods.map(({ from, to }, i) => (
                      <option
                        key={from}
                        value={i}
                        disabled={i < min || i > max}
                      >
                        {from}–{to}
                      </option>
                    ))}
                  </select>
                </label>
                <div role="status" className="mt-3 leading-5 tabular-nums">
                  <p>Consumo netto medio</p>
                  <strong className="font-display text-lg text-primary">
                    {hectares.format(rate)} ha/anno
                  </strong>
                  <div
                    aria-hidden="true"
                    className="my-2 h-2 rounded-sm bg-muted"
                  >
                    <div
                      className="h-full rounded-sm bg-primary"
                      style={{ width: `${peak ? (rate / peak) * 100 : 0}%` }}
                    />
                  </div>
                  <p className="font-semibold">
                    Netto {hectares.format(period.net)} ha
                  </p>
                  <p>Lordo {hectares.format(period.gross)} ha</p>
                  <p>Ripristini {hectares.format(period.restored)} ha</p>
                </div>
              </div>
            );
          })}
          <p className="col-span-2 text-muted-foreground">
            Barre da zero al massimo della serie. I totali in ettari riguardano
            l’intero periodo.
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 border-t border-border pt-2 text-xs [&_a]:inline-flex [&_a]:min-h-8 [&_a]:items-center font-semibold text-primary underline-offset-2">
        <a className="underline" href={soil.url}>
          {soil.source} · Edizione {soil.edition}
        </a>
        <a
          className="underline"
          download="consumo-suolo-079160.csv"
          href={
            "data:text/csv;charset=utf-8," + encodeURIComponent("\uFEFF" + csv)
          }
        >
          Serie comunale · CSV
        </a>
        <a className="underline" href={soil.downloadUrl}>
          Dati originali in Excel
        </a>
        <a
          className="underline"
          href={
            "https://view.dati.gov.it/files/" +
            encodeURIComponent(soil.downloadUrl) +
            "/stream"
          }
        >
          Copia su dati.gov.it
        </a>
        <a className="underline" href={soil.licenseUrl}>
          {soil.license}
        </a>
      </div>
    </section>
  );
}
