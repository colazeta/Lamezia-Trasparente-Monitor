import { useId, useMemo, useRef, useState } from "react";
import { ArrowUp, Flame, Plus, RefreshCw, type LucideIcon } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import { NewsGraph } from "@/components/novita/NewsGraph";
import { SectionCover } from "@/components/layout/SectionCover";
import { PageMeta } from "@/components/seo/PageMeta";
import {
  NEWS_BRANCHES,
  RELEASES,
  UPCOMING,
  type NewsItem,
  type NewsKind,
} from "@/data/novita";
import { DATED_CHECK_DAYS, daysAfter, isCurrent } from "@/lib/scadenze";
import snapshot from "@/data/novita-build.json";
import "./novita.css";

type Proposal = NewsItem & { phase?: "working" | "planned" };
const newest = (a: NewsItem, b: NewsItem) => b.on.localeCompare(a.on);
const published = [...RELEASES, ...(snapshot.published as NewsItem[])].sort(newest);
const scheduled = [...(snapshot.pending as Proposal[]), ...UPCOMING]
  .filter((item, index, list) => !published.some(row => row.ref === item.ref) &&
    list.findIndex(row => row.ref === item.ref) === index)
  .sort(newest);

const REPOSITORY = "https://github.com/colazeta/Lamezia-Trasparente-Monitor";
/** L’ultimo mese si legge giorno per giorno. Il resto per mese, su richiesta. */
const LATEST = published[0].on;
const DAILY_FROM = daysAfter(LATEST, -31);
/** Quante proposte si leggono prima di chiedere le altre. */
const FIRST_UPCOMING = 5;

const kinds: Record<NewsKind, { label: string; Icon: LucideIcon }> = {
  section: { label: "Sezione nuova", Icon: Plus },
  addition: { label: "Aggiunta", Icon: ArrowUp },
  revision: { label: "Revisione", Icon: RefreshCw },
  start: { label: "Inizio", Icon: Flame },
};

const branchNames = new Map(
  NEWS_BRANCHES.map(({ slug, label }) => [slug, label]),
);
const keyOf = ({ ref, title }: NewsItem) => `${ref}-${title}`;
const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat("it-IT", {
    ...options,
    timeZone: "UTC",
  });
  return (on: string) => formatter.format(new Date(on + "T00:00:00Z"));
};
const longDay = format({ day: "numeric", month: "long" });
const shortDay = format({ day: "numeric", month: "short" });
const monthName = format({ month: "long" });
const monthAndYear = format({ month: "long", year: "numeric" });

function dateLabel(on: string) {
  if (on >= DAILY_FROM) return longDay(on);
  return on.slice(0, 4) === LATEST.slice(0, 4)
    ? monthName(on)
    : monthAndYear(on);
}

function Row({ item, waiting }: { item: Proposal; waiting?: boolean }) {
  const [open, setOpen] = useState(false);
  const panel = useId();
  const { on, branch, kind, title, text, href, ref } = item;
  const { label, Icon } = kinds[kind];
  const older = !waiting && on < DAILY_FROM;
  return (
    <li className="news-row row-target">
      <div className="news-line">
        <div>
          <button
            type="button"
            className="row-open"
            data-news-point
            aria-expanded={open}
            aria-controls={panel}
            onClick={() => setOpen(!open)}
          >
            {title}
          </button>
          <p>
            <span style={{ color: `var(--news-${branch})` }}>
              {branchNames.get(branch)}
            </span>
            {older && ` · ${shortDay(on)}`}
            {waiting && <span className="news-wide"> · {longDay(on)}</span>}
            {waiting && (
              <strong className="news-phase" data-phase={item.phase ?? "working"}>
                {item.phase === "planned" ? "Prevista" : "In lavorazione"}
              </strong>
            )}
            {kind === "section" && (
              <span className={older ? "news-narrow sr-only" : "news-narrow"}>
                {" "}
                · sezione nuova
              </span>
            )}
          </p>
        </div>
        <span className="news-kind">
          <Icon size={15} strokeWidth={2.2} aria-hidden="true" />
          {label}
        </span>
      </div>
      <div className="news-more" id={panel} hidden={!open}>
        <p>{text}</p>
        <nav aria-label={title}>
          {href && <Link href={href}>Apri la pagina</Link>}
          <a
            href={`${REPOSITORY}/${item.phase === "planned" ? "issues" : typeof ref === "number" ? "pull" : "commit"}/${ref}`}
            target="_blank"
            rel="noreferrer"
          >
            Vedi su GitHub
          </a>
        </nav>
      </div>
    </li>
  );
}

function groupByDate(items: readonly NewsItem[]) {
  const groups: { label: string; items: NewsItem[] }[] = [];
  for (const item of items) {
    const label = dateLabel(item.on);
    const group = groups.at(-1);
    if (group?.label === label) group.items.push(item);
    else groups.push({ label, items: [item] });
  }
  return groups;
}

