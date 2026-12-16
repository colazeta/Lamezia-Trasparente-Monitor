import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import {
  calendarPath,
  dayInRome,
  dateLabel,
  calendar,
  dailyReading,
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

export default function AccaddeOggi() {
  const { events, reading } = dailyReading(useRomanDay());
  return (
    <Link className="calendar-today" href={calendarPath}>
      <img
        alt=""
        title={photoCredit(reading)}
        loading="lazy"
        src={imagePath(reading.photos[0])}
      />
      <span>
        <span className="calendar-today-date">
          {events.length ? "Accadde oggi" : "Dall’album"} · {dateLabel(reading)}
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
