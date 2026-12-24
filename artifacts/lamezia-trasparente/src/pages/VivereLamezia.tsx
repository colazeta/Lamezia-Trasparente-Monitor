import { ArchivePlaces } from "@/components/ArchivePlaces";
import { MapSkeleton } from "@/components/layout/LoadingSkeleton";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import {
  CalendarDays,
  CalendarPlus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Map as MapIcon,
  MapPin,
  Navigation,
  Repeat,
  Search,
  Ticket,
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
  approximate,
  areas,
  available,
  calendarFile,
  categories,
  changes,
  costLabels,
  dateWindow,
  directionsTo,
  ended,
  endsOn,
  events,
  foldRepeats,
  inRome,
  initial,
  lasting,
  lastEdition,
  localDate,
  periods,
  places,
  selectEvents,
  sourceName,
  type Appointment,
  type Filters,
  type Period,
  type Row,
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

/** How full a day is, without counting what stays open for weeks. */
const busy = (pool: Appointment[], date: string) => {
  const n = pool.filter(
    (e) => !lasting(e) && e.start.slice(0, 10) === date,
  ).length;
  return n > 5 ? 3 : n > 2 ? 2 : n > 0 ? 1 : 0;
};
const onDay = (pool: Appointment[], date: string) =>
  pool.filter((e) => e.start.slice(0, 10) <= date && endsOn(e) >= date).length;

interface DayPicker {
  today: string;
  day: string;
  pool: Appointment[];
  choose: (iso: string) => void;
}

function Days({ today, day, pool, choose }: DayPicker) {
  return (
    <div className="vl-strip" role="group" aria-label="Scegli il giorno">
      {Array.from({ length: 21 }, (_, i) => {
        const date = addDays(today, i);
        const name =
          i === 0
            ? "Oggi"
            : i === 1
              ? "Domani"
              : localDate(date, { weekday: "short" });
        return (
          <button
            key={date}
            aria-pressed={day === date}
            aria-label={
              localDate(date, {
                weekday: "long",
                day: "numeric",
                month: "long",
              }) +
              ", " +
              label(onDay(pool, date))
            }
            data-busy={busy(pool, date)}
            onClick={() => choose(day === date ? "" : date)}
          >
            <span>{name}</span>
            <strong>{Number(date.slice(8))}</strong>
            <i />
          </button>
        );
      })}
      <label>
        <span>Altra data</span>
        <CalendarDays size={18} aria-hidden />
        <input
          aria-label="Scegli una data"
          type="date"
          min="1900-01-01"
          max="2099-12-31"
          value={day}
          onChange={(e) => {
            if (e.target.validity.valid) choose(e.target.value);
          }}
        />
      </label>
    </div>
  );
}

function Month({ today, day, pool, choose }: DayPicker) {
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
          return (
            <button
              aria-pressed={day === date}
              aria-current={date === today ? "date" : undefined}
              aria-label={localDate(date) + ", " + label(onDay(pool, date))}
              key={date}
              data-busy={busy(pool, date)}
              onClick={() => choose(day === date ? "" : date)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function When({ e, now }: { e: Appointment; now: string }) {
  const start = e.start.slice(0, 10);
  if (lasting(e)) {
    const open = start <= now.slice(0, 10);
    return (
      <span className="vl-time">
        <small>{open ? "fino al" : "dal"}</small>
        <time dateTime={open ? endsOn(e) : start}>
          {shortDate(open ? endsOn(e) : start)}
        </time>
      </span>
    );
  }
  return (
    <span className="vl-time">
      {e.start.includes("T") ? (
        <>
          <time dateTime={e.start}>{e.start.slice(11)}</time>
          {e.end && <small>fino alle {e.end.slice(11)}</small>}
        </>
      ) : (
        <small>Ora da confermare</small>
      )}
    </span>
  );
}

function Entry({
  e,
  others,
  now,
  solo,
  choose,
  locate,
}: {
  e: Appointment;
  others: Appointment[];
  now: string;
  solo: boolean;
  choose: (iso: string) => void;
  locate: (venue: string) => void;
}) {
  const place = places[e.place];
  const Icon = symbols[e.category] ?? CalendarDays;
  const timed = e.start.includes("T");
  const past = ended(e, now);
  const access = e.status && changes[e.status];
  const live = e.start <= now && timed && e.end && e.end > now && available(e);
  return (
    <details
      className="vl-entry"
      data-kind={e.category}
      data-past={past || undefined}
      open={solo || undefined}
    >
      <summary>
        <When e={e} now={now} />
        <span className="vl-info">
          <strong>{e.title}</strong>
          <span className="vl-location">
            <MapPin size={14} aria-hidden />
            {place.name}
            {!place.name.includes(place.area) && " · " + place.area}
          </span>
          <span className="vl-tags">
            <span className="vl-category">
              <Icon size={14} aria-hidden />
              {e.category}
            </span>
            {live && <b>In corso</b>}
            {access && <b>{access}</b>}
            {past ? (
              <span>Passato</span>
            ) : (
              !live &&
              timed &&
              e.start < now &&
              available(e) && <span>Inizio trascorso</span>
            )}
            {e.cost === "free" && <span className="vl-free">Gratuito</span>}
            {e.family && <span>Famiglie</span>}
            {e.reservation && <span>{e.reservation}</span>}
            {others.length > 0 && (
              <span className="vl-again">
                <Repeat size={13} aria-hidden /> altre {others.length} date
              </span>
            )}
          </span>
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
        {others.length > 0 && (
          <div className="vl-dates" role="group" aria-label="Altre date">
            {others.map((o) => (
              <button key={o.id} onClick={() => choose(o.start.slice(0, 10))}>
                {localDate(o.start, {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
                {o.start.slice(11) !== e.start.slice(11) &&
                  " · " + o.start.slice(11)}
              </button>
            ))}
          </div>
        )}
        <div className="vl-links">
          {available(e) && !past && e.status !== "soldout" && (
            <>
              {e.booking && (
                <a href={e.booking} target="_blank" rel="noopener noreferrer">
                  <Ticket size={16} aria-hidden /> Biglietti
                </a>
              )}
              {e.reservation && !e.booking && (
                <a
                  href={e.sources[0]}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Ticket size={16} aria-hidden /> Come prenotare
                </a>
              )}
              <button
                aria-label="Aggiungi al calendario"
                onClick={() => exportEvent(e)}
              >
                <CalendarPlus size={16} aria-hidden /> Calendario
              </button>
            </>
          )}
          <a
            href={directionsTo(place)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Navigation size={16} aria-hidden /> Come arrivare
          </a>
          {place.point && (
            <button onClick={() => locate(e.place)}>
              <MapIcon size={16} aria-hidden /> Sulla mappa
            </button>
          )}
        </div>
        {approximate(place) && (
          <p className="vl-vague">
            {place.precision === "zona"
              ? "Sulla mappa è segnata la zona, non l’ingresso."
              : "Sulla mappa è segnata la via, non il civico."}
          </p>
        )}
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
          {!solo && <Link href={path + "?evento=" + e.id}>Apri scheda</Link>}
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
  const [map, setMap] = useState(false);
  const [limit, setLimit] = useState(15);
  const mapRef = useRef<HTMLDivElement>(null);
  const wanted = useRef(false);
  const change = (patch: Partial<Filters>) => {
    setLimit(15);
    setFilters((s) => ({ ...s, ...patch }));
  };
  const reset = () => {
    change(initial);
    if (singleId) navigate(path);
  };
  const choose = (day: string) => change({ day, period: "next" });
  const locate = (venue: string) => {
    wanted.current = true;
    setMap(true);
    if (!singleId) change({ venue });
  };
  // On a phone the map opens above the list. On a wide screen it is beside it.
  useEffect(() => {
    if (!map || !wanted.current) return;
    wanted.current = false;
    const wide = window.matchMedia?.("(min-width: 981px)").matches;
    mapRef.current?.scrollIntoView?.({ block: wide ? "nearest" : "start" });
  }, [map, filters.venue]);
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
  // The map and the category counts ignore their own filter.
  const mapped = useMemo(
    () =>
      singleId
        ? events.filter((e) => e.id === singleId)
        : selectEvents(events, { ...filters, venue: "" }, now),
    [filters, now, singleId],
  );
  const kinds = selectEvents(events, { ...filters, category: "" }, now);
  const [lo, hi] = dateWindow(filters.period, today, filters.day);
  const folding =
    !singleId &&
    !filters.day &&
    (filters.period === "next" || filters.period === "month");
  const rows: Row[] = folding
    ? foldRepeats(items)
    : items.map((event) => ({ event, others: [] }));
  const open = rows.filter((r) => lasting(r.event));
  const dated = rows.filter((r) => !lasting(r.event));
  const grouped = new Map<string, Row[]>();
  for (const r of dated.slice(0, limit)) {
    const key = r.event.start.slice(0, 10);
    grouped.set(key, [...(grouped.get(key) ?? []), r]);
  }
  const partial =
    filters.area ||
    filters.query ||
    filters.category ||
    filters.venue ||
    filters.family ||
    filters.free ||
    filters.day ||
    filters.period !== "next";
  const entry = ({ event, others }: Row) => (
    <Entry
      key={event.id}
      e={event}
      others={others}
      now={now}
      solo={!!singleId}
      choose={choose}
      locate={locate}
    />
  );
  const lastingBlock = open.length > 0 && (
    <section key="range" className="vl-group vl-open">
      <h2>Aperte più giorni</h2>
      {open.map(entry)}
    </section>
  );
  const groups = [...grouped];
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
          <ChevronLeft size={17} aria-hidden /> Torna all’agenda
        </button>
      ) : (
        <div className="vl-tools">
          <div className="vl-period" role="group" aria-label="Quando">
            {(Object.keys(periods) as Period[]).map((k) => (
              <button
                key={k}
                data-near={k === "today" || k === "tomorrow" || undefined}
                aria-pressed={!filters.day && filters.period === k}
                onClick={() => change({ period: k, day: "" })}
              >
                {periods[k]}
              </button>
            ))}
          </div>
          {filters.period !== "past" && (
            <Days today={today} day={filters.day} pool={pool} choose={choose} />
          )}
          <div className="vl-find">
            <label className="vl-search">
              <Search size={17} aria-hidden />
              <input
                type="search"
                aria-label="Cerca evento o luogo"
                value={filters.query}
                onChange={(ev) => change({ query: ev.target.value })}
                placeholder="Cerca"
              />
            </label>
            <select
              value={filters.area}
              aria-label="Zona"
              onChange={(ev) => change({ area: ev.target.value, venue: "" })}
            >
              <option value="">Zone</option>
              {areas.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
            <button
              className="vl-map-toggle"
              aria-pressed={map}
              onClick={() => {
                setMap(!map);
                if (map) change({ venue: "" });
              }}
            >
              <MapIcon size={17} aria-hidden /> Mappa
            </button>
          </div>
          <div className="vl-kinds" role="group" aria-label="Filtri">
            <button
              aria-pressed={filters.free}
              onClick={() => change({ free: !filters.free })}
            >
              Gratuiti
            </button>
            <button
              aria-pressed={filters.family}
              onClick={() => change({ family: !filters.family })}
            >
              Per famiglie
            </button>
            {categories.map((c) => {
              const n = kinds.filter((e) => e.category === c).length;
              const active = filters.category === c;
              if (!n && !active) return null;
              const Icon = symbols[c] ?? CalendarDays;
              return (
                <button
                  key={c}
                  data-kind={c}
                  aria-pressed={active}
                  aria-label={c + ", " + label(n)}
                  onClick={() => change({ category: active ? "" : c })}
                >
                  <Icon size={15} aria-hidden /> {c} <small>{n}</small>
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="vl-grid" data-map={map || undefined}>
        <div className="vl-agenda">
          <div className="vl-count">
            <span role="status">
              {rows.length < items.length
                ? rows.length + " eventi in " + items.length + " date"
                : label(items.length)}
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
                Azzera filtri <X size={14} aria-hidden />
              </button>
            )}
          </div>
          {filters.venue && !singleId && (
            <button className="vl-venue" onClick={() => change({ venue: "" })}>
              <MapPin size={15} aria-hidden /> {places[filters.venue].name}{" "}
              <X size={15} aria-label="Togli il luogo" />
            </button>
          )}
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
          {groups.length === 0 && lastingBlock}
          {groups.flatMap(([day, group], i) => [
            <section key={day} className="vl-group">
              <h2>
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
              </h2>
              {group.map(entry)}
            </section>,
            i === 0 && lastingBlock,
          ])}
          {limit < dated.length && (
            <button className="vl-more" onClick={() => setLimit((n) => n + 15)}>
              Mostra altri appuntamenti <ChevronDown size={16} aria-hidden />
            </button>
          )}
        </div>
        <aside>
          <div ref={mapRef} className="vl-map-slot">
            {map && (
              <Suspense fallback={<MapSkeleton className="vl-map-canvas" />}>
                <AgendaMap
                  items={mapped}
                  venue={singleId && one ? one.place : filters.venue}
                  choose={(venue) => {
                    if (!singleId) change({ venue });
                  }}
                />
              </Suspense>
            )}
          </div>
          {!singleId && !map && (
            <Month
              today={today}
              day={filters.day}
              pool={pool}
              choose={choose}
            />
          )}
          <div className="vl-notes">
            <p>
              Agenda aggiornata il {localDate(lastEdition)}. Prima di partire
              controlla la fonte.
            </p>
            <details>
              <summary>Fonti e copertura</summary>
              <p>
                Ogni due giorni controlliamo Comune, AMA Calabria, TIP Teatro,
                biblioteche, associazioni e testate locali. La raccolta è
                parziale.
              </p>
              <p>
                Contiamo separatamente turni e repliche. L’archivio raccoglie
                gli appuntamenti annunciati, senza certificarne lo svolgimento.
              </p>
              <p>
                Il file calendario salva la singola data e non riceve le
                variazioni successive.
              </p>
              <p>
                Le posizioni vengono da Comune, OpenStreetMap e Archivio
                nazionale dei numeri civici.
              </p>
              <a
                href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/vivere-lamezia.md"
                target="_blank"
                rel="noopener noreferrer"
              >
                Metodo e fonti <ExternalLink size={14} aria-hidden />
              </a>
            </details>
          </div>
        </aside>
      </div>
    </div>
  );
}
