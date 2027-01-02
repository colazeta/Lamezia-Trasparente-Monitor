/**
 * Contenuti a tempo.
 *
 * Una scadenza segue ciò che il testo dice: il termine per fare domanda,
 * l’ultimo giorno di un divieto, la fine di una pubblicazione all’Albo.
 * L’ultimo giorno è compreso e si conta con il calendario italiano.
 * Le regole sono in docs/scadenze.md.
 */
const italianDay = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Rome",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Il giorno a Lamezia, come AAAA-MM-GG. */
export function romeDay(now: Date = new Date()) {
  return italianDay.format(now);
}

/**
 * Next civil-day boundary in Rome, in epoch milliseconds. The day can last
 * 23 or 25 hours at a DST transition; do not assume UTC midnight or 24h.
 */
export function nextRomeDayBoundary(now = new Date()) {
  const day = romeDay(now);
  let lo = now.getTime();
  let hi = lo + 27 * 60 * 60_000;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (romeDay(new Date(mid)) === day) lo = mid;
    else hi = mid;
  }
  return hi;
}

export type Validity = { from?: string; until: string; untilAt?: string };

/** Vero dal primo all’ultimo giorno, salvo un termine puntuale esplicito. */
export function isCurrent({ from, until, untilAt }: Validity, now = new Date()) {
  const today = romeDay(now);
  if (!((!from || from <= today) && today <= until)) return false;
  if (untilAt === undefined) return true;
  // A punctual cutoff must have an explicit offset and match the Rome day.
  if (!/T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})$/.test(untilAt)) return false;
  const cutoff = new Date(untilAt);
  return Number.isFinite(cutoff.getTime()) && romeDay(cutoff) === until && now < cutoff;
}

/**
 * Un atto era nella finestra di pubblicazione alla data della lettura
 * dell’archivio. Non prova che sia ancora online oggi.
 */
export function isPublicationAtReading(
  { start, end }: { start: string; end: string },
  observedAt: string,
) {
  function validDay(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00Z");
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  const observation = new Date(observedAt);
  return (
    Number.isFinite(observation.getTime()) &&
    validDay(start) &&
    validDay(end) &&
    start <= end &&
    isCurrent({ from: start, until: end }, observation)
  );
}

/** Il giorno civile che cade un certo numero di giorni dopo. */
export function daysAfter(day: string, days: number) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** «Al 12 dicembre non risulta…»: dopo questi giorni il controllo va rifatto. */
export const DATED_CHECK_DAYS = 30;
/** Una notizia non confermata da una fonte ufficiale non resta oltre. */
export const UNCONFIRMED_SIGNAL_DAYS = 180;

/**
 * Ultimo giorno di pubblicazione degli atti dell’Albo citati nel sito, letto
 * nella scheda di ciascun atto. Il giorno dopo il portale risponde «Atto non
 * disponibile o non più in pubblicazione».
 */
export const ALBO_PUBLICATION_ENDS: Readonly<Record<string, string>> = {
  "286932": "2026-11-29",
  "287714": "2026-11-30",
  "287718": "2026-11-30",
  "287720": "2026-11-30",
  "287733": "2026-11-30",
  "288049": "2026-12-15",
  "288051": "2026-12-15",
  "288053": "2026-12-15",
  "288717": "2026-12-04",
  "288718": "2026-12-04",
  "289887": "2026-12-19",
  "289929": "2026-12-07",
  "289930": "2026-12-07",
  "290179": "2026-12-10",
  // Già fuori pubblicazione al controllo del 24 dicembre: fine esatta non nota.
  "290202": "2026-12-23",
  "290771": "2026-12-24",
  "290774": "2026-12-24",
  "291297": "2026-12-13",
  "291879": "2026-12-25",
  "292267": "2026-12-14",
  "292362": "2026-12-26",
  "292392": "2026-12-26",
  "292547": "2026-12-26",
  "292573": "2026-12-27",
  "292580": "2026-12-27",
  "292582": "2026-12-27",
  "292588": "2026-12-27",
  "292767": "2026-12-17",
  "293623": "2026-12-18",
  "293624": "2026-12-18",
  "294084": "2026-12-19",
  "294701": "2027-01-01",
  "294863": "2026-12-18",
  "294864": "2026-12-20",
  "295333": "2026-12-21",
  "296164": "2026-12-24",
  "296233": "2027-01-05",
  "296251": "2027-01-05",
  "297027": "2026-12-28",
  "297640": "2026-12-30",
  "300144": "2027-01-14",
  "300146": "2027-01-14",
  "300148": "2027-01-14",
  "300178": "2027-01-14",
  "298504": "2027-01-10", // Albo 2026/4295, ordinanza 338
  "295717": "2027-01-02",
  "296254": "2027-01-05",
  "296685": "2027-01-06",
  "298157": "2027-01-08",
  "298977": "2027-01-12",
  "300629": "2027-01-15",
  "300759": "2027-01-15",
};

const alboAct = /\/papca-ap\/-\/papca\/display\/(\d+)/;

/** Vero se il collegamento porta a un atto che l’Albo non mostra più. */
export function isClosedAlboAct(url: string | null | undefined, now?: Date) {
  const id = url?.match(alboAct)?.[1];
  const until = id && ALBO_PUBLICATION_ENDS[id];
  return Boolean(until && !isCurrent({ until }, now));
}
