import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "wouter";
import {
  addDays,
  available,
  changes,
  endsOn,
  events,
  initial,
  inRome,
  lastEdition,
  lasting,
  localDate,
  places,
  selectEvents,
  type Appointment,
} from "@/lib/vivere";

const FIRST = 4;
const agenda = "/vivere-lamezia";

/** Seven days from today, with what is still to come on each of them. */
export function weekAhead(now: string, all: Appointment[] = events) {
  const today = now.slice(0, 10);
  const next = selectEvents(all.filter(available), initial, now);
  return Array.from({ length: 7 }, (_, index) => {
    const day = addDays(today, index);
    const open = next.filter(
      (event) => event.start.slice(0, 10) <= day && endsOn(event) >= day,
    );
    return {
      day,
      items: [
        ...open.filter((event) => !lasting(event)),
        ...open.filter(lasting),
      ],
    };
  });
}

function when(event: Appointment) {
  if (lasting(event))
    return `fino al ${localDate(endsOn(event), { day: "numeric", month: "short" })}`;
  return event.start.includes("T") ? event.start.slice(11, 16) : "";
}

export default function HomeWeek({ now }: { now: Date }) {
  const clock = inRome(now);
  const week = weekAhead(clock);
  const [picked, setPicked] = useState("");
  const [all, setAll] = useState(false);
  const current =
    week.find(({ day }) => day === picked) ??
    week.find(({ items }) => items.length) ??
    week[0];
  const shown = all ? current.items : current.items.slice(0, FIRST);
  const more = current.items.length - shown.length;
  // A week without collected events says nothing about the city.
  if (!week.some(({ items }) => items.length))
    return (
      <Link className="civic-row" href={agenda}>
        <span>
          <strong>Vivere Lamezia</strong>
          <small>Eventi, mostre e spettacoli in città</small>
        </span>
        <ChevronRight size={19} aria-hidden="true" />
      </Link>
    );
  return (
    <>
      <div className="home-days" role="group" aria-label="Scegli il giorno">
        {week.map(({ day, items }) => (
          <button
            key={day}
            type="button"
            aria-pressed={day === current.day}
            aria-label={`${localDate(day, { weekday: "long", day: "numeric", month: "long" })}, ${items.length === 1 ? "1 evento" : `${items.length} eventi`}`}
            onClick={() => {
              setPicked(day);
              setAll(false);
            }}
          >
            <span>{localDate(day, { weekday: "short" })}</span>
            <strong>{Number(day.slice(8))}</strong>
            <i
              style={{ width: `${items.length && Math.min(26, 5 + items.length * 1.6)}px` }}
            />
          </button>
        ))}
      </div>
      {shown.length ? (
        <ul>
          {shown.map((event) => (
            <li key={event.id}>
              <Link
                className="civic-row"
                href={`${agenda}?evento=${encodeURIComponent(event.id)}`}
              >
                <time dateTime={event.start}>{when(event)}</time>
                <span>
                  <strong>{event.title}</strong>
                  <small>
                    {[places[event.place].name, event.status && changes[event.status]]
                      .filter(Boolean)
                      .join(" · ")}
                  </small>
                </span>
                <ChevronRight size={19} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="home-day-empty">Nessun evento in agenda per questo giorno.</p>
      )}
      {more > 0 && (
        <button type="button" className="home-more" onClick={() => setAll(true)}>
          {more === 1 ? "Un altro evento" : `Altri ${more} eventi`}
        </button>
      )}
      {lastEdition && addDays(lastEdition, 7) < clock.slice(0, 10) && (
        <p className="home-caution">
          Agenda aggiornata al {localDate(lastEdition)}. Controlla la fonte.
        </p>
      )}
    </>
  );
}
