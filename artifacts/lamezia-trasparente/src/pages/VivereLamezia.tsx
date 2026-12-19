import { ArchivePlaces } from "@/components/ArchivePlaces";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import {
  ArrowUpRight,
  CalendarDays,
  CalendarPlus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  List,
  Map as MapIcon,
  MapPin,
  Navigation,
  Search,
  SlidersHorizontal,
  X,
  type LucideIcon,
  Music2,
  Footprints,
  Palette,
  BookOpen,
  Clapperboard,
  Drama,
  MessagesSquare,
  Bike,
  PartyPopper,
  PencilRuler,
} from "lucide-react";
import {
  addDays,
  areas,
  available,
  calendarFile,
  categories,
  changes,
  costLabels,
  dateWindow,
  ended,
  endsOn,
  events,
  inRome,
  initial,
  lastEdition,
  localDate,
  periods,
  places,
  selectEvents,
  sourceName,
  type Appointment,
  type Filters,
  type Period,
} from "@/lib/vivere";
import "./vivere.css";

const AgendaMap = lazy(() => import("@/components/vivere/AgendaMap"));
const path = "/vivere-lamezia";
const symbols: Record<string, LucideIcon> = {
  Musica: Music2,
  Natura: Footprints,
  Arte: Palette,
  Libri: BookOpen,
  Cinema: Clapperboard,
  Teatro: Drama,
  Incontri: MessagesSquare,
  Sport: Bike,
  Tradizioni: PartyPopper,
  Laboratori: PencilRuler,
};
const label = (n: number) => (n === 1 ? "1 appuntamento" : n + " appuntamenti");
const shortDate = (iso: string) =>
  localDate(iso, { day: "numeric", month: "short" });
function useClock() {
  const [now, setNow] = useState(() => inRome(new Date()));
  useEffect(() => {
    const update = () => setNow(inRome(new Date()));
    const timer = window.setInterval(update, 30000);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pageshow", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pageshow", update);
    };
  }, []);
  return now;
}

