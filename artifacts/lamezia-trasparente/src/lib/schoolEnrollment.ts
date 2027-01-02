/** MIM note 222952 of 22 December 2026, published by USR Calabria on 23 December. */
export const SCHOOL_ENROLLMENT = {
  published: "2026-12-23",
  start: "2027-01-12",
  end: "2027-02-16",
  onlineOpens: "2027-01-12T08:00:00+01:00",
  onlineCloses: "2027-02-16T20:00:00+01:00",
  notice: "https://www.istruzione.calabria.it/aoodgosv-registro-ufficiale-2026-0222952/",
  circular: "https://www.istruzione.calabria.it/wp-content/uploads/2026/12/AOODGOSV.REGISTRO-UFFICIALE.2026.0222952.pdf",
  unica: "https://unica.istruzione.gov.it/it/orientamento/iscrizioni",
} as const;

export const SCHOOL_ONLINE_BOUNDS = [Date.parse(SCHOOL_ENROLLMENT.onlineOpens), Date.parse(SCHOOL_ENROLLMENT.onlineCloses)] as const;

export function schoolOnlinePhase(now: Date) {
  const t = now.getTime();
  return t < SCHOOL_ONLINE_BOUNDS[0] ? "before" : t < SCHOOL_ONLINE_BOUNDS[1] ? "open" : "closed";
}
