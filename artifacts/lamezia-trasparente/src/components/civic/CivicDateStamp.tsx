import "./civicDateStamp.css";

const italianDay = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Rome",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const fullDate = new Intl.DateTimeFormat("it-IT", {
  timeZone: "UTC",
  dateStyle: "full",
});
const shortMonth = new Intl.DateTimeFormat("it-IT", {
  timeZone: "UTC",
  month: "short",
});

// Preserve civil dates as given. Instants belong on the calendar day in Rome,
// regardless of the reader's time zone. Do not repair impossible source dates.
export function civilDayKey(value: string | null | undefined): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}(?:$|T)/.test(value)) return null;
  const day = value.slice(0, 10);
  const date = new Date(day + "T00:00:00Z");
  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== day
  )
    return null;
  if (value === day) return day;
  if (
    !/T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?$/.test(
      value,
    )
  )
    return null;
  // A local timestamp carries the date printed on the notice.
  if (!/(Z|[+-]\d{2}:?\d{2})$/.test(value)) return day;
  const instant = new Date(value);
  return Number.isFinite(instant.getTime()) ? italianDay.format(instant) : null;
}

type DateStampProps = {
  value: string | null | undefined;
  tone?: "primary" | "brand" | "muted";
  compact?: boolean;
  className?: string;
};

export function CivicDateStamp({
  value,
  tone = "primary",
  compact = false,
  className = "",
}: DateStampProps) {
  const key = civilDayKey(value);
  if (!key) return null;
  const stamp = new Date(key + "T00:00:00Z");
  return (
    <time
      className={("civic-date-stamp " + className).trim()}
      data-tone={tone}
      data-compact={compact}
      dateTime={key}
    >
      <span aria-hidden="true">
        {shortMonth.format(stamp).replace(".", "")}
      </span>
      <strong aria-hidden="true">{stamp.getUTCDate()}</strong>
      <span className="sr-only">{fullDate.format(stamp)}</span>
      <span aria-hidden="true">{key.slice(0, 4)}</span>
    </time>
  );
}
