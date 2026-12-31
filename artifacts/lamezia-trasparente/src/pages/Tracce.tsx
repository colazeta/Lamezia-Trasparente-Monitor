import { useEffect } from "react";
import { ArrowUpRight, ChevronDown, MapPin, Search } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import { textures } from "@/assets/tracce";
import castle from "@/assets/tracce/castello.webp";
import { Luoghi } from "@/components/tracce/Luoghi";
import { MoreLinks } from "@/components/tracce/MoreLinks";
import { traceHref, type Sight, type Source } from "@/data/tracce";
import { placeHref, places } from "@/data/tracceLuoghi";
import { chronology, dateOf, kindOf, spans, summaries } from "@/data/tracceTempo";
import { comparisons } from "@/lib/historyInventory";
import "./tracce.css";

const START = -700;
const END = 2026;
const at = (year: number) => ((year - START) / (END - START)) * 100;
const ticks: [year: number, label: string][] = [
  [-500, "500 a.C."],
  [1, "1"],
  [500, "500"],
  [1000, "1000"],
  [1500, "1500"],
];
/** Una riga sottile per ogni anno scritto in cima. */
const grid = ticks
  .map(([year]) => `linear-gradient(hsl(var(--border)) 0 0) ${at(year)}% 0 / 1px 100% no-repeat`)
  .join(", ");

const fold = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").replace(/[’']/g, " ").toLowerCase();
const haystack = new Map(
  chronology.flatMap((p) =>
    p.sights.map((s) => [
      s.id,
      fold([s.title, s.text, dateOf(s), p.name, s.site?.name, s.place && places[s.place].name].join(" ")),
    ]),
  ),
);

function SourceLink({ source }: { source: Source }) {
  return (
    <a href={source.url} target="_blank" rel="noopener noreferrer">
      <span className="sr-only">Fonte: </span>
      {source.label} <ArrowUpRight size={15} aria-hidden />
    </a>
  );
}

