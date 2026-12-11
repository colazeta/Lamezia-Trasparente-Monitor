import { ExternalLink } from "lucide-react";

const WASTE_ISPRA_SOURCE =
  "https://www.catasto-rifiuti.isprambiente.it/index.php?aa=2024&nomecom=Lamezia+Terme&nomeprov=Catanzaro&nomereg=Calabria&pg=detComune&providb=079&regid=18079160&regidb=18";
const WASTE_OPERATOR_REPORT =
  "https://www.lameziamultiservizi.it/wp-content/uploads/Relazione-sulla-gestione-2025-.pdf#page=12";

const WASTE_OPERATOR_CALENDAR =
  "https://www.lameziamultiservizi.it/ambiente/raccolta-differenziata/";
const NICASTRO_EVENING_WASTE_ORDER =
  "https://www.lameziamultiservizi.it/wp-content/uploads/Ordinanza_Sindacale_n_35_2026.pdf#page=2";
const WASTE_ZONE_CALENDARS = [
  ["Lamezia Centro", "viola"],
  ["Lamezia Sud 1", "bianca"],
  ["Lamezia Sud 2", "grigia"],
  ["Lamezia Sud 3", "arancione"],
  ["Zona Blu", "blu"],
  ["Zona Rossa", "rossa"],
  ["Zona Gialla", "gialla"],
  ["Zona Verde", "verde"],
] as const;
const LINK_CLASS =
  "inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export function WasteSourceReferences() {
  return (
    <section
      aria-labelledby="opendata-waste-sources"
      className="mb-8 rounded-xl border border-card-border bg-card p-4 sm:p-5"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">
        Servizi e dati
      </p>
      <h2
        id="opendata-waste-sources"
        className="mt-1 font-display text-lg font-bold text-foreground"
      >
        Rifiuti e raccolta differenziata
      </h2>
      <div className="mt-3 rounded-lg border border-border bg-muted/40 px-3 pt-3">
        <h3 className="text-sm font-semibold">Bar e ristoranti serali a Nicastro</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Solo per gli esercizi aperti la sera nelle vie indicate,
          l’ordinanza comunale n. 35 del 7 luglio 2026 prevede un calendario
          diverso da quello di zona.
        </p>
        <a className={LINK_CLASS} href={NICASTRO_EVENING_WASTE_ORDER}>
          Vie e orari nell’ordinanza (PDF)
          <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
      <details className="mt-3 rounded-lg border border-border px-3">
        <summary className="min-h-11 cursor-pointer content-center rounded-md text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          Apri il calendario per zona
        </summary>
        <ul className="grid gap-x-3 pb-2 sm:grid-cols-2">
          {WASTE_ZONE_CALENDARS.map(([label, fragment]) => (
            <li key={fragment}>
              <a className={LINK_CLASS} href={WASTE_OPERATOR_CALENDAR + "#" + fragment}>
                {label}
                <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
              </a>
            </li>
          ))}
        </ul>
      </details>
      <a className={LINK_CLASS} href={WASTE_OPERATOR_CALENDAR + "#zone-lamezia"}>
        Non conosci la zona? Apri la mappa
        <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
      <p className="mb-4 text-sm text-muted-foreground">
        Per festività o variazioni, controlla gli{" "}
        <a
          className="font-medium text-primary underline"
          href="https://www.lameziamultiservizi.it/news/"
        >
          avvisi del gestore
        </a>
        .
      </p>
      <h3 className="border-t border-border pt-3 text-sm font-semibold">Dati sulla raccolta</h3>
      <p className="mt-1 max-w-prose text-sm text-muted-foreground">
        ISPRA pubblica la serie comunale. Lamezia Multiservizi riporta
        separatamente i dati del gestore per il 2025. Non usare il dato
        del gestore per prolungare la serie ISPRA: i criteri di calcolo
        non sono documentati come equivalenti.
      </p>
      <ul className="mt-2">
        <li>
          <a
            className={LINK_CLASS}
            href={WASTE_ISPRA_SOURCE}
          >
            Serie comunale nel Catasto ISPRA
            <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
          </a>
        </li>
        <li>
          <a
            className={LINK_CLASS}
            href={WASTE_OPERATOR_REPORT}
          >
            Relazione Multiservizi 2025 (PDF)
            <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
          </a>
        </li>
      </ul>
    </section>
  );
}
