const dayMs = 86_400_000;
const civilDay = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit",
});

function calendarDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const time = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
    ? time : null;
}

/** All archive dates, not the selected product, station or month. */
export function fuelYearCoverage(year: string, dates: readonly string[], now = Date.now()) {
  if (!/^20\d{2}$/.test(year) || !Number.isFinite(now)) return null;
  const today = civilDay.format(now);
  if (year > today.slice(0, 4)) return null;
  const first = calendarDay(year + "-01-01")!;
  const end = year === today.slice(0,4) ? today : year + "-12-31";
  const until = calendarDay(end)!;
  const observed = new Set(dates.filter(date => {
    const value = calendarDay(date);
    return value !== null && value >= first && value <= until;
  })).size;
  return { observed, elapsed: (until - first) / dayMs + 1, through: end, current: end === today && year === today.slice(0,4) };
}
