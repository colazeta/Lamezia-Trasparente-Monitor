import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import {
  calendarPath,
  dayInRome,
  dateLabel,
  calendar,
  dailyReading,
  storyPath,
  imagePath,
  photoCredit,
  photoType,
} from "@/lib/civicCalendar";
import "./today.css";

export function useRomanDay() {
  const [day, setDay] = useState(() => dayInRome(new Date()));
  useEffect(() => {
    // Realign on wake, browser history restore and the first minute of a new day.
    let timer: number;
    function tick() {
      window.clearTimeout(timer);
      setDay(dayInRome(new Date()));
      timer = window.setTimeout(tick, 60000 - (Date.now() % 60000));
    }
    tick();
    window.addEventListener("pageshow", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("pageshow", tick);
    };
  }, []);
  return day;
}

/** `index` keeps a way into the calendar on days without a reading. */
export default function AccaddeOggi({ index = true }: { index?: boolean }) {
  const reading = dailyReading(useRomanDay());
  if (!reading) {
    if (!index) return null;
    return (
      <Link className="calendar-index" href={calendarPath}>
        Sfoglia la storia di Lamezia <ArrowUpRight size={17} aria-hidden />
      </Link>
    );
  }
  return (
    <Link className="calendar-today" href={storyPath(reading)}>
      <img
        alt=""
        title={photoCredit(reading)}
        loading="lazy"
        src={imagePath(reading.photos[0])}
      />
      <span>
        <span className="calendar-today-date">
          Accadde oggi · {dateLabel(reading)}
        </span>
        <strong>{reading.title}</strong>
        <small>
          {photoType(reading, calendar.photos[reading.photos[0]])} ·{" "}
          {calendar.photos[reading.photos[0]].author} ·{" "}
          {calendar.photos[reading.photos[0]].license}
        </small>
      </span>
      <span className="calendar-today-more">
        Calendario civico <ArrowUpRight size={19} aria-hidden />
      </span>
    </Link>
  );
}
