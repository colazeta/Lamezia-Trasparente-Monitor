import { useId, useState } from "react";
import { Link } from "wouter";
import data from "@/data/lameziaTouristStays2025.json";
import { TOURISM_DISCLOSURE_PROPOSAL_URL } from "@/data/tourismDataContext";

const number = new Intl.NumberFormat("it-IT");
const month = new Intl.DateTimeFormat("it-IT", {
  month: "long",
  timeZone: "UTC",
});
const licence = "https://creativecommons.org/licenses/by/4.0/";
const methodology =
  "https://esploradati.istat.it/RefMeta/template/GenericMetadataTemplate.html?BaseUrlMDA=https%3A%2F%2Fesploradati.istat.it%2FMETADATA_API&lang=it&metadataSetId=MS_ISTAT_TOPMETA2&nodeId=DW&reportId=DCSC_TUR_C1";
const linkStyle =
  "inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline underline-offset-4";

const peak = data.months.reduce((best, row) =>
  row.nights > best.nights ? row : best,
);
const maximum = Math.max(
  ...data.months.flatMap((row) => [row.arrivals, row.nights]),
);
function monthName(period: string) {
  return month.format(new Date(`${period}-01T00:00:00Z`));
}

function TouristStaysChart() {
  const [selected, setSelected] = useState(peak);
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">
        Confronta arrivi e pernottamenti per mese
      </legend>
      <output className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
        <strong className="capitalize">{monthName(selected.period)}</strong>
        <span>
          <i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-chart-1" />
          {number.format(selected.arrivals)} arrivi
        </span>
        <span>
          <i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-chart-2" />
          {number.format(selected.nights)} notti
        </span>
      </output>
      <div className="mt-3 grid grid-cols-6 gap-x-1 gap-y-2 sm:grid-cols-12">
        {data.months.map((row) => {
          const label = monthName(row.period);
          return (
            <label className="relative cursor-pointer" key={row.period}>
              <input
                type="radio"
                className="peer sr-only"
                name={name}
                value={row.period}
                aria-label={`${label}, ${number.format(row.arrivals)} arrivi, ${number.format(row.nights)} notti`}
                checked={selected.period === row.period}
                onChange={() => setSelected(row)}
              />
              <span
                aria-hidden="true"
                className="block rounded-md pt-2 text-center text-xs capitalize hover:bg-muted peer-checked:bg-primary/10 peer-checked:font-bold peer-focus-visible:outline-2 peer-focus-visible:outline-primary"
              >
                <span className="flex h-24 items-end justify-center gap-0.5 border-b border-border sm:h-44 sm:gap-1">
                  <span
                    className="w-1/3 max-w-5 rounded-t-sm bg-chart-1"
                    style={{ height: `${(100 * row.arrivals) / maximum}%` }}
                  />
                  <span
                    className="w-1/3 max-w-5 rounded-t-sm bg-chart-2"
                    style={{ height: `${(100 * row.nights) / maximum}%` }}
                  />
                </span>
                <span className="block py-1.5">{label.slice(0, 3)}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function TouristStaysDatasetCard() {
  return (
    <section
      aria-labelledby="tourist-stays-heading"
      className="space-y-4 rounded-xl border border-card-border bg-card p-4 sm:p-5"
    >
      <h2
        id="tourist-stays-heading"
        className="font-display text-2xl font-bold"
      >
        Arrivi e pernottamenti nel 2025
      </h2>
      <dl className="grid grid-cols-2 gap-3">
        <div className="min-w-0">
          <dt className="text-xs font-semibold sm:text-sm">Arrivi</dt>
          <dd className="text-2xl font-bold tabular-nums">
            {number.format(data.totals.arrivals)}
          </dd>
          <dd className="text-sm text-muted-foreground">
            Registrazioni nelle strutture, anche ripetute.
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs font-semibold sm:text-sm">Pernottamenti</dt>
          <dd className="text-2xl font-bold tabular-nums">
            {number.format(data.totals.nights)}
          </dd>
          <dd className="text-sm text-muted-foreground">
            Notti nelle strutture («presenze» Istat).
          </dd>
        </div>
      </dl>
      <TouristStaysChart />
      <p className="rounded-lg bg-muted/40 p-3 text-sm leading-6">
        Dal 2025 Istat include anche gli alloggi privati in affitto gestiti
        senza attività d’impresa. I totali non sono direttamente confrontabili
        con gli anni precedenti.
      </p>
      <details className="rounded-lg border border-border px-3">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">
          Dati mese per mese
        </summary>
        <table className="mb-3 w-full table-fixed text-sm tabular-nums">
          <caption className="sr-only">
            Arrivi e pernottamenti per mese, Lamezia Terme, 2025
          </caption>
          <thead>
            <tr className="border-b border-border">
              <th className="w-[38%] py-2 text-left" scope="col">
                Mese
              </th>
              <th className="w-[24%] py-2 text-right" scope="col">
                Arrivi
              </th>
              <th className="py-2 text-right" scope="col">
                Notti
              </th>
            </tr>
          </thead>
          <tbody>
            {data.months.map(({ period, arrivals, nights }) => (
              <tr
                key={period}
                className="border-b border-border last:border-b-0"
              >
                <th
                  scope="row"
                  className="py-2 text-left font-medium capitalize"
                >
                  {monthName(period)}
                </th>
                <td className="py-2 text-right">{number.format(arrivals)}</td>
                <td className="py-2 text-right">{number.format(nights)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <div className="text-sm text-muted-foreground">
        <p>
          Fonte: Istat, Movimento dei clienti negli esercizi ricettivi. File
          comunale del 15 luglio 2026, verificato il 9 dicembre 2026.
          Elaborazione: selezione del comune e conversione in CSV.
        </p>
        <ul className="flex flex-wrap gap-x-4">
          <li>
            <a className={linkStyle} href={data.source.url}>
              File originale Istat (ZIP)
            </a>
          </li>
          <li>
            <a className={linkStyle} href={methodology}>
              Nota metodologica Istat
            </a>
          </li>
          <li>
            <a className={linkStyle} href={licence}>
              Licenza CC BY 4.0
            </a>
          </li>
        </ul>
      </div>
      <div className="border-t border-border pt-2 text-sm text-muted-foreground">
        <Link
          id="tourism-stays-to-dossier"
          className={linkStyle}
          href={TOURISM_DISCLOSURE_PROPOSAL_URL}
        >
          Vedi la richiesta di dati pubblici sul turismo
        </Link>
        <p>Il dataset è di Istat, non dell’Osservatorio comunale.</p>
      </div>
    </section>
  );
}
