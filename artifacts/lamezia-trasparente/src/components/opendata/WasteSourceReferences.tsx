import { ExternalLink } from "lucide-react";

const WASTE_ISPRA_SOURCE =
  "https://www.catasto-rifiuti.isprambiente.it/index.php?aa=2024&nomecom=Lamezia+Terme&nomeprov=Catanzaro&nomereg=Calabria&pg=detComune&providb=079&regid=18079160&regidb=18";
const WASTE_OPERATOR_REPORT =
  "https://www.lameziamultiservizi.it/wp-content/uploads/Relazione-sulla-gestione-2025-.pdf#page=12";

export function WasteSourceReferences() {
  return (
    <section
      aria-labelledby="opendata-waste-sources"
      className="mb-8 rounded-xl border border-card-border bg-card p-4 sm:p-5"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">
        Fonti esterne
      </p>
      <h2
        id="opendata-waste-sources"
        className="mt-1 font-display text-lg font-bold text-foreground"
      >
        Rifiuti e raccolta differenziata
      </h2>
      <p className="mt-1 max-w-prose text-sm text-muted-foreground">
        ISPRA pubblica la serie comunale. Lamezia Multiservizi riporta
        separatamente i dati del gestore per il 2025. Non usare il dato
        del gestore per prolungare la serie ISPRA: i criteri di calcolo
        non sono documentati come equivalenti.
      </p>
      <ul className="mt-2">
        <li>
          <a
            className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            href={WASTE_ISPRA_SOURCE}
          >
            Serie comunale nel Catasto ISPRA
            <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
          </a>
        </li>
        <li>
          <a
            className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
