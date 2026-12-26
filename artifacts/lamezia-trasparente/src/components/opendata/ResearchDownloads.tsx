import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { Download, MapPinned } from "lucide-react";
import tourism from "@/data/lameziaTouristStays2025.json";
import population from "@/data/generated/lameziaIstatResidentsReference.json";
import { withPublicBasePath } from "@/lib/publicBasePath";

// Same IDs as the catalogue. Links work without a live API or a second request.
const stays = "lamezia-tourist-stays-2025";
const residents = "lamezia-demographic-trend";
const series = [
  { id: stays, title: "Arrivi e pernottamenti", period: tourism.year, coverage: "12 mesi" },
  { id: residents, title: "Residenti al 1° gennaio",
    period: `2019–${population.observations.at(-1)?.year}`, coverage: `${population.observations.length} anni` },
];
const number = new Intl.NumberFormat("it-IT");
const summer = tourism.months.slice(5, 8).reduce((sum, month) => sum + month.nights, 0);
const summerShare = new Intl.NumberFormat("it-IT", {
  style: "percent", maximumFractionDigits: 1,
}).format(summer / tourism.totals.nights);

function file(id: string, format: "csv" | "zip") {
  return withPublicBasePath(`/ricerca/${id}/${id}.${format}`);
}

export function ResearchPackage({ id }: { id: string }) {
  const item = series.find((row) => row.id === id);
  if (!item) return null;
  return (
    <a className="od-inline-link" href={file(id, "zip")} download
      aria-label={`Pacchetto di ricerca ZIP · ${item.title} · ${item.period}`}>
      <Download size={16} aria-hidden="true" /> ZIP ricerca
    </a>
  );
}

export function ResearchDownloads() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.location.hash !== "#ricerca") return;
    const frame = requestAnimationFrame(() => section.current?.scrollIntoView?.());
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section ref={section} id="ricerca" aria-labelledby="ricerca-title"
      className="mb-8 scroll-mt-24 border-y border-border py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 id="ricerca-title" className="font-display text-2xl font-bold">Dati per la ricerca</h2>
        <span className="text-sm text-muted-foreground">Lamezia Terme · ISTAT · CC BY 4.0</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Ogni ZIP contiene dati, dizionario, fonti, metodo, controlli e citazione.</p>
      <div className="mt-3 grid gap-x-8 gap-y-3 md:grid-cols-2">
        {series.map(({ id, title, period, coverage }) => (
          <article key={id} className="border-t border-border pt-3">
            <h3 className="font-semibold">
              <Link className="hover:underline" href={`/opendata?dataset=${id}`}>{title} · {period}</Link>
            </h3>
            <div className="od-links">
              <a href={file(id, "csv")} download aria-label={`CSV · ${title} · ${period}`}>
                <Download size={16} aria-hidden="true" />CSV · {coverage}
              </a>
              <ResearchPackage id={id} />
            </div>
            {id === stays ? (
              <>
                <p className="text-sm">Da giugno ad agosto il <strong>{summerShare}</strong> delle notti registrate nel {tourism.year}.</p>
                <details className="text-sm">
                  <summary className="min-h-11 cursor-pointer py-3 font-medium text-primary">Come si calcola</summary>
                  <p>{number.format(summer)} pernottamenti estivi divisi per {number.format(tourism.totals.nights)} pernottamenti annui, in percentuale.</p>
                  <p className="mt-1 text-muted-foreground">Nel 2025 rientrano anche gli affitti privati non imprenditoriali. Il confronto con gli anni precedenti è limitato.</p>
                </details>
              </>
            ) : (
              <>
                <p className="text-sm">Totali comunali. La mappa mostra il censimento 2021 per sezione.</p>
                <Link className="od-inline-link" href="/atlante-territoriale?vista=1&layers=census-sections&indicatore=residenti-2021">
                  <MapPinned size={16} aria-hidden="true" /> Residenti sulla mappa
                </Link>
              </>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
