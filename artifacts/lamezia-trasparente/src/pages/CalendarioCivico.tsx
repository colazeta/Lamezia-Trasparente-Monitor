import { useRef } from "react";
import { Link, useLocation, useSearch } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
} from "lucide-react";
import { SectionCover } from "@/components/layout/SectionCover";
import { storiesInZone } from "@/lib/calendarZones";
import { zonaCitta, zoneDiLocalita } from "@/lib/zoneCitta";
import { useRomanDay } from "@/components/calendar/AccaddeOggi";
import { Story } from "@/components/calendar/Story";
import {
  archivedStory,
  byMonth,
  calendar,
  calendarPath,
  dateLabel,
  dayLabel,
  readingFor,
  storyPath,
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

const countText = (n: number) => (n === 1 ? "1 data" : n + " date");
const monthId = (name: string) => "mese-" + name;

export function CalendarioCivico() {
  const [, go] = useLocation();
  const today = useRomanDay();
  const params = new URLSearchParams(useSearch());
  const zone =
    zonaCitta(params.get("zona")) ??
    zoneDiLocalita(params.get("localita") ?? "")[0];
  const { day, pool, reading, filtered, next } = readingFor(
    params,
    today,
    zone && params.has("zona") ? storiesInZone(zone.id) : undefined,
  );
  const anchor = useRef<HTMLDivElement>(null);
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
          <Story key={archived.id} event={archived} eyebrow="Scheda d’archivio" />
        </div>
      </div>
    );
  }
  const query = params.get("q") ?? "";
  const index = reading ? pool.indexOf(reading) : -1;
  const months = byMonth(pool);
  const isToday = today === day;

  function choose(event: Memory) {
    const chosen = new URLSearchParams(params);
    chosen.set("giorno", event.day);
    chosen.set("storia", event.id);
    go(calendarPath + "?" + chosen);
    requestAnimationFrame(() => {
      anchor.current?.focus({ preventScroll: true });
      anchor.current?.scrollIntoView?.({ block: "start" });
    });
  }
  function search(value: string) {
    const changed = new URLSearchParams(params);
    changed.delete("giorno");
    changed.delete("storia");
    if (value) changed.set("q", value);
    else changed.delete("q");
    go(calendarPath + (changed.size ? "?" + changed : ""), { replace: true });
  }
  const around = (step: number) => pool[(index + step + pool.length) % pool.length];
  return (
    <div className="calendar-page">
      <div className="civic-wrap">
        <SectionCover section="tradizioni" title="Calendario civico" accent="lametino">
          <p>I giorni che hanno cambiato la città, e chi c’era.</p>
        </SectionCover>

        <div className="memory-stage" ref={anchor} tabIndex={-1}>
          <p role="status" className="sr-only">
            {reading
              ? dateLabel(reading) + " · " + reading.title
              : next
                ? "Nessuna ricorrenza per il " + dayLabel(day)
                : "Nessuna data trovata"}
          </p>
          {reading ? (
            <>
              <Story
                key={reading.id}
                event={reading}
                eyebrow={isToday ? "Accadde oggi" : "In questo giorno"}
              />
              {pool.length > 1 && (
                <nav className="memory-paging" aria-label="Altre date">
                  <button type="button" onClick={() => choose(around(-1))}>
                    <ChevronLeft size={18} aria-hidden />
                    <span>
                      <small>Prima</small>
                      {dateLabel(around(-1))}
                    </span>
                  </button>
                  <button type="button" onClick={() => choose(around(1))}>
                    <span>
                      <small>Dopo</small>
                      {dateLabel(around(1))}
                    </span>
                    <ChevronRight size={18} aria-hidden />
                  </button>
                </nav>
              )}
            </>
          ) : next ? (
            <div className="memory-notice">
              <p>
                {isToday ? "Oggi, " : ""}
                {dayLabel(day)}. Nessuna ricorrenza.
              </p>
              <button type="button" onClick={() => choose(next)}>
                <small>La prossima, {dateLabel(next)}</small>
                <strong>{next.title}</strong>
                <ArrowRight size={20} aria-hidden />
              </button>
            </div>
          ) : (
            <div className="memory-empty">
              <h2>Nessuna data trovata</h2>
              <button type="button" onClick={() => go(calendarPath)}>
                Mostra tutto l’anno
              </button>
            </div>
          )}
        </div>

        <section className="memory-year" aria-labelledby="memory-year">
          <h2 id="memory-year">Tutto l’anno</h2>
          <nav className="memory-months" aria-label="Mesi">
            {months.map(({ name, stories }) =>
              stories.length ? (
                <a key={name} href={"#" + monthId(name)} aria-label={name + ", " + countText(stories.length)}>
                  {name.slice(0, 3)} <small>{stories.length}</small>
                </a>
              ) : (
                <span key={name} aria-hidden>
                  {name.slice(0, 3)}
                </span>
              ),
            )}
          </nav>
          <label className="civic-search">
            <Search size={18} aria-hidden />
            <input
              type="search"
              placeholder="Persona, luogo o fatto"
              aria-label="Cerca nel calendario"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {filtered && (
            <p className="memory-result" role="status">
              {zone && zone.nome + " · "}
              {countText(pool.length)}
              <button type="button" onClick={() => go(calendarPath)}>
                Mostra tutto l’anno
              </button>
            </p>
          )}
          {months
            .filter(({ stories }) => stories.length)
            .map(({ name, stories }) => (
              <section key={name} id={monthId(name)} aria-labelledby={"titolo-" + name}>
                <h3 id={"titolo-" + name}>{name}</h3>
                <ol>
                  {stories.map((e) => (
                    <li key={e.id}>
                      <Link
                        href={storyPath(e)}
                        aria-current={e === reading ? "true" : undefined}
                        onClick={(event) => {
                          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                          event.preventDefault();
                          choose(e);
                        }}
                      >
                        <b>{Number(e.day.slice(3))}</b>
                        <span>
                          <small>{e.year}</small>
                          <strong>{e.title}</strong>
                        </span>
                        <ArrowRight size={18} aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
        </section>

        <details className="memory-info">
          <summary>Come scegliamo le date</summary>
          <div>
            <p>
              Entrano i fatti che hanno cambiato la città o che la città continua a
              ricordare. Di ognuno servono il giorno esatto e una fonte. I giorni
              senza una storia restano vuoti.
            </p>
            <p>
              Una foto c’è solo quando mostra il luogo o il fatto. Vengono tutte da
              Wikimedia Commons, con autore e licenza. Ultima verifica il{" "}
              {calendar.reviewedAt.split("-").reverse().join("/")}.
            </p>
            <p>
              Conosci una data che manca?{" "}
              <Link href="/contatti">Segnala una fonte pubblica</Link>.
            </p>
            <button type="button" onClick={download}>
              <Download aria-hidden size={16} /> Scarica date e fonti (JSON)
            </button>
          </div>
        </details>
      </div>
    </div>
  );
}
