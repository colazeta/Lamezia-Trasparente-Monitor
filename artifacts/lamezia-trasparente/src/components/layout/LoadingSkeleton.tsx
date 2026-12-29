import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { findPlace } from "./navState";
import "./branches.css";
import "./sectionCover.css";
import "./loadingSkeleton.css";

/*
 * L'unica attesa del sito pubblico. Ogni sagoma occupa il posto di ciò che
 * sta arrivando, così la pagina non salta quando i dati compaiono.
 */

function Rows({ rows }: { rows: number }) {
  return (
    <div aria-hidden="true" className="loading-rows">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index}>
          <Skeleton className="loading-stamp" />
          <div>
            <Skeleton className="loading-line" />
            <Skeleton className="loading-line loading-short" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Un elenco dentro una pagina già visibile. */
export function ListSkeleton({
  label,
  rows = 4,
}: {
  label: string;
  rows?: number;
}) {
  return (
    <div role="status" className="loading">
      <span className="sr-only">{label}</span>
      <Rows rows={rows} />
    </div>
  );
}

/** Una mappa: `className` porta la stessa altezza della mappa vera. */
export function MapSkeleton({ className }: { className: string }) {
  return (
    <div role="status" className="loading">
      <span className="sr-only">Caricamento della mappa…</span>
      <Skeleton aria-hidden="true" className={cn("w-full", className)} />
    </div>
  );
}

/**
 * Una pagina intera. La fascia ha subito il colore e l'altezza di quella che
 * arriva: passando da una sezione all'altra lo schermo non lampeggia di bianco.
 * La pagina iniziale, le aperture, gli atlanti e le pagine con un'opera propria
 * hanno un impianto diverso: lì resta riservato solo lo spazio.
 */
const OWN =
  /^\/(?:$|esplora|atlante-|lamezia-ciclabile|programmazione|promessometro|natale|stagioni|vocabolario|leggende|grammatica|poesie|tracce)/;
const PLAIN = /^\/opendata/;

export function PageSkeleton({ path }: { path: string }) {
  const own = OWN.test(path);
  const root = `/${path.split("/")[1] ?? ""}`;
  return (
    <div role="status" aria-live="polite" className="loading-page civic-wrap">
      {!own && !PLAIN.test(path) && (
        <div
          aria-hidden="true"
          className="lumera-cover"
          data-ramo={findPlace(root)?.branch.slug ?? "progetto"}
        />
      )}
      <span className="sr-only">Caricamento sezione…</span>
      {!own && (
        <div className="loading">
          <Skeleton aria-hidden="true" className="loading-search" />
          <Rows rows={4} />
        </div>
      )}
    </div>
  );
}
