import { ExternalLink } from "lucide-react";
import { TemporaryRoadNotices } from "@/components/opendata/TemporaryRoadNotices";

export function MobilityTravelInformation() {
  return (
    <section
      aria-labelledby="opendata-travel-information"
      className="mb-6 rounded-xl border border-card-border bg-card p-4 sm:p-5"
    >
      <h2
        id="opendata-travel-information"
        className="font-display text-lg font-bold text-foreground"
      >
        Orari e avvisi di viaggio
      </h2>
      <h3 className="mt-3 text-sm font-bold text-foreground">
        Autobus urbani e navetta aeroportuale
      </h3>
      <p className="mt-1 max-w-prose text-sm text-muted-foreground">
        Per la navetta aeroporto–stazione e le coincidenze con gli autobus
        urbani, verifica gli orari e gli avvisi di Lamezia Multiservizi,
        soprattutto nei festivi. I dati regionali consultati non coprono
        tutte le linee urbane e non bastano per calcolare le coincidenze.
      </p>
      <a
        className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        href="https://www.lameziamultiservizi.it/trasporti/orari-e-linee/"
      >
        Consulta gli orari del gestore
        <ExternalLink aria-hidden="true" className="h-4 w-4" />
      </a>
      <div className="mt-3 border-t border-card-border pt-3">
        <h3 className="text-sm font-bold text-foreground">
          Treni e bus sostitutivi
        </h3>
        <p className="mt-1 max-w-prose text-sm text-muted-foreground">
          Per le variazioni programmate dei treni e gli eventuali bus
          sostitutivi, consulta gli avvisi ufficiali prima di partire.
        </p>
        <a
          className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          href="https://www.trenitalia.com/it/informazioni/lavori-programmati.html?region-lp=calabria"
        >
          Avvisi Trenitalia per la Calabria
          <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
      <TemporaryRoadNotices />
    </section>
  );
}
