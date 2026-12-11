import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useRef, useState } from "react";
import { civilDayKey } from "@/components/civic/CivicDateStamp";
import type { CouncilSessionV0Kind } from "@/data/councilSessionV0";

type RecordDate = {
  day: string | null;
  record: { kind: CouncilSessionV0Kind };
};
const monthName = new Intl.DateTimeFormat("it-IT", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const fullDay = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "full",
  timeZone: "UTC",
});
const weekdays = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
export function labelForMonth(month: string) {
  const name = monthName.format(new Date(month + "-01T00:00:00Z"));
  return name[0].toUpperCase() + name.slice(1);
}

export function SessionsCalendar({
  records,
  month,
  day,
  months,
  compact,
  allDates,
  onPick,
}: {
  records: RecordDate[];
  month: string;
  day: string;
  months: string[];
  compact: boolean;
  allDates: boolean;
  onPick: (month: string, day: string) => void;
}) {
  const [toggle, setToggle] = useState<boolean | undefined>(undefined);
  const expanded = toggle ?? !compact;
  const disclosure = useRef<HTMLButtonElement>(null);
  const [year, monthNumber] = month.split("-").map(Number);
  const firstDay = new Date(Date.UTC(year, monthNumber - 1, 1));
  const lead = (firstDay.getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const today = civilDayKey(new Date(Date.now()).toISOString());
  const byDay = new Map<string, { council: number; commission: number }>();
  for (const entry of records) {
    if (!entry.day?.startsWith(month + "-")) continue;
    const tally = byDay.get(entry.day) ?? { council: 0, commission: 0 };
    tally[entry.record.kind]++;
    byDay.set(entry.day, tally);
  }
  const monthIndex = months.indexOf(month);
  function chooseDay(key: string) {
    onPick(month, key === day ? "" : key);
    if (disclosure.current?.offsetWidth) {
      setToggle(false);
      disclosure.current.focus({ preventScroll: true });
    }
  }

  return (
    <div
      className="sessions-calendar"
      role="group"
      aria-label="Calendario delle sedute"
    >
      <button
        type="button"
        ref={disclosure}
        className="sessions-calendar-toggle"
        aria-expanded={expanded}
        aria-controls="sessions-month"
        onClick={() => setToggle(!expanded)}
      >
        <CalendarDays size={18} aria-hidden="true" />
        {expanded
          ? "Nascondi calendario"
          : "Calendario · " + labelForMonth(month)}
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      <div id="sessions-month" data-expanded={expanded}>
        <div className="sessions-month-head">
          <button
            type="button"
            aria-label="Mese precedente in archivio"
            disabled={monthIndex <= 0}
            onClick={() => onPick(months[monthIndex - 1], "")}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <div className="sessions-month-title">
            <span aria-hidden="true">{labelForMonth(month)}</span>
            <ChevronDown size={15} aria-hidden="true" />
            <select
              aria-label="Mese in archivio"
              value={month}
              onChange={(event) => onPick(event.currentTarget.value, "")}
            >
              {months.map((key) => (
                <option key={key} value={key}>
                  {labelForMonth(key)}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            aria-label="Mese successivo in archivio"
            disabled={monthIndex >= months.length - 1}
            onClick={() => onPick(months[monthIndex + 1], "")}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="sessions-month-grid">
          {weekdays.map((name) => (
            <span key={name} className="sessions-weekday" aria-hidden="true">
              {name}
            </span>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            <span key={"lead" + i} aria-hidden="true" />
          ))}
          {Array.from({ length }, (_, i) => {
            const key = month + "-" + String(i + 1).padStart(2, "0");
            const tally = byDay.get(key);
            const current = today === key ? "date" : undefined;
            if (!tally)
              return (
                <span key={key} aria-current={current} className="sessions-day">
                  {i + 1}
                </span>
              );
            const count = tally.council + tally.commission;
            const label =
              fullDay.format(new Date(key + "T00:00:00Z")) +
              ", " +
              count +
              (count === 1 ? " scheda" : " schede");
            return (
              <button
                type="button"
                key={key}
                className="sessions-day"
                aria-label={label}
                title={label}
                aria-current={current}
                aria-pressed={day === key}
                onClick={() => chooseDay(key)}
              >
                {i + 1}
                <span aria-hidden="true" className="sessions-marks">
                  {tally.council > 0 && <i className="sessions-council" />}
                  {tally.commission > 0 && (
                    <i className="sessions-commission" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
        <div className="sessions-month-legend">
          <span>
            <i className="sessions-council" />
            Consiglio
          </span>
          <span>
            <i className="sessions-commission" />
            Commissioni
          </span>
        </div>
        <p className="sessions-month-note">
          {(allDates || day) && byDay.size > 0 && (
            <button
              className="sessions-view-month"
              type="button"
              onClick={() => onPick(month, "")}
            >
              Vedi tutto {monthName.format(firstDay)}
            </button>
          )}
          {byDay.size === 0
            ? "Nessuna data in questo mese per i filtri scelti."
            : "Seleziona un giorno evidenziato per vedere le schede. La data di convocazione non conferma lo svolgimento."}
        </p>
      </div>
    </div>
  );
}
