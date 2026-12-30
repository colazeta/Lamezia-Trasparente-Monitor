import agenda from "../data/vivere.json";
import { nomiZone, scelte, zoneDellEvento } from "./zoneLuoghi";

/** How far the point can be trusted: the venue, its square, its street or only the area. */
export type Precision = "sede" | "piazza" | "strada" | "zona";
export interface EventPlace {
  name: string;
  area: string;
  address?: string;
  point?: [number, number];
  precision?: Precision;
  geoSource?: string;
}
export interface Appointment {
  id: string;
  title: string;
  category: string;
  place: string;
  start: string;
  end?: string;
  series?: string;
  note?: string;
  family?: boolean;
  cost: "free" | "paid" | "unknown";
  booking?: string;
  reservation?: string;
  checked: string;
  sources: string[];
  status?: "cancelled" | "postponed" | "soldout" | "changed" | "scheduled";
}
export const places = agenda.places as unknown as Record<string, EventPlace>;
export const approximate = (p: EventPlace) =>
  p.precision === "strada" || p.precision === "zona";
/** Two rooms of one building share a point, so they are found together. */
export const sameSpot = (a: string, b: string) =>
  a === b ||
  (places[a]?.point !== undefined &&
    places[a].point?.join() === places[b]?.point?.join());
/** A venue opens on its own point. Otherwise its name and address are safer. */
export function directionsTo(p: EventPlace) {
  const destination =
    p.precision === "sede" && p.point
      ? p.point.join(",")
      : [p.name, p.address, "Lamezia Terme"].filter(Boolean).join(", ");
  return (
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent(destination)
  );
}
export const events = agenda.events as Appointment[];
export const categories = [...new Set(events.map((e) => e.category))].sort();
/** The analysis zone of a venue. «A Sant’Eufemia» means any zone of the old town. */
export const zonesOf = zoneDellEvento;
export const zoneName = (place: string) => {
  const [zone, ...others] = zonesOf(place);
  return zone && !others.length ? nomiZone[zone] : places[place].area;
};
export const zones = scelte(events.flatMap((e) => zonesOf(e.place)));
export const lastEdition = events.reduce(
  (max, e) => (e.checked > max ? e.checked : max),
  "",
);
export const periods = {
  next: "In programma",
  today: "Oggi",
  tomorrow: "Domani",
  weekend: "Weekend",
  month: "Questo mese",
  past: "Archivio",
};
export type Period = keyof typeof periods;
export const costLabels = {
  free: "Gratuito",
  paid: "A pagamento",
  unknown: "Costo non indicato",
};
export const changes = {
  cancelled: "Annullato",
  postponed: "Rinviato",
  soldout: "Posti esauriti",
  changed: "Programma variato",
  scheduled: "",
};
const formatter = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Rome",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
export function inRome(now: Date) {
  return formatter.format(now).replace(" ", "T");
}
export function localDate(
  iso: string,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
  },
) {
  return new Date(iso.slice(0, 10) + "T12:00Z").toLocaleDateString("it-IT", {
    ...options,
    timeZone: "UTC",
  });
}
export function addDays(iso: string, n: number) {
  const d = new Date(iso.slice(0, 10) + "T12:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function dateWindow(
  period: Period,
  today: string,
  day: string,
): [string, string] {
  if (day) return [day, day];
  if (period === "past") return ["", addDays(today, -1)];
  if (period === "today") return [today, today];
  if (period === "tomorrow") return [addDays(today, 1), addDays(today, 1)];
  if (period === "weekend") {
    const weekday = new Date(today + "T12:00Z").getUTCDay();
    const sunday = addDays(today, (7 - weekday) % 7);
    return [weekday === 0 ? today : addDays(sunday, -1), sunday];
  }
  return [today, period === "month" ? today.slice(0, 7) + "-31" : "9999-12-31"];
}
export const endsOn = (e: Appointment) => (e.end ?? e.start).slice(0, 10);
export function ended(e: Appointment, now: string) {
  return e.end?.includes("T") ? e.end <= now : endsOn(e) < now.slice(0, 10);
}
/** Includes every date touched by the event. */
export const lasting = (e: Appointment) => endsOn(e) !== e.start.slice(0, 10);
/** Timed overnight events stay with their start date in the Vivere agenda. */
export function showInMultiDayAgenda(e: Appointment) {
  if (!lasting(e)) return false;
  if (!e.start.includes("T") || !e.end?.includes("T")) return true;
  return e.end >= addDays(e.start, 1) + e.start.slice(10);
}
export const available = (e: Appointment) =>
  e.status !== "cancelled" && e.status !== "postponed";
export interface Filters {
  period: Period;
  day: string;
  category: string;
  zone: string;
  venue: string;
  free: boolean;
  family: boolean;
  query: string;
}
export const initial: Filters = {
  period: "next",
  day: "",
  category: "",
  zone: "",
  venue: "",
  free: false,
  family: false,
  query: "",
};
function clean(s: string) {
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[\W_]+/g, " ")
    .trim();
}
export function selectEvents(
  all: Appointment[],
  f: Filters,
  now: string,
  allDates = false,
) {
  const today = now.slice(0, 10);
  const [lo, hi] = dateWindow(f.period, today, f.day);
  const query = clean(f.query).split(" ");
  const out = all.filter((e) => {
    const p = places[e.place];
    if (
      (f.free && e.cost !== "free") ||
      (f.family && !e.family) ||
      (f.category && e.category !== f.category) ||
      (f.venue && !sameSpot(f.venue, e.place)) ||
      (f.zone && !zonesOf(e.place).includes(f.zone))
    )
      return false;
    if (f.query) {
      const t = clean(
        [
          e.title,
          e.category,
          e.note,
          e.series,
          p.name,
          p.area,
          zoneName(e.place),
          p.address,
        ].join(" "),
      );
      if (!query.every((q) => t.includes(q))) return false;
    }
    if (allDates) return true;
    if (!f.day && f.period === "past") return ended(e, now);
    if (
      !f.day &&
      f.period === "next" &&
      (ended(e, now) || (!e.end && e.start.includes("T") && e.start < now))
    )
      return false;
    return endsOn(e) >= lo && e.start.slice(0, 10) <= hi;
  });
  return !f.day && f.period === "past" ? out.reverse() : out;
}
export interface Row {
  event: Appointment;
  others: Appointment[];
}
/** The same activity on three or more dates takes one row, at its first date. */
export function foldRepeats(items: Appointment[]): Row[] {
  const key = (e: Appointment) => clean(e.title) + "|" + e.place;
  const dates = new Map<string, Appointment[]>();
  for (const e of items)
    if (!showInMultiDayAgenda(e)) dates.set(key(e), [...(dates.get(key(e)) ?? []), e]);
  return items.flatMap((event): Row[] => {
    const all = dates.get(key(event)) ?? [];
    if (showInMultiDayAgenda(event) || all.length < 3) return [{ event, others: [] }];
    return all[0] === event ? [{ event, others: all.slice(1) }] : [];
  });
}
/** Joins the points that would overlap on screen. */
export function joinNear<T extends { x: number; y: number }>(
  points: T[],
  distance: number,
) {
  const groups: { x: number; y: number; members: T[] }[] = [];
  for (const p of points) {
    const near = groups.find(
      (g) => Math.hypot(g.x - p.x, g.y - p.y) < distance,
    );
    if (near) near.members.push(p);
    else groups.push({ x: p.x, y: p.y, members: [p] });
  }
  return groups;
}
export function sourceName(link: string) {
  const key = new URL(link).hostname.replace(/^www\./, "");
  return (
    (
      {
        "comune.lamezia-terme.cz.it": "Comune di Lamezia Terme",
        "lameziaterme.trasparenza-valutazione-merito.it": "Albo Pretorio · Comune di Lamezia Terme",
        "amaeventi.org": "AMA Calabria",
        "scenarivisibili.it": "TIP Teatro",
        "lametino.it": "il Lametino",
        "lameziaterme.it": "LameziaTerme.it",
        "corrieredilamezia.it": "Corriere di Lamezia",
        "lameziainforma.it": "LameziaInforma",
        "calabriastraordinaria.it": "Calabria Straordinaria",
      } as Record<string, string>
    )[key] ?? key
  );
}