/** Quanto è durata ogni epoca, tutte sulla stessa scala. */
function Overview() {
  return (
    <nav className="tr-scala" aria-label="Periodi">
      <div className="tr-anni" aria-hidden>
        {ticks.map(([year, label]) => (
          <span key={year} style={{ left: at(year) + "%" }}>
            {label}
          </span>
        ))}
      </div>
      <ol>
        {chronology.map((p) => {
          const [from, to] = spans[p.id];
          return (
            <li key={p.id}>
              <a href={"#" + p.id}>
                <span>
                  <strong>{p.name}</strong>
                  <small>{p.years}</small>
                </span>
                <span className="tr-corsia" aria-hidden style={{ background: grid }}>
                  <i
                    data-prima={p.id === "origini" || undefined}
                    style={{ left: at(from) + "%", width: Math.max(1.2, at(to) - at(from)) + "%" }}
                  />
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Trace({ sight, open, found }: { sight: Sight; open: boolean; found: boolean }) {
  return (
    <details className="tr-voce" id={sight.id} data-tipo={kindOf(sight)} open={open || undefined}>
      <summary>
        <small>{dateOf(sight)}</small>
        <strong>{sight.title}</strong>
        <ChevronDown size={18} aria-hidden />
      </summary>
      <div>
        <p>{sight.text}</p>
        {sight.site && ["ipotizzato", "discusso"].includes(sight.site.confidence) && (
          <p className="tr-poco">
            {sight.site.confidence === "discusso"
              ? "Gli studiosi non sono d’accordo."
              : "È un’ipotesi."}
          </p>
        )}
        <p className="tr-links">
          {sight.place && (
            <Link className="tr-more" href={placeHref(sight.place)}>
              <MapPin size={16} aria-hidden />
              <span>
                {places[sight.place].name}
                <span className="sr-only"> sulla mappa</span>
              </span>
            </Link>
          )}
          {sight.related && <MoreLinks items={sight.related} />}
          {comparisons(sight.id).map(({ sight: other }) => {
            const text = <>Confronta con «{other.title}»</>;
            // Dentro una ricerca l’altra traccia può non esserci: si torna alla linea intera.
            return found ? (
              <Link className="tr-more" href={traceHref(other.id)} key={other.id}>
                {text}
              </Link>
            ) : (
              <a className="tr-more" href={"#" + other.id} key={other.id}>
                {text}
              </a>
            );
          })}
          {sight.sources.map((source) => (
            <SourceLink key={source.url} source={source} />
          ))}
        </p>
      </div>
    </details>
  );
}

/** Le ancore aprono la traccia, da un’altra pagina e da un confronto. */
function useAnchors(query: string) {
  useEffect(() => {
    function reach() {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (!target) return;
      if (target instanceof HTMLDetailsElement) target.open = true;
      target.scrollIntoView?.();
    }
    reach();
    window.addEventListener("hashchange", reach);
    return () => window.removeEventListener("hashchange", reach);
  }, [query]);
}

function Timeline() {
  const [path, navigate] = useLocation();
  const query = new URLSearchParams(useSearch()).get("q") ?? "";
  useAnchors(query);
  const words = fold(query).split(/\s+/).filter(Boolean);
  const layers = chronology
    .map((period) => ({
      period,
      sights: period.sights.filter((s) => words.every((w) => haystack.get(s.id)!.includes(w))),
    }))
    .filter(({ sights }) => !words.length || sights.length > 0);
  const total = layers.reduce((n, layer) => n + layer.sights.length, 0);
  return (
    <>
      {!words.length && <Overview />}
      <label className="tr-cerca civic-search">
        <Search size={18} aria-hidden />
        <input
          type="search"
          aria-label="Cerca nelle tracce"
          placeholder="Terina, monete, mulino…"
          value={query}
          onChange={(e) =>
            navigate(path + (e.target.value ? "?q=" + encodeURIComponent(e.target.value) : ""), {
              replace: true,
            })
          }
        />
      </label>
      {words.length > 0 && (
        <p className="tr-poco" role="status">
          {total === 0 ? "Nessuna traccia trovata" : total === 1 ? "1 traccia" : total + " tracce"}
        </p>
      )}
      {layers.map(({ period: p, sights }) => (
        <section key={p.id} id={p.id} className="tr-period" aria-labelledby={"tr-" + p.id}>
          <div
            className="tr-core"
            aria-hidden
            style={{ "--tile": `url("${textures[p.id]}")` } as React.CSSProperties}
          >
            <svg viewBox="0 0 240 16" preserveAspectRatio="none">
              <path d="M0 7C22 2 38 12 63 8S104 3 126 8S170 13 192 7S226 4 240 9" />
            </svg>
          </div>
          <div className="tr-layer">
            <header className="tr-epoca">
              <h2 id={"tr-" + p.id}>{p.name}</h2>
              <p>{p.years}</p>
            </header>
            {!words.length && <p className="tr-inizio">{summaries[p.id]}</p>}
            {sights.map((s) => (
              <Trace
                key={s.id}
                sight={s}
                open={words.length > 0 && total < 4}
                found={words.length > 0}
              />
            ))}
            {!words.length && p.names && (
              <details className="tr-voce" data-tipo="nome">
                <summary>
                  <small>Nomi greci</small>
                  <strong>Le contrade</strong>
                  <ChevronDown size={18} aria-hidden />
                </summary>
                <div>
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
              </details>
            )}
            {!words.length && p.words.length > 0 && (
              <div className="tr-lessico">
                <h3>Parole rimaste</h3>
                <ul className="tr-words">
                  {p.words.map((w) => (
                    <li key={w.voce}>
                      <Link href={"/vocabolario/?voce=" + encodeURIComponent(w.voce)}>
                        {w.lemma.replace("'", "’")}
                      </Link>
                      <span>{w.italian}</span>
                    </li>
                  ))}
                </ul>
                {p.note && <p className="tr-poco">{p.note}</p>}
              </div>
            )}
          </div>
        </section>
      ))}
    </>
  );
}

export function Tracce() {
  // Gli indirizzi di «Lamezia nel tempo» arrivano sulla linea del tempo.
  const onMap = new URLSearchParams(useSearch()).get("vista") === "luoghi";
  return (
    <div className="tr-page">
      <header>
        <img src={castle} width={562} height={216} alt="" />
        <div>
          <h1>
            Tracce <em>del Lametino</em>
          </h1>
          <nav className="tr-views civic-views" aria-label="Vista">
            <Link href="/tracce/" aria-current={onMap ? undefined : "page"}>
              Linea del tempo
            </Link>
            <Link href="/tracce/?vista=luoghi" aria-current={onMap ? "page" : undefined}>
              Mappa
            </Link>
          </nav>
        </div>
      </header>
      {onMap ? <Luoghi /> : <Timeline />}
      <p className="tr-end">
        Raccolta parziale. Molte datazioni e l’origine dei nomi sono proposte
        degli studiosi citati.
        {onMap &&
          " Le posizioni vengono da OpenStreetMap, dall’ISTAT e dal Catalogo dei beni culturali. Prima di una visita, controlla che il luogo sia accessibile."}
      </p>
    </div>
  );
}
