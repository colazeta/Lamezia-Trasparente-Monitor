import { useState } from "react";
import snapshot from "@/data/donazioneMidollo2025.json";

const fmt = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1 });
type Metric = "recruitment_index" | "donation_index";

export function BoneMarrowDonationDatasetCard() {
  const [metric, setMetric] = useState<Metric>("recruitment_index");
  const calabria = snapshot.regions.find((row) => row.name === "Calabria")!;
  const rows = [...snapshot.regions].sort((a, b) => b[metric] - a[metric]);
  const max = Math.max(...rows.map((row) => row[metric]), snapshot.national[metric]);
  const unit = metric === "recruitment_index" ? snapshot.units.recruitment : snapshot.units.donation;
  return (
    <section className="space-y-5" aria-labelledby="donazione-midollo-heading">
      <div>
        <h3 id="donazione-midollo-heading" className="text-xl font-bold">Donazione di midollo osseo · {snapshot.year}</h3>
        <p className="text-sm text-muted-foreground mt-1">Registro IBMDR: confronto territoriale, non numero di soci ADMO.</p>
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border p-3">
          <dt className="text-sm text-muted-foreground">Reclutamento · Calabria / Italia</dt>
          <dd className="text-2xl font-bold">{fmt.format(calabria.recruitment_index)} / {fmt.format(snapshot.national.recruitment_index)}</dd>
          <dd className="text-xs text-muted-foreground">per 10.000 residenti 18–35 anni</dd>
        </div>
        <div className="rounded-lg border border-border p-3">
          <dt className="text-sm text-muted-foreground">Donazione · Calabria / Italia</dt>
          <dd className="text-2xl font-bold">{fmt.format(calabria.donation_index)} / {fmt.format(snapshot.national.donation_index)}</dd>
          <dd className="text-xs text-muted-foreground">per 10.000 donatori selezionabili</dd>
        </div>
      </dl>
      <div>
        <label htmlFor="donazione-midollo-metric" className="block text-sm font-semibold">Indicatore da confrontare</label>
        <select id="donazione-midollo-metric" className="mt-1 min-h-11 rounded-md border border-border bg-background px-3 text-foreground" value={metric} onChange={(e) => setMetric(e.target.value as Metric)}>
          <option value="recruitment_index">Indice di reclutamento</option>
          <option value="donation_index">Indice di donazione</option>
        </select>
        <p className="mt-2 text-sm text-muted-foreground">{unit}. Italia: <strong>{fmt.format(snapshot.national[metric])}</strong>.</p>
        <ul className="mt-3 space-y-2" aria-label="Confronto regionale">
          {rows.map((row) => (
            <li key={row.name} className={"grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_3rem] items-center gap-2 text-sm " + (row.name === "Calabria" ? "font-bold" : "")}>
              <span>{row.name}</span>
              <span aria-hidden="true" className="h-3 rounded bg-muted overflow-hidden"><span className="block h-full rounded bg-primary" style={{ width: `${100 * row[metric] / max}%`, opacity: row.name === "Calabria" ? 1 : .55 }} /></span>
              <span className="text-right tabular-nums">{fmt.format(row[metric])}</span>
            </li>
          ))}
        </ul>
      </div>
      <section className="rounded-lg border border-border p-4" aria-labelledby="donazione-midollo-local">
        <h4 id="donazione-midollo-local" className="font-bold">Lamezia Terme</h4>
        <p className="mt-1 text-sm">Donatori attivi, nuove iscrizioni e donazioni dei residenti: <strong>dato comunale non disponibile</strong>.</p>
        <p className="mt-2 text-sm text-muted-foreground">Polo di reclutamento: {snapshot.local.recruitment_site.name}, {snapshot.local.recruitment_site.address}.</p>
        <a className="inline-flex min-h-11 items-center text-sm text-primary underline" href={snapshot.local.recruitment_site.source_url}>Elenco ufficiale dei poli IBMDR</a>
      </section>
      <details className="rounded-lg border border-border px-4">
        <summary className="min-h-11 cursor-pointer content-center font-semibold">Iniziative locali rintracciate ({snapshot.local.campaigns.length})</summary>
        <p className="text-sm text-muted-foreground">Inventario parziale di eventi annunciati o documentati; nessun conteggio di nuovi iscritti pubblicato nelle fonti citate.</p>
        <ul className="divide-y divide-border">
          {snapshot.local.campaigns.map((event) => (
            <li key={event.start} className="py-3 text-sm">
              <a className="text-primary underline" href={event.source_url}>{event.start}{event.end !== event.start ? ` – ${event.end}` : ""} · {event.venue}</a>
              <p>{event.kind} · {event.status}</p>
            </li>
          ))}
        </ul>
      </details>
      <p className="text-sm text-muted-foreground">I tassi descrivono il reclutamento e le donazioni, non la solidarietà individuale. I denominatori sono diversi; il confronto non dimostra le cause delle differenze. Abruzzo e Molise sono accorpati dalla fonte.</p>
      <a className="inline-flex min-h-11 items-center text-sm text-primary underline" href={snapshot.source.url}>Fonte: IBMDR, Annual Report 2025, pp. 3 e 8</a>
    </section>
  );
}
