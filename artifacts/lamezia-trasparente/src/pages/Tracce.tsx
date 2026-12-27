import { lazy, Suspense, useEffect } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Link, useSearch } from "wouter";
import { textures } from "@/assets/tracce";
import castle from "@/assets/tracce/castello.webp";
import { MapSkeleton } from "@/components/layout/LoadingSkeleton";
import { MoreLinks } from "@/components/tracce/MoreLinks";
import { periods, type Source } from "@/data/tracce";
import { comparisons } from "@/lib/historyInventory";
import { placeHref } from "@/data/tracceLuoghi";
import "./tracce.css";

const History = lazy(() => import("./LameziaNelTempo").then(m => ({ default: m.LameziaNelTempo })));
const Places = lazy(() => import("@/components/tracce/Places"));

function SourceLink({ source }: { source: Source }) {
  return (
    <a href={source.url} target="_blank" rel="noopener noreferrer">
      <span className="sr-only">Fonte: </span>
      {source.label} <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}

function Timeline() {
  // The page loads after the browser has looked for the anchor.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView?.();
  }, []);
  return (
    <>
      {periods.map((p) => (
        <section
          key={p.id}
          id={p.id}
          className="tr-period"
          aria-labelledby={"tr-" + p.id}
        >
          <div
            className="tr-core"
            aria-hidden="true"
            style={
              { "--tile": `url("${textures[p.id]}")` } as React.CSSProperties
            }
          >
            <svg viewBox="0 0 240 16" preserveAspectRatio="none">
              <path d="M0 7C22 2 38 12 63 8S104 3 126 8S170 13 192 7S226 4 240 9" />
            </svg>
          </div>
          <div className="tr-layer">
            <h2 id={"tr-" + p.id}>{p.name}</h2>
            <p className="tr-years">{p.years}</p>
            {p.sights.map((s) => (
              <article
                className={s.heard ? "tr-find tr-heard" : "tr-find"}
                id={s.id}
                key={s.id}
              >
                <h3>{s.title}</h3>
                {s.site && (
                  <p className="text-sm text-muted-foreground">
                    {s.site.kind} · {s.site.dating} · {s.site.confidence}
                    {!s.place && " · senza punto verificato"}
                  </p>
                )}
                <p>{s.text}</p>
                <p className="tr-links">
                  {s.related && <MoreLinks items={s.related} />}
                  {s.place && (
                    <Link className="tr-more" href={placeHref(s.place)}>
                      <MapPin size={16} aria-hidden="true" />
                      <span>
                        Mappa<span className="sr-only">: {s.title}</span>
                      </span>
                    </Link>
                  )}
                  {s.sources.map((source) => (
                    <SourceLink key={source.url} source={source} />
                  ))}
                </p>
                {comparisons(s.id).map(({ sight, period }) => (
                  <a
                    className="block border-t py-3 text-sm underline"
                    href={"#" + sight.id}
                    key={sight.id}
                  >
                    Confronta · {period.name} · {sight.title} →
                  </a>
                ))}
              </article>
            ))}
            {p.note && <p className="tr-note">{p.note}</p>}
            {p.names && (
              <div className="tr-find tr-heard">
                <h3>Nomi di contrade</h3>
                <ul className="tr-words">
                  {p.names.items.map((n) => (
                    <li key={n.name}>
                      <Link href={placeHref(n.place)}>{n.name}</Link>
                      <span>{n.meaning}</span>
                    </li>
                  ))}
                </ul>
                <p className="tr-links">
                  <SourceLink source={p.names.source} />
                </p>
              </div>
            )}
            {p.words.length > 0 && (
              <div className="tr-find tr-heard">
                <h3>Parole</h3>
                <ul className="tr-words">
                  {p.words.map((w) => (
                    <li key={w.voce}>
                      <Link
                        href={"/vocabolario/?voce=" + encodeURIComponent(w.voce)}
                      >
                        {w.lemma.replace("'", "’")}
                      </Link>
                      <span>{w.italian}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      ))}
    </>
  );
}

export function Tracce() {
  const view = new URLSearchParams(useSearch()).get("vista");
  const onMap = view === "luoghi";
  if (view === "tempo") {
    return <Suspense fallback={<MapSkeleton className="tr-map-wait" />}><History /></Suspense>;
  }
  return (
    <div className="tr-page">
      <header>
        <img src={castle} width={562} height={216} alt="" />
        <div>
          <h1>
            Tracce <em>del Lametino</em>
          </h1>
          <nav className="tr-views" aria-label="Vista">
            <Link href="/tracce/" aria-current={onMap ? undefined : "page"}>
              Per epoca
            </Link>
            <Link
              href="/tracce/?vista=luoghi"
              aria-current={onMap ? "page" : undefined}
            >
              Per luogo
            </Link>
          </nav>
          <Link className="inline-block py-3 underline" href="/tracce/?vista=tempo">Atlante storico · Lamezia nel tempo →</Link>
          <p>
            {onMap
              ? "Scegli un luogo e leggi gli strati che conserva."
              : "Più scendi, più torni indietro nel tempo."}
          </p>
          <ul className="tr-key" aria-label="Legenda">
            <li>da vedere</li>
            <li className="tr-heard">da ascoltare</li>
            {onMap && <li className="tr-near">zona indicativa</li>}
          </ul>
          {!onMap && (
            <nav aria-label="Periodi">
              <ul className="tr-index">
                {periods.map((p) => (
                  <li key={p.id}>
                    <a href={"#" + p.id}>{p.name}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </header>

      {onMap ? (
        <Suspense fallback={<MapSkeleton className="tr-map-wait" />}>
          <Places />
        </Suspense>
      ) : (
        <Timeline />
      )}

      <p className={onMap ? "tr-end tr-wide" : "tr-end"}>
        Raccolta parziale. Le origini di parole e contrade sono proposte di
        repertori locali, da verificare.
        {onMap &&
          " Le posizioni vengono da OpenStreetMap, dall’ISTAT e dal Catalogo dei beni culturali. Prima di una visita, verifica che il luogo sia accessibile."}
      </p>
    </div>
  );
}
