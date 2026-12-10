import { Link } from "wouter";
import data from "@/data/lameziaTouristStays2025.json";
import { TOURISM_DISCLOSURE_PROPOSAL_URL } from "@/data/tourismDataContext";

const number = new Intl.NumberFormat("it-IT");
const month = new Intl.DateTimeFormat("it-IT", { month: "long", timeZone: "UTC" });
const licence = "https://creativecommons.org/licenses/by/4.0/";
const methodology = "https://esploradati.istat.it/RefMeta/template/GenericMetadataTemplate.html?BaseUrlMDA=https%3A%2F%2Fesploradati.istat.it%2FMETADATA_API&lang=it&metadataSetId=MS_ISTAT_TOPMETA2&nodeId=DW&reportId=DCSC_TUR_C1";
const linkStyle = "inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline underline-offset-4";

export function TouristStaysDatasetCard() {
  return (
    <section aria-labelledby="tourist-stays-heading" className="space-y-4 rounded-xl border border-card-border bg-card p-4 sm:p-5">
      <div>
        <h3 id="tourist-stays-heading" className="font-display text-xl font-bold">Arrivi e pernottamenti nel 2025</h3>
        <p className="mt-1 text-sm text-muted-foreground">Lamezia Terme · Gennaio–dicembre 2025</p>
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border p-3">
          <dt className="text-sm font-semibold">Arrivi</dt>
          <dd className="text-2xl font-bold tabular-nums">{number.format(data.totals.arrivals)}</dd>
          <dd className="text-sm text-muted-foreground">Registrazioni all’arrivo nelle strutture, non persone uniche.</dd>
        </div>
        <div className="rounded-lg border border-border p-3">
          <dt className="text-sm font-semibold">Pernottamenti</dt>
          <dd className="text-2xl font-bold tabular-nums">{number.format(data.totals.nights)}</dd>
          <dd className="text-sm text-muted-foreground">Notti trascorse nelle strutture, chiamate «presenze» da Istat.</dd>
        </div>
      </dl>
      <p className="rounded-lg bg-muted/40 p-3 text-sm leading-6">
        Dal 2025 Istat include anche gli alloggi privati in affitto gestiti senza attività d’impresa.
        I totali non sono direttamente confrontabili con gli anni precedenti.
      </p>
      <details className="rounded-lg border border-border px-3">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Dati mese per mese</summary>
        <table className="mb-3 w-full table-fixed text-sm tabular-nums">
          <caption className="sr-only">Arrivi e pernottamenti per mese, Lamezia Terme, 2025</caption>
          <thead>
            <tr className="border-b border-border">
              <th className="w-[38%] py-2 text-left" scope="col">Mese</th>
              <th className="w-[24%] py-2 text-right" scope="col">Arrivi</th>
              <th className="py-2 text-right" scope="col">Notti</th>
            </tr>
          </thead>
          <tbody>
            {data.months.map(({ period, arrivals, nights }) => (
              <tr key={period} className="border-b border-border last:border-b-0">
                <th scope="row" className="py-2 text-left font-medium capitalize">{month.format(new Date(`${period}-01T00:00:00Z`))}</th>
                <td className="py-2 text-right">{number.format(arrivals)}</td>
                <td className="py-2 text-right">{number.format(nights)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <div className="text-sm text-muted-foreground">
        <p>Fonte: Istat, Movimento dei clienti negli esercizi ricettivi. File comunale del 15 luglio 2026, verificato il 9 dicembre 2026. Elaborazione: selezione del comune e conversione in CSV.</p>
        <ul className="flex flex-wrap gap-x-4">
          <li><a className={linkStyle} href={data.source.url}>File originale Istat (ZIP)</a></li>
          <li><a className={linkStyle} href={methodology}>Nota metodologica Istat</a></li>
          <li><a className={linkStyle} href={licence}>Licenza CC BY 4.0</a></li>
        </ul>
      </div>
      <div className="border-t border-border pt-2 text-sm text-muted-foreground">
        <Link id="tourism-stays-to-dossier" className={linkStyle} href={TOURISM_DISCLOSURE_PROPOSAL_URL}>
          Vedi la richiesta di dati pubblici sul turismo
        </Link>
        <p>Il dataset è di Istat, non dell’Osservatorio comunale.</p>
      </div>
    </section>
  );
}
