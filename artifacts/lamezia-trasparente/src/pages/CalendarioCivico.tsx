import { useRef, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { SectionCover } from "@/components/layout/SectionCover";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
  Shuffle,
  X,
} from "lucide-react";
import places from "@/data/atlas-places.json";
import { useRomanDay } from "@/components/calendar/AccaddeOggi";
import { Story } from "@/components/calendar/Story";
import {
  archivedStory,
  calendar,
  calendarPath,
  dateLabel,
  dayLabel,
  days,
  filters,
  imagePath,
  photoCredit,
  photoType,
  months,
  onDay,
  readingFor,
  type Memory,
} from "@/lib/civicCalendar";
import { graphExport } from "@/lib/calendarGraph";
import "./calendarioCivico.css";

function download() {
  const url = URL.createObjectURL(
    new Blob([graphExport()], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "calendario-civico-lametino.json";
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const countText = (n: number) => (n === 1 ? "1 storia" : n + " storie");
const monthIndex = (key: string) => Number(key.slice(0, 2)) - 1;
const coverage = new Set(calendar.episodes.map((e) => e.day)).size;

export function CalendarioCivico() {
  const [, go] = useLocation();
  const today = useRomanDay();
  const params = new URLSearchParams(useSearch());
  const { day, events, pool, reading, filtered, next } = readingFor(
    params,
    today,
  );
  const anchor = useRef<HTMLDivElement>(null);
  const [limit, setLimit] = useState(9);
  const archived = archivedStory(params.get("storia"));
  if (archived) {
    return (
      <div className="calendar-page">
        <div className="civic-wrap">
          <SectionCover
            section="tradizioni"
            title="Archivio locale"
            back={
              <Link href={calendarPath}>
                <ArrowLeft aria-hidden="true" /> Calendario civico
              </Link>
            }
          />
          <Story
            key={archived.id}
            event={archived}
            eyebrow="Scheda d’archivio"
          />
        </div>
      </div>
    );
  }
  const locality = params.get("localita");
  const month = monthIndex(day);
  const index = reading ? pool.indexOf(reading) : -1;
  const storyDays = new Set(pool.map((s) => s.day));
  const album =
    filtered || !reading
      ? pool
      : [...pool.slice(index + 1), ...pool.slice(0, index)].filter(
          (e) => e.day !== day,
        );

  function open(next: URLSearchParams, focus = true, replace = false) {
    go(calendarPath + (next.size ? "?" + next.toString() : ""), { replace });
    setLimit(9);
    if (focus)
      requestAnimationFrame(() => {
        anchor.current?.focus({ preventScroll: true });
        anchor.current?.scrollIntoView?.({ block: "start" });
      });
  }
  function choose(key: string, event?: Memory, preserve = true, focus = true) {
    const next = preserve ? new URLSearchParams(params) : new URLSearchParams();
    next.set("giorno", key);
    if (event) next.set("storia", event.id);
    else next.delete("storia");
    open(next, focus);
  }
  function changeFilter(key: (typeof filters)[number], value: string) {
    const next = new URLSearchParams(params);
    next.delete("giorno");
    next.delete("storia");
    if (key === "luogo") {
      next.delete("localita");
      next.delete("sito");
    }
    if (value) next.set(key, value);
    else next.delete(key);
    open(next, false, key === "q");
  }
  function monthButton(m: number) {
    const target = pool.find((e) => monthIndex(e.day) === m);
    choose(
      target?.day ?? days.find((d) => monthIndex(d) === m)!,
      target,
      true,
      false,
    );
  }
  function move(step: number) {
    const target = pool[(index + step + pool.length) % pool.length];
    if (target) choose(target.day, target);
  }
  const notice = filtered
    ? "Nessun risultato per il " + dayLabel(day) + "."
    : "Nessuna ricorrenza storica selezionata per il " + dayLabel(day) + ".";
  const sectionLabel = today === day ? "Accadde oggi" : "In questo giorno";
  return (
    <div className="calendar-page">
      <div className="civic-wrap">
        <SectionCover section="tradizioni" title="Calendario civico" accent="lametino">
          <p>Che cosa è successo a Lamezia, giorno per giorno.</p>
          <Link href="/tracce/?vista=tempo">
            Lamezia nel tempo <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </SectionCover>
        <div className="memory-top" ref={anchor} tabIndex={-1}>
          <div className="memory-links">
            <button
              className="memory-today-button"
              type="button"
              onClick={() => open(new URLSearchParams())}
            >
              <CalendarDays size={17} aria-hidden /> Oggi
            </button>
            <button
              type="button"
              onClick={() => {
                const choices = (
                  pool.length > 1 ? pool : calendar.episodes
                ).filter((e) => e !== reading);
                const e = choices[Math.floor(Math.random() * choices.length)];
                if (e) choose(e.day, e, pool.length > 1);
              }}
            >
              <Shuffle size={17} aria-hidden /> Sorprendimi
            </button>
          </div>
        </div>

        <div className="memory-stage">
          <p role="status" className="sr-only">
            {reading
              ? sectionLabel +
                " · " +
                dateLabel(reading) +
                " · " +
                reading.title
              : next
                ? notice
                : "Nessun racconto trovato"}
          </p>
          {reading ? (
            <Story
              key={reading.id}
              event={reading}
              eyebrow={sectionLabel}
              select={(e) => choose(e.day, e, false)}
            />
          ) : next ? (
            <p className="memory-notice">
              {notice}{" "}
              <button type="button" onClick={() => choose(next.day, next)}>
                Vai al {dayLabel(next.day)} →
              </button>
            </p>
          ) : (
            <div className="memory-empty">
              <h2>Nessuna storia con questi filtri</h2>
              <button type="button" onClick={() => open(new URLSearchParams())}>
                Rivedi tutte le storie
              </button>
            </div>
          )}
          {reading && (
            <div className="memory-paging">
              <button
                type="button"
                disabled={pool.length < 2}
                onClick={() => move(-1)}
                aria-label="Storia precedente"
              >
                <ChevronLeft size={18} aria-hidden />
                <span>Precedente</span>
              </button>
              {events.length > 1 ? (
                <div
                  className="memory-siblings"
                  aria-label="Altre storie della stessa data"
                >
                  {events.map((e) => (
                    <button
                      type="button"
                      aria-label={dateLabel(e) + " · " + e.title}
                      key={e.id}
                      aria-pressed={e === reading}
                      onClick={() => choose(e.day, e)}
                    >
                      {e.year ?? "Tradizione"}
                    </button>
                  ))}
                </div>
              ) : (
                <span>
                  {index + 1} / {pool.length}
                </span>
              )}
              <button
                type="button"
                disabled={pool.length < 2}
                onClick={() => move(1)}
                aria-label="Storia successiva"
              >
                <span>Successiva</span>
                <ChevronRight size={18} aria-hidden />
              </button>
            </div>
          )}
        </div>

        <section className="memory-picker" aria-label="Calendario perpetuo">
          <div
            className="memory-months"
            role="group"
            aria-label="Scegli il mese"
          >
            {months.map((label, i) => {
              const count = pool.filter((e) => monthIndex(e.day) === i).length;
              return (
                <button
                  key={label}
                  type="button"
                  aria-label={label + " · " + countText(count)}
                  aria-pressed={i === month}
                  data-empty={!count}
                  onClick={() => monthButton(i)}
                >
                  {label.slice(0, 3)}
                  <span>{label.slice(3)}</span>
                </button>
              );
            })}
          </div>
          <div
            className="memory-days"
            role="group"
            aria-label={"Giorni di " + months[month]}
          >
            {days
              .filter((d) => monthIndex(d) === month)
              .map((key) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={day === key}
                  aria-current={key === today ? "date" : undefined}
                  aria-label={
                    dayLabel(key) + " · " + countText(onDay(key, pool).length)
                  }
                  data-filled={storyDays.has(key)}
                  onClick={() => choose(key)}
                >
                  {Number(key.slice(3))}
                </button>
              ))}
          </div>
          <p className="memory-key">
            <span>Ricorrenze storiche</span>{" "}
            <span>
              {filtered ? "Con i filtri attivi" : countText(pool.length)} ·{" "}
              {storyDays.size === 1 ? "1 giorno" : storyDays.size + " giorni"}
            </span>
          </p>
        </section>

        <section
          className="memory-album"
          aria-labelledby="memory-album-heading"
        >
          <div className="memory-toolbar">
            <h2 id="memory-album-heading">
              La storia <em>di Lamezia</em>
            </h2>
            <div className="memory-filters">
              <label className="civic-search">
                <Search size={16} aria-hidden />
                <input
                  type="search"
                  placeholder="Cerca una storia"
                  aria-label="Cerca una storia"
                  value={params.get("q") ?? ""}
                  onChange={(e) => changeFilter("q", e.target.value)}
                />
              </label>
              <select
                aria-label="Tema"
                value={params.get("tema") ?? ""}
                onChange={(e) => changeFilter("tema", e.target.value)}
              >
                <option value="">Tutti i temi</option>
                {Object.entries(calendar.themes).map(([id, t]) => (
                  <option key={id} value={id}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                aria-label="Luogo"
                value={params.get("luogo") ?? ""}
                onChange={(e) => changeFilter("luogo", e.target.value)}
              >
                <option value="">Tutti i luoghi</option>
                {Object.entries(calendar.areas).map(([id, t]) => (
                  <option key={id} value={id}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                aria-label="Periodo"
                value={params.get("epoca") ?? ""}
                onChange={(e) => changeFilter("epoca", e.target.value)}
              >
                <option value="">Ogni epoca</option>
                <option value="prima">Prima del 1968</option>
                <option value="dopo">Dal 1968</option>
              </select>
            </div>
          </div>
          {filtered && (
            <p className="memory-result" role="status">
              {params.has("sito") && "Luogo dell’Atlante · "}
              {locality &&
                (places.places[locality as keyof typeof places.places] ??
                  "Località") + " · "}
              {countText(pool.length)}
              <button
                type="button"
                onClick={() => open(new URLSearchParams(), false)}
              >
                <X size={15} aria-hidden /> Azzera filtri
              </button>
            </p>
          )}
          <div className="memory-grid">
            {album.slice(0, limit).map((e) => (
              <button
                key={e.id}
                type="button"
                className="memory-card"
                onClick={() => choose(e.day, e)}
              >
                <img
                  title={photoCredit(e)}
                  loading="lazy"
                  decoding="async"
                  alt=""
                  src={imagePath(e.photos[0])}
                />
                <span>{dateLabel(e)}</span>
                <strong>{e.title}</strong>
                <small>{calendar.places[e.place].label}</small>
                <small className="memory-card-credit">
                  {photoType(e, calendar.photos[e.photos[0]])} ·{" "}
                  {calendar.photos[e.photos[0]].author} ·{" "}
                  {calendar.photos[e.photos[0]].license}
                </small>
              </button>
            ))}
          </div>
          {album.length > limit && (
            <button
              type="button"
              className="memory-more"
              onClick={() => setLimit((n) => n + 9)}
            >
              Altre storie
            </button>
          )}
        </section>
        <details className="memory-info">
          <summary>Come nasce il calendario</summary>
          <div>
            <p>
              Scegliamo i fatti che hanno cambiato Lamezia, i suoi centri
              storici e le frazioni o che hanno lasciato un segno duraturo nella
              memoria collettiva. Per ogni storia documentiamo la data, il luogo
              e il motivo della scelta.
            </p>
            <p>
              «Accadde oggi» appare solo nel giorno della ricorrenza, secondo
              l’ora di Lamezia. La selezione è parziale e comprende{" "}
              {countText(calendar.episodes.length)} in {coverage} date. Anche il
              29 febbraio si può consultare ogni anno.
            </p>
            <p>
              I racconti sono sintesi redazionali. Nelle fonti trovi documenti,
              cronache e testimonianze. Ogni foto distingue lo scatto del giorno
              da una veduta di contesto. Le immagini provengono da Wikimedia
              Commons, sono convertite in WebP e conservano le licenze indicate.
              Ingrandiscile per vederle intere.
            </p>
            <p>
              I luoghi rimandano all’Atlante odierno. Le località statistiche
              ISTAT del 2021 e le vie ANNCSU servono a orientarsi, senza
              ricostruire confini storici. Ultima verifica del repertorio il{" "}
              {calendar.reviewedAt.split("-").reverse().join("/")}.
            </p>
            <p>
              Conosci un fatto che ha segnato la città?{" "}
              <Link href="/contatti">Segnala una fonte pubblica</Link> indicando
              la data, il luogo e cosa è cambiato. Evita dati privati e
              fotografie prive di autorizzazione.
            </p>
            <button type="button" onClick={download}>
              <Download aria-hidden size={16} /> Scarica storie, fonti e
              relazioni (JSON)
            </button>
          </div>
        </details>
      </div>
    </div>
  );
}
