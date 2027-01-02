import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ChevronDown, Download, MapPinned } from "lucide-react";
import tourism from "@/data/lameziaTouristStays2025.json";
import population from "@/data/generated/lameziaIstatResidentsReference.json";
import { researchFile } from "@/data/openDataPrimaryDownload";

import type { ResearchKind } from "./ResearchPreview";
import { ResearchEditions } from "./ResearchEditions";
import census from "../../../../../data/processed/territorio/istat_sezioni_censimento_lamezia.metadata.json";
import { LAMEZIA_HOUSEHOLD_COMPOSITION_2023_DATA as families } from "@/data/lameziaHouseholdComposition2023";

const PreviewTable = lazy(async () => ({ default: (await import("./ResearchPreview")).PreviewTable }));

// Same IDs as the catalogue. Links work without a live API or a second request.
const stays = "lamezia-tourist-stays-2025";
const residents = "lamezia-demographic-trend";
const sections = "istat-census-sections-lamezia-2023";
const households = "lamezia-household-composition-2023";
const series = [
  { id: stays, title: "Arrivi e pernottamenti", period: tourism.year,
    kind: "month", count: tourism.months.length, unit: "mesi" },
  { id: residents, title: "Residenti al 1° gennaio", period: `2019–${population.observations.at(-1)?.year}`,
    kind: "year", count: population.observations.length, unit: "anni" },
  { id: sections, title: "Residenti, famiglie e abitazioni per sezione", period: "2021 e 2023",
    kind: "section", count: census.counts.outputFeatures, unit: "sezioni" },
  { id: households, title: "Famiglie per numero di componenti", period: families.referenceYear,
    kind: "household", count: families.byComponents.length, unit: "classi" },
] satisfies { id: string; title: string; period: string | number; kind: ResearchKind; count: number; unit: string }[];
const number = new Intl.NumberFormat("it-IT", { useGrouping: "always" });
const summer = tourism.months.slice(5, 8).reduce((sum, month) => sum + month.nights, 0);
const summerShare = new Intl.NumberFormat("it-IT", {
  useGrouping: "always",
  style: "percent", maximumFractionDigits: 1,
}).format(summer / tourism.totals.nights);

export function ResearchPackage({ id }: { id: string }) {
  const item = series.find((row) => row.id === id);
  if (!item) return null;
  return (
    <a className="od-inline-link" href={researchFile(id, "zip")} download
      aria-label={`Pacchetto di ricerca ZIP · ${item.title} · ${item.period}`}>
      <Download size={16} aria-hidden="true" /> ZIP ricerca
    </a>
  );
}

export function ResearchPreview({ id }: { id: string }) {
  const item = series.find((row) => row.id === id);
  const [open, setOpen] = useState(false);
  if (!item) return null;
  return (
    <div className="ds-explore min-w-0">
      {item.kind === "section" && (
        <p id="census-comparison-limit" className="mt-1 text-sm text-muted-foreground">
          La geocodifica è cambiata. Confronta solo le {census.counts.matchedBoth} sezioni con dati in entrambi gli anni.
        </p>
      )}
      <button type="button" aria-expanded={open}
        aria-describedby={item.kind === "section" ? "census-comparison-limit" : undefined}
        aria-controls={`preview-${id}`} onClick={() => setOpen(!open)}>
        <span>{open ? "Chiudi i filtri" : "Filtra i dati"}<span className="sr-only"> · {item.title}</span></span>
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      <div id={`preview-${id}`} hidden={!open}>
        {open && (
          <Suspense fallback={<ListSkeleton label="Caricamento della tabella…" rows={3} />}>
            <PreviewTable key={id} {...item} />
          </Suspense>
        )}
      </div>
    </div>
  );
}

export function ResearchDownloads() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    let frame = 0;
    function reveal() {
      if (window.location.hash !== "#ricerca") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (window.location.hash === "#ricerca") section.current?.scrollIntoView?.({ block: "start" });
      });
    }
    reveal();
    // Global search may return to the same already-mounted archive.
    // Native fragment links scroll by themselves, so do not listen to hashchange.
    window.addEventListener("pushState", reveal);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pushState", reveal);
    };
  }, []);

  return (
    <section ref={section} id="ricerca" tabIndex={-1} aria-labelledby="ricerca-title"
      className="my-8 scroll-mt-24 border-y border-border py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 id="ricerca-title" className="title-section">Dati per la ricerca</h2>
        <span className="text-sm text-muted-foreground">Lamezia Terme · ISTAT · CC BY 4.0 salvo diversa indicazione</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Ogni ZIP contiene dati, dizionario, fonti, metodo, controlli e citazione.</p>
      <div className="mt-3 grid gap-x-8 gap-y-3 md:grid-cols-2">
        {series.map(({ id, title, period, count, unit }) => (
          <article key={id} className="min-w-0 border-t border-border pt-3">
            <h3 className="font-semibold">
              <Link className="underline decoration-border underline-offset-4 hover:decoration-current" href={`/opendata?dataset=${id}`}>{title} · {period}</Link>
            </h3>
            <div className="od-links">
              <a href={researchFile(id, "csv")} download aria-label={`CSV · ${title} · ${period}`}>
                <Download size={16} aria-hidden="true" />CSV · {count} {unit}
              </a>
              <a href={researchFile(id, "xlsx")} download aria-label={`Excel XLSX · ${title} · ${period}`}>
                <Download size={16} aria-hidden="true" />Excel
              </a>
              <ResearchPackage id={id} />
            </div>
            {id === stays ? (
              <>
                <p className="text-sm">Da giugno ad agosto il <strong>{summerShare}</strong> delle notti registrate nel {tourism.year}.</p>
                <p className="mt-1 text-sm text-muted-foreground">Nel 2025 rientrano anche gli affitti privati non imprenditoriali. Il confronto con gli anni precedenti è limitato.</p>
                <details className="text-sm">
                  <summary className="min-h-11 cursor-pointer py-3 font-medium text-primary">Come si calcola</summary>
                  <p>{number.format(summer)} pernottamenti estivi divisi per {number.format(tourism.totals.nights)} pernottamenti annui, in percentuale.</p>
                </details>
              </>
            ) : id === residents ? (
              <>
                <p className="text-sm">Totali comunali. La mappa mostra il censimento 2021 per sezione.</p>
                <Link className="od-inline-link" href="/atlante-territoriale?vista=1&layers=census-sections&indicatore=residenti-2021">
                  <MapPinned size={16} aria-hidden="true" /> Residenti sulla mappa
                </Link>
              </>
            ) : id === sections ? (
              <p className="text-sm">Dati per {census.counts.matched2021} sezioni nel 2021 e {census.counts.matchedVariables} nel 2023. Confini del 2021.</p>
            ) : (
              <p className="text-sm">{number.format(families.totalHouseholds)} famiglie al 31 dicembre {families.referenceYear}. La classe 6+ comprende sei o più componenti.</p>
            )}
            <ResearchPreview id={id} />
          </article>
        ))}
      </div>
      <ResearchEditions />
    </section>
  );
}
