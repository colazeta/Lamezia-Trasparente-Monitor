import { ArrowRight, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import {
  available,
  events,
  inRome,
  lasting,
  localDate,
  places,
  type Appointment,
} from "@/lib/vivere";
import { useNow } from "@/lib/useNow";

/** I prossimi tre giorni con un appuntamento, ognuno in ordine d’orario. */
export function agendaDays(all: readonly Appointment[], now: string) {
  const days = new Map<string, Appointment[]>();
  for (const event of all) {
    const day = event.start.slice(0, 10);
    // Una mostra aperta da settimane non è un appuntamento di oggi.
    if (!available(event) || lasting(event) || day < now.slice(0, 10)) continue;
    if (event.start.includes("T") && event.start < now) continue;
    days.set(day, [...(days.get(day) ?? []), event]);
  }
  return [...days]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, 3)
    .map(([day, items]) => ({
      day,
      items: items.sort((a, b) =>
        (a.start.slice(11) || "24:00").localeCompare(b.start.slice(11) || "24:00"),
      ),
    }));
}

const monthOf = (day: string) => localDate(day, { month: "long", year: "numeric" });

export default function CityAgenda({ picked, onPick }: { picked: string; onPick: (day: string) => void }) {
  const now = useNow();
  const days = agendaDays(events, inRome(now));
  const active = days.find(({ day }) => day === picked) ?? days[0];
  const others = Math.max(0, (active?.items.length ?? 0) - 3);
  const months = new Set(days.map(({ day }) => day.slice(0, 7))).size > 1;
  return (
    <section aria-labelledby="opening-events">
        <div className="ap-top">
          <h2 id="opening-events">Eventi</h2>
          {active && <span>{monthOf(active.day)}</span>}
        </div>
        {active ? (
          <>
            <div className="ap-dates" role="group" aria-label="Scegli una data">
              {days.map(({ day }) => (
                <button
                  type="button"
                  key={day}
                  onClick={() => onPick(day)}
                  aria-pressed={day === active.day}
                  aria-label={localDate(day, { weekday: "long", day: "numeric", month: "long" })}
                  aria-controls="opening-day"
                >
                  <b>{Number(day.slice(8))}</b>
                  <span>{localDate(day, months ? { month: "short" } : { weekday: "long" })}</span>
                </button>
              ))}
            </div>
            <div id="opening-day" aria-live="polite">
              <ul className="ap-rows">
                {active.items.slice(0, 3).map((event) => {
                  const time = event.start.slice(11, 16);
                  const place = places[event.place];
                  return (
                    <li key={event.id}>
                      <Link href={"/vivere-lamezia?evento=" + event.id}>
                        {time ? <time dateTime={event.start}>{time}</time> : <span aria-hidden>–</span>}
                        <span>
                          <strong>{event.title}</strong>
                          <small>
                            {place.name}
                            {!time && " · orario da verificare"}
                          </small>
                        </span>
                        <ChevronRight size={16} aria-hidden />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </>
        ) : (
          <p>Nessun appuntamento in programma nella selezione.</p>
        )}
        {others > 0 && (
          <Link className="ap-more" href="/vivere-lamezia">
            {others === 1 ? "Un altro appuntamento" : `Altri ${others} appuntamenti`} in questa data
            <ArrowRight size={18} aria-hidden />
          </Link>
        )}
      </section>
  );
}
