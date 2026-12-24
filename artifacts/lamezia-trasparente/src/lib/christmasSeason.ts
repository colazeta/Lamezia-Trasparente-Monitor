const civilDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Rome",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Dall’8 dicembre al 6 gennaio compresi, con il calendario italiano. */
export function isChristmasSeason(now: Date) {
  const day = civilDay.format(now).slice(5);
  return day >= "12-08" || day <= "01-06";
}