function exportEvent(e: Appointment) {
  const blob = new Blob([calendarFile(e)], {
    type: "text/calendar;charset=utf-8",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "vivere-lamezia-" + e.id + ".ics";
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

function Masthead() {
  return (
    <header className="vl-head">
      <div>
        <p>Agenda della città</p>
        <h1>
          Vivere <em>Lamezia</em>
        </h1>
        <div>Cosa fare in città, dal palco ai sentieri.</div>
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 450 174"
        preserveAspectRatio="xMaxYMax meet"
      >
        <circle cx="302" cy="85" r="67" fill="var(--poster-sun)" />
        <path
          d="M0 174Q88 142 154 84Q194 54 246 79L350 125L450 60V174Z"
          fill="var(--poster-hills)"
        />
        <path
          d="M40 174Q128 113 210 132T352 96T450 92V174Z"
          fill="var(--poster-ridge)"
        />
        <g fill="var(--poster-ink)">
          <path d="M176 174V99H191V86H203V99H218V86H230V99H247V174Z" />
          <path d="M0 174Q120 129 234 151Q349 101 450 113V174Z" />
          <path d="M92 174V115L118 98L144 115V174Z" />
          <path d="M132 174V84H157V174ZM132 80L144 51L157 80Z" />
        </g>
        <path
          d="M190 125V117A4 4 0 0 1 198 117V125ZM139 104V95A5 5 0 0 1 149 95V104Z"
          fill="var(--poster-windows)"
        />
        <path
          fill="var(--poster-arches)"
          fillRule="evenodd"
          d="M256 174V119H450V174ZM270 174V150a15 15 0 0 1 30 0V174ZM316 174V150a15 15 0 0 1 30 0V174ZM362 174V150a15 15 0 0 1 30 0V174ZM408 174V150a15 15 0 0 1 30 0V174Z"
        />
        <g
          stroke="var(--poster-ink)"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
        >
          <path d="M186 43q12-4 18 7q3-13 18-14M362 39q10-2 17 7q2-12 16-14" />
        </g>
      </svg>
    </header>
  );
}

function Month({
  today,
  day,
  pool,
  choose,
}: {
  today: string;
  day: string;
  pool: Appointment[];
  choose: (iso: string) => void;
}) {
  const [first, setFirst] = useState(() => (day || today).slice(0, 7) + "-01");
  useEffect(() => {
    setFirst((day || today).slice(0, 7) + "-01");
  }, [day, today]);
  const prev = addDays(first, -1).slice(0, 7) + "-01";
  const next = addDays(first, 31).slice(0, 7) + "-01";
  const pad = (new Date(first + "T12:00Z").getUTCDay() + 6) % 7;
  const count = Number(addDays(next, -1).slice(-2));
  return (
    <div className="vl-month">
      <div className="vl-month-head">
        <button aria-label="Mese precedente" onClick={() => setFirst(prev)}>
          <ChevronLeft size={18} />
        </button>
        <strong aria-live="polite">
          {localDate(first, { month: "long", year: "numeric" })}
        </strong>
        <button aria-label="Mese successivo" onClick={() => setFirst(next)}>
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="vl-days">
        {["Lu", "Ma", "Me", "Gi", "Ve", "Sa", "Do"].map((s) => (
          <span key={s}>{s}</span>
        ))}
        {Array.from({ length: pad }, (_, i) => (
          <span key={"pad" + i} />
        ))}
        {Array.from({ length: count }, (_, i) => {
          const date = addDays(first, i);
          const n = pool.filter(
            (e) => e.start.slice(0, 10) <= date && endsOn(e) >= date,
          ).length;
          return (
            <button
              aria-pressed={day === date}
              aria-current={date === today ? "date" : undefined}
              aria-label={localDate(date) + ", " + label(n)}
              key={date}
              data-events={n > 0}
              onClick={() => choose(date)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <p>
        <i /> Date con appuntamenti
      </p>
    </div>
  );
}

function Entry({
  e,
  now,
  solo,
}: {
  e: Appointment;
  now: string;
  solo: boolean;
}) {
  const place = places[e.place];
  const Icon = symbols[e.category] ?? CalendarDays;
  const timed = e.start.includes("T");
  const past = ended(e, now);
  const directions =
    place.point?.join(",") ??
    [place.name, place.address, "Lamezia Terme"].filter(Boolean).join(", ");
  const access = e.status && changes[e.status];
  const live = e.start <= now && timed && e.end && e.end > now && available(e);
  return (
    <details className="vl-entry" open={solo || undefined}>
      <summary>
        <span className="vl-time">
          {timed ? (
            <>
              <time dateTime={e.start}>{e.start.slice(11)}</time>
              {e.end && <small>fino alle {e.end.slice(11)}</small>}
            </>
          ) : (
            <small>Più giorni</small>
          )}
        </span>
        <span className="vl-info">
          <span className="vl-tags">
            <span className="vl-category" data-kind={e.category}>
              <Icon size={14} aria-hidden />
              {e.category}
            </span>
            {e.cost === "free" && <span className="vl-free">Gratuito</span>}
            {e.family && <span>Famiglie</span>}
            {access && <b>{access}</b>}
            {past ? (
              <span>Passato</span>
            ) : live ? (
              <b>In corso</b>
            ) : (
              timed &&
              e.start < now &&
              available(e) && <span>Inizio trascorso</span>
            )}
          </span>
          <strong>{e.title}</strong>
          <span className="vl-location">
            <MapPin size={14} aria-hidden />
            {place.name}
            {!place.name.includes(place.area) && " · " + place.area}
          </span>
          {e.reservation && <span className="vl-res">{e.reservation}</span>}
        </span>
        <ChevronDown className="vl-arrow" size={18} aria-hidden />
      </summary>
      <div className="vl-body">
        {e.series && <strong>{e.series}</strong>}
        {e.note && <p>{e.note}</p>}
        <p>
          {place.address && place.address + " · "}
          {costLabels[e.cost]}
        </p>
        <div className="vl-links">
          {available(e) && !past && e.status !== "soldout" && (
            <>
              {e.booking && (
                <a href={e.booking} target="_blank" rel="noopener noreferrer">
                  Biglietti <ArrowUpRight size={15} />
                </a>
              )}
              {e.reservation && !e.booking && (
                <a
                  href={e.sources[0]}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Info per prenotare <ArrowUpRight size={15} />
                </a>
              )}
              <button onClick={() => exportEvent(e)}>
                <CalendarPlus size={16} /> Aggiungi al calendario
              </button>
            </>
          )}
          <a
            href={
              "https://www.google.com/maps/dir/?api=1&destination=" +
              encodeURIComponent(directions)
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            <Navigation size={15} /> Come arrivare
          </a>
          {!solo && (
            <Link href={path + "?evento=" + e.id}>
              Apri scheda <ArrowUpRight size={15} />
            </Link>
          )}
        </div>
        <div className="vl-sources">
          {solo && (
            <ArchivePlaces
              archive="eventi"
              id={e.id}
              title={e.start.slice(0, 10) + " · " + e.title}
            />
          )}
          {e.sources.map((url) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer">
              {url.endsWith(".pdf") ? "Programma PDF" : sourceName(url)}{" "}
              <ExternalLink size={13} aria-hidden />
            </a>
          ))}
          <span>Verifica del {localDate(e.checked)}</span>
        </div>
      </div>
    </details>
  );
}

export function VivereLamezia() {
  const now = useClock(),
    today = now.slice(0, 10);
  const [, navigate] = useLocation();
  const singleId = new URLSearchParams(useSearch()).get("evento");
  const one = events.find((e) => e.id === singleId);
  const [filters, setFilters] = useState(initial);
  const [more, setMore] = useState(false);
  const [map, setMap] = useState(false);
  const [limit, setLimit] = useState(15);
  const resultRef = useRef<HTMLDivElement>(null);
  const change = (patch: Partial<Filters>) => {
    setLimit(15);
    setFilters((s) => ({ ...s, ...patch }));
  };
  const reset = () => {
    change(initial);
    setMap(false);
    if (singleId) navigate(path);
  };
  const items = singleId
    ? one
      ? [one]
      : []
    : selectEvents(events, filters, now);
  const pool = selectEvents(
    events,
    { ...filters, period: "next", day: "" },
    now,
    true,
  );
  const [lo, hi] = dateWindow(filters.period, today, filters.day);
  const grouped = new Map<string, Appointment[]>();
  for (const e of items.slice(0, limit)) {
    const key =
      e.end && endsOn(e) !== e.start.slice(0, 10)
        ? "range"
        : e.start.slice(0, 10);
    const list = grouped.get(key) ?? [];
    list.push(e);
    grouped.set(key, list);
  }
  const choose = (day: string) => change({ day, period: "next" });
  const partial =
    filters.area ||
    filters.query ||
    filters.category ||
    filters.venue ||
    filters.family ||
    filters.free ||
    filters.day ||
    filters.period !== "next";
  return (
    <div className="vl civic-wrap">
      <Masthead />
      {lastEdition && addDays(lastEdition, 7) < today && (
        <p className="vl-warning">
          L’ultima edizione risale al {localDate(lastEdition)}. Verifica
          eventuali cambiamenti alla fonte.
        </p>
      )}
      {singleId ? (
        <button className="vl-back" onClick={reset}>
          <ChevronLeft size={17} /> Torna all’agenda
        </button>
      ) : (
        <>
          <div className="vl-tools">
            <div className="vl-period" role="group" aria-label="Quando">
              {(Object.keys(periods) as Period[]).map((k) => (
                <button
                  key={k}
                  aria-pressed={!filters.day && filters.period === k}
                  onClick={() => change({ period: k, day: "" })}
                >
                  {periods[k]}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="vl-extra"
              aria-controls="vl-controls"
              aria-expanded={more}
              onClick={() => setMore(!more)}
            >
              <SlidersHorizontal size={16} /> Filtri
              {filters.area ||
              filters.category ||
              filters.free ||
              filters.family ||
              filters.day
                ? " · attivi"
                : ""}
            </button>
            <div className="vl-view" role="group" aria-label="Vista">
              <button aria-pressed={!map} onClick={() => setMap(false)}>
                <List size={16} /> Lista
              </button>
              <button aria-pressed={map} onClick={() => setMap(true)}>
                <MapIcon size={16} /> Mappa
              </button>
            </div>
          </div>
          <div className="vl-filters" id="vl-controls" data-open={more}>
            <label className="vl-search">
              <Search size={17} aria-hidden />
              <input
                type="search"
                aria-label="Cerca evento o luogo"
                value={filters.query}
                onChange={(ev) => change({ query: ev.target.value })}
                placeholder="Cerca evento o luogo"
              />
            </label>
            <select
              value={filters.category}
              aria-label="Categoria"
              onChange={(ev) => change({ category: ev.target.value })}
            >
              <option value="">Categorie</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              value={filters.area}
              aria-label="Zona"
              onChange={(ev) => change({ area: ev.target.value, venue: "" })}
            >
              <option value="">Tutte le zone</option>
              {areas.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
            <label className="vl-pick">
              Data
              <input
                className="vl-date"
                aria-label="Scegli una data"
                type="date"
                min="1900-01-01"
                max="2099-12-31"
                value={filters.day}
                onChange={(e) => {
                  if (e.target.validity.valid) choose(e.target.value);
                }}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={filters.free}
                onChange={(ev) => change({ free: ev.target.checked })}
              />{" "}
              Gratuiti
            </label>
            <label>
              <input
                type="checkbox"
                checked={filters.family}
                onChange={(ev) => change({ family: ev.target.checked })}
              />{" "}
              Per famiglie
            </label>
          </div>
          {filters.venue && (
            <button className="vl-back" onClick={() => change({ venue: "" })}>
              {places[filters.venue].name} <X size={15} />
            </button>
          )}
          {map && items.length > 0 && (
            <Suspense fallback={<p>Caricamento della mappa…</p>}>
              <AgendaMap
                items={items}
                choose={(venue) => {
                  change({ venue });
                  setMap(false);
                  resultRef.current?.focus();
                }}
              />
            </Suspense>
          )}
        </>
      )}
      <div className="vl-grid">
        <div className="vl-agenda" ref={resultRef} tabIndex={-1}>
          <div className="vl-count">
            <span role="status">
              {label(items.length)}
              {!singleId &&
                (filters.day
                  ? " · " + localDate(filters.day)
                  : filters.period === "weekend"
                    ? " · " +
                      (lo === hi
                        ? shortDate(lo)
                        : shortDate(lo) + " – " + shortDate(hi))
                    : "")}
            </span>
            {partial && !singleId && (
              <button onClick={reset}>
                Azzera filtri <X size={14} />
              </button>
            )}
          </div>
          {items.length === 0 && (
            <div className="vl-empty">
              <h2>
                {singleId
                  ? "Scheda non disponibile"
                  : "Nessun appuntamento trovato"}
              </h2>
              <p>
                La raccolta è parziale. Prova un’altra data o consulta le fonti.
              </p>
              <button onClick={reset}>Vedi il programma</button>
            </div>
          )}
          {[...grouped].map(([day, group]) => (
            <section key={day} className="vl-group">
              <h2>
                {day === "range" ? (
                  "Su più giorni"
                ) : (
                  <>
                    {day === today
                      ? "Oggi · "
                      : day === addDays(today, 1)
                        ? "Domani · "
                        : ""}
                    {localDate(day, {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year:
                        day.slice(0, 4) !== today.slice(0, 4)
                          ? "numeric"
                          : undefined,
                    })}
                  </>
                )}
              </h2>
              {group.map((e) => (
                <div key={e.id}>
                  {day === "range" && (
                    <p className="vl-range">
                      Dal {shortDate(e.start)} al {localDate(endsOn(e))}
                    </p>
                  )}
                  <Entry e={e} now={now} solo={!!singleId} />
                </div>
              ))}
            </section>
          ))}
          {limit < items.length && (
            <button className="vl-more" onClick={() => setLimit((n) => n + 15)}>
              Mostra altri appuntamenti <ChevronDown size={16} />
            </button>
          )}
        </div>
        <aside>
          {!singleId && (
            <Month
              today={today}
              day={filters.day}
              pool={pool}
              choose={choose}
            />
          )}
          <div className="vl-notes">
            <h2>
              <Clock3 size={16} /> Aggiornamenti
            </h2>
            <p>Ultima edizione del {localDate(lastEdition)}. Orari italiani.</p>
            <p>
              Prima di partire controlla la fonte per disponibilità,
              prenotazioni e variazioni.
            </p>
            <details>
              <summary>Fonti e copertura</summary>
              <p>
                Consultiamo il Comune, AMA Calabria, il TIP Teatro, biblioteche,
                associazioni e testate locali. Ogni scheda rimanda ai documenti
                consultati. La raccolta è parziale.
              </p>
              <p>
                Contiamo separatamente turni e repliche. L’archivio raccoglie
                gli appuntamenti annunciati, senza certificarne lo svolgimento.
              </p>
              <p>
                Il file calendario salva la singola data e non riceve le
                variazioni successive.
              </p>
              <a
                href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/vivere-lamezia.md"
                target="_blank"
                rel="noopener noreferrer"
              >
                Metodo e fonti <ExternalLink size={14} />
              </a>
            </details>
          </div>
        </aside>
      </div>
    </div>
  );
}
