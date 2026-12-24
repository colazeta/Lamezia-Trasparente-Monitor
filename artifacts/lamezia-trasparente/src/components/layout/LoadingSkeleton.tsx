import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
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
 * Una pagina intera. La pagina iniziale e gli atlanti hanno un impianto
 * proprio: lì resta riservato solo lo spazio, senza righe che poi spariscono.
 */
export function PageSkeleton({ path }: { path: string }) {
  const blank = /^\/(?:$|atlante-|lamezia-ciclabile)/.test(path);
  return (
    <div
      role="status"
      aria-live="polite"
      className="loading loading-page civic-wrap"
    >
      <span className="sr-only">Caricamento sezione…</span>
      {!blank && (
        <>
          <div aria-hidden="true">
            <Skeleton className="loading-title" />
            <Skeleton className="loading-line loading-short" />
            <Skeleton className="loading-search" />
          </div>
          <Rows rows={4} />
        </>
      )}
    </div>
  );
}
