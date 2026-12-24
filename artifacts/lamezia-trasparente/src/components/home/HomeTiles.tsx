import { Link } from "wouter";
import { useRomanDay } from "@/components/calendar/AccaddeOggi";
import { weekIndexAt, weeks } from "@/data/stagioni";
import { calendarPath, dailyReading, storyPath } from "@/lib/civicCalendar";

/** What happened on this day, and the weather this week usually brings. */
export default function HomeTiles({ now }: { now: Date }) {
  const reading = dailyReading(useRomanDay());
  const { min, max } = weeks[weekIndexAt(now)];
  return (
    <>
      <Link
        href={reading ? storyPath(reading) : calendarPath}
        data-ramo="tradizioni"
      >
        <span>
          {reading ? `Accadde oggi, ${reading.year}` : "Calendario civico"}
        </span>
        <strong>{reading?.title ?? "Le date che hanno segnato la città"}</strong>
      </Link>
      <Link href="/stagioni" className="home-tile-sky">
        <span>Di solito, in questi giorni</span>
        <strong className="home-degrees">
          {Math.round(min)}°–{Math.round(max)}°
        </strong>
      </Link>
    </>
  );
}