/** `/novita`: che cosa è uscito sul sito e che cosa è in arrivo. */
export function Novita({
  now,
  proposals = scheduled,
}: {
  now?: Date;
  proposals?: readonly Proposal[];
}) {
  const params = new URLSearchParams(useSearch());
  const [, navigate] = useLocation();
  const branch = branchNames.has(params.get("ramo") ?? "")
    ? params.get("ramo")
    : null;
  const onlySections = params.get("nuove") === "1";
  const [allUpcoming, setAllUpcoming] = useState(false);
  const [older, setOlder] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const waiting = useMemo(
    () =>
      proposals.filter(({ on }) =>
        isCurrent({ until: daysAfter(on, DATED_CHECK_DAYS) }, now),
      ),
    [now, proposals],
  );
  const { count, upcoming, hidden, released, continues, hasOlder } = useMemo(() => {
    const wanted = (item: NewsItem) =>
      (!branch || item.branch === branch) &&
      (!onlySections || item.kind === "section");
    const next = waiting.filter(wanted);
    const shown = allUpcoming || branch ? next : next.slice(0, FIRST_UPCOMING);
    const out = published.filter(wanted);
    const recent = out.filter(({ on }) => on >= DAILY_FROM);
    return {
      count: next.length,
      upcoming: shown,
      hidden: next.length - shown.length,
      released: older ? out : recent,
      continues: !older && recent.length < out.length,
      hasOlder: recent.length < out.length,
    };
  }, [waiting, branch, onlySections, allUpcoming, older]);

  function filter(name: "ramo" | "nuove", value: string) {
    const next = new URLSearchParams(params);
    if (next.get(name) === value) next.delete(name);
    else next.set(name, value);
    const query = next.toString();
    navigate(query ? `/novita?${query}` : "/novita", { replace: true });
  }

  return (
    <div className="civic-wrap news">
      <PageMeta
        title="Novità — a Lumera"
        description="Che cosa c’è di nuovo sul sito, sezione per sezione, e che cosa è in arrivo."
        path="/novita"
      />
      <SectionCover section="progetto" title="Novità">
        {count > 0 && (
          <p>
            {[...new Set(upcoming.map((item) => item.branch))].map((slug) => (
              <i
                key={slug}
                style={{ background: `var(--news-${slug})` }}
                aria-hidden="true"
              />
            ))}
            {count} in arrivo
          </p>
        )}
      </SectionCover>

      <div className="news-filters" role="group" aria-label="Filtra le novità">
        <button
          type="button"
          aria-pressed={onlySections}
          onClick={() => filter("nuove", "1")}
        >
          Sezioni nuove
        </button>
        {NEWS_BRANCHES.map(({ slug, label }) => (
          <button
            key={slug}
            type="button"
            aria-pressed={branch === slug}
            onClick={() => filter("ramo", slug)}
          >
            <i
              style={{ background: `var(--news-${slug})` }}
              aria-hidden="true"
            />
            {label}
          </button>
        ))}
      </div>

      <div className="news-map" ref={box}>
        <NewsGraph
          upcoming={upcoming}
          released={released}
          continues={continues}
        />
        {upcoming.length > 0 && (
          <section aria-labelledby="in-arrivo">
            <div className="news-title">
              <h2 id="in-arrivo">In arrivo</h2>
              <p>Le funzionalità previste o in lavorazione possono cambiare prima di uscire.</p>
            </div>
            <ul>
              {upcoming.map((item) => (
                <Row key={keyOf(item)} item={item} waiting />
              ))}
            </ul>
            {hidden > 0 && (
              <button
                type="button"
                className="news-others"
                onClick={() => {
                  setAllUpcoming(true);
                  // Chi usa la tastiera riparte dalla prima riga comparsa.
                  requestAnimationFrame(() =>
                    box.current
                      ?.querySelectorAll<HTMLElement>("[data-news-point]")
                      [FIRST_UPCOMING]?.focus({ preventScroll: true }),
                  );
                }}
              >
                {hidden === 1 ? "Un’altra" : `Altre ${hidden}`}
              </button>
            )}
          </section>
        )}
        <section aria-labelledby="online">
          <div className="news-now">
            <h2 id="online" data-news-point>
              Online adesso
            </h2>
          </div>
          {groupByDate(released).map(({ label, items }) => (
            <section key={label} aria-label={label}>
              <h3>{label}</h3>
              <ul>
                {items.map((item) => (
                  <Row key={keyOf(item)} item={item} />
                ))}
              </ul>
            </section>
          ))}
          {!released.length && !hasOlder && (
            <p className="news-none">Nessuna novità con questi filtri.</p>
          )}
        </section>
      </div>
      {hasOlder && (
        <p className="news-older" data-fade={continues}>
          <button type="button" onClick={() => setOlder(!older)}>
            {older ? "Mostra solo l’ultimo mese" : "Mostra i mesi prima"}
          </button>
        </p>
      )}
      <p className="news-source">
        Funzionalità pubblicate e proposte selezionate su{" "}
        <a href={`${REPOSITORY}/pulls`} target="_blank" rel="noreferrer">
          GitHub
        </a>
        .{" "}
        <Link href="/novita?vista=sezioni">Schede della Roadmap</Link>
      </p>
    </div>
  );
}
