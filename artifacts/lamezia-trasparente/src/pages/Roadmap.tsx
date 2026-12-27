import { Link, useSearch } from "wouter";
import { ArrowRight, ChevronDown } from "lucide-react";
import { SectionCover } from "@/components/layout/SectionCover";
import { PageMeta } from "@/components/seo/PageMeta";
import { ROADMAP_MODULES, ROADMAP_STATUS_SUMMARY } from "@/data/roadmap";

const statuses = ROADMAP_STATUS_SUMMARY.map((entry) => ({
  ...entry,
  count: ROADMAP_MODULES.filter((item) => item.status === entry.status).length,
})).filter(({ count }) => count > 0);

export function Roadmap() {
  const filter = new URLSearchParams(useSearch()).get("stato");
  const current = statuses.find(({ status }) => status === filter);
  const modules = current
    ? ROADMAP_MODULES.filter(({ status }) => status === current.status)
    : ROADMAP_MODULES;

  return (
    <div className="civic-wrap pb-16">
      <PageMeta
        title="Sviluppi del progetto"
        description="Le sezioni di a Lumera, le fonti utilizzate, i limiti e le verifiche ancora da fare."
        path="/novita"
      />
      <SectionCover section="progetto" title="Sviluppi del progetto">
        <p>Le schede della vecchia Roadmap. Per gli aggiornamenti più recenti consulta la cronologia.</p>
        <Link href="/novita">Vai alle novità <ArrowRight size={17} aria-hidden="true" /></Link>
        <Link href="/metodologia">Come leggere i dati <ArrowRight size={17} aria-hidden="true" /></Link>
      </SectionCover>
      <nav className="flex flex-wrap gap-1 border-b pb-3" aria-label="Filtra le sezioni per stato">
        {[{ status: "", count: ROADMAP_MODULES.length }, ...statuses].map(({ status, count }) => (
          <Link
            key={status}
            href={status ? "/novita?vista=sezioni&stato=" + encodeURIComponent(status) : "/novita?vista=sezioni"}
            aria-current={(current?.status ?? "") === status ? "page" : undefined}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold hover:bg-accent aria-[current=page]:bg-foreground aria-[current=page]:text-background"
          >
            {status ? status.charAt(0).toUpperCase() + status.slice(1) : "Tutte"}
            <span className="tabular-nums">{count}</span>
          </Link>
        ))}
      </nav>
      <p role="status" className="my-4 text-sm text-muted-foreground">
        {current?.description ?? "La selezione è parziale. Le priorità possono cambiare e le date di pubblicazione restano aperte."}
      </p>
      <p className="mb-5 text-sm">
        Lo stato riguarda la sezione, senza garantire la completezza dei dati. I segnali non provano illeciti.
      </p>
      <h2 className="sr-only">Sezioni del progetto</h2>
      {modules.map((item) => (
        <details key={item.name} className="group border-t last:border-b">
          <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 py-4">
            <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <strong className="text-lg tracking-tight">{item.name}</strong>
              <span className="text-sm text-muted-foreground">{item.status}</span>
            </span>
            <ChevronDown size={20} aria-hidden="true" className="shrink-0 group-open:rotate-180" />
          </summary>
          <div className="max-w-3xl pb-5">
            <p>{item.description}</p>
            <dl className="my-4 grid gap-2 text-sm sm:grid-cols-[8rem_1fr]">
              <dt className="font-semibold">Limiti</dt>
              <dd>{item.limits}</dd>
              <dt className="font-semibold">Fonti</dt>
              <dd>{item.sources}</dd>
              <dt className="font-semibold">Prossimi passi</dt>
              <dd>{item.priority}</dd>
            </dl>
            {item.hrefs.map(({ href, label }) => {
              const Destination = href.startsWith("https://") ? "a" : Link;
              return (
                <Destination
                  key={href}
                  href={href}
                  className="civic-row font-semibold text-primary"
                >
                  <span>{label}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Destination>
              );
            })}
          </div>
        </details>
      ))}
    </div>
  );
}
