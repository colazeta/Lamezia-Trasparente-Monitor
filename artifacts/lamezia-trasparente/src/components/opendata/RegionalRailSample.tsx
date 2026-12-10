import { ExternalLink } from "lucide-react";

const REGIONAL_RAIL_SAMPLE_URL = "https://www.regione.calabria.it/wp-content/uploads/2025/10/Relazione-annuale-del-Trasporto-Pubblico-Locale-anno-2023.pdf#page=70";
// Three published station-level facts from table 11; this is not the RFI series.
const REGIONAL_RAIL_SAMPLE = [
  ["Lamezia Terme Centrale", "2.053"],
  ["Lamezia Terme Nicastro", "445"],
  ["Lamezia Terme Sambiase", "80,4"],
] as const;

export function RegionalRailSample() {
  return (
    <section
      aria-labelledby="opendata-regional-rail-sample"
      className="mb-8 rounded-xl border border-card-border bg-card p-4 sm:p-5"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">
        Dati storici · novembre 2023
      </p>
      <h2
        id="opendata-regional-rail-sample"
        className="mt-1 font-display text-lg font-bold text-foreground"
      >
        Salite e discese dai treni regionali
      </h2>
      <p className="mt-1 max-w-prose text-sm text-muted-foreground">
        Media giornaliera di salite e discese in cinque giorni feriali di una settimana
        di novembre 2023, sui soli treni regionali di competenza della Calabria.
      </p>
      <dl className="mt-3 grid gap-2 sm:grid-cols-3">
        {REGIONAL_RAIL_SAMPLE.map(([station, movements]) => (
          <div key={station} className="flex items-baseline justify-between gap-3 rounded-lg bg-muted/50 px-3 py-2 sm:block">
            <dt className="text-sm text-muted-foreground">{station}</dt>
            <dd className="text-lg font-semibold tabular-nums text-foreground">{movements}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 max-w-prose text-sm text-muted-foreground">
        Sono movimenti, non persone distinte. Il campione non misura il traffico attuale
        e non è direttamente confrontabile con le fasce RFI 2025.
      </p>
      <a
        className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        href={REGIONAL_RAIL_SAMPLE_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        Regione Calabria: leggi la tabella 11
        <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
    </section>
  );
}