// Derive UTC using Rome's offset on the event date, independently of the visitor's time zone.
function utc(iso: string) {
  const local = Date.parse(iso + ":00Z");
  const offset = Date.parse(inRome(new Date(local)) + ":00Z") - local;
  return new Date(local - offset).toISOString().replace(/[-:]|\.\d{3}/g, "");
}
function escapeIcs(s: string) {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/[,;]/g, (m) => "\\" + m);
}
function fold(line: string) {
  const encoder = new TextEncoder();
  let length = 0,
    result = "";
  for (const c of line) {
    const n = encoder.encode(c).length;
    if (length + n > 75) {
      result += "\r\n ";
      length = 1;
    }
    result += c;
    length += n;
  }
  return result;
}
export function calendarFile(e: Appointment, now = new Date()) {
  const p = places[e.place],
    timed = e.start.includes("T");
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const asDay = (d: string) => d.replaceAll("-", "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lamezia Trasparente//Vivere Lamezia//IT",
    "BEGIN:VEVENT",
    "UID:" + e.id + "@vivere.lamezia-trasparente.pages.dev",
    "DTSTAMP:" + stamp,
    "SUMMARY:" + escapeIcs(e.title),
    "LOCATION:" +
      escapeIcs(
        [p.name, p.address, "Lamezia Terme"].filter(Boolean).join(", "),
      ),
    p.precision === "sede" && p.point ? "GEO:" + p.point.join(";") : "",
    timed ? "DTSTART:" + utc(e.start) : "DTSTART;VALUE=DATE:" + asDay(e.start),
    e.end
      ? timed
        ? "DTEND:" + utc(e.end)
        : "DTEND;VALUE=DATE:" + asDay(addDays(e.end, 1))
      : "",
    "DESCRIPTION:" +
      escapeIcs(
        [
          e.series,
          e.note,
          costLabels[e.cost],
          e.reservation,
          "Controlla la fonte prima di partire.",
          e.sources[0],
        ]
          .filter(Boolean)
          .join("\n"),
      ),
    "URL:" + e.sources[0],
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.filter(Boolean).map(fold).join("\r\n") + "\r\n";
}
