import records from "../data/calendario.json";
import { withPublicBasePath } from "./publicBasePath";
import { zonaDiMemoria } from "./zoneCitta";

export type Memory = (typeof records.episodes)[number] & {
  historicalSignificance?: string;
};
export type Photo = (typeof records.photos)[keyof typeof records.photos];
export type MemoryPlace = {
  label: string;
  areas: string[];
  locality: string | null;
  street?: string;
  atlasIds?: string[];
};
// Keep old permalinks readable without mixing their records into the calendar.
export const memoryResources: {
  places: Record<string, MemoryPlace>;
  photos: Record<string, Photo>;
  sources: Record<string, { label: string; url: string }>;
  themes: Record<string, string>;
  areas: Record<string, string>;
} = records;
function isHistorical(e: Memory) {
  return (
    Number.isInteger(e.year) &&
    typeof e.historicalSignificance === "string" &&
    e.historicalSignificance.trim().length > 0
  );
}
export function archivedStory(id: string | null) {
  return records.episodes.find((e) => e.id === id && !isHistorical(e));
}
function referenced<T>(
  source: Record<string, T>,
  ids: string[],
): Record<string, T> {
  return Object.fromEntries([...new Set(ids)].map((id) => [id, source[id]]));
}
// One opt-in selection feeds home, search, the atlas, related stories and JSON.
const episodes: Memory[] = records.episodes.filter(isHistorical);
const places = referenced(
  memoryResources.places,
  episodes.map((e) => e.place),
);
export const calendar = {
  reviewedAt: records.reviewedAt,
  episodes,
  places,
  areas: referenced(
    memoryResources.areas,
    Object.values(places).flatMap((p) => p.areas),
  ),
  themes: referenced(
    memoryResources.themes,
    episodes.map((e) => e.theme),
  ),
  photos: referenced(
    memoryResources.photos,
    episodes.flatMap((e) => e.photos),
  ),
  sources: referenced(
    memoryResources.sources,
    episodes.flatMap((e) => e.evidence.sources),
  ),
};
export const calendarPath = "/calendario-civico";
export const months = [
  "gennaio",
  "febbraio",
  "marzo",
  "aprile",
  "maggio",
  "giugno",
  "luglio",
  "agosto",
  "settembre",
  "ottobre",
  "novembre",
  "dicembre",
];
const pad = (n: number) => String(n).padStart(2, "0");
// A civil day key is independent of the current year, weekday and UTC offset.
export const days = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31].flatMap(
  (n, m) => Array.from({ length: n }, (_, i) => pad(m + 1) + "-" + pad(i + 1)),
);
export const dayLabel = (key: string) =>
  Number(key.slice(3)) + " " + months[Number(key.slice(0, 2)) - 1];
export const dateLabel = (e: Memory) =>
  dayLabel(e.day) + (e.year ? " " + e.year : " · Tradizione");
export const storyPath = (e: Memory) =>
  calendarPath + "?giorno=" + e.day + "&storia=" + e.id;
export const imagePath = (key: string) =>
  withPublicBasePath(`/memorie/${key}.webp`);
export function photoType(e: Memory, photo: Photo) {
  return photo.episode === e.id && photo.date === e.year + "-" + e.day
    ? "Foto del giorno"
    : "Foto di contesto";
}
export function photoCredit(e: Memory) {
  const photo = memoryResources.photos[e.photos[0]];
  if (!photo) return undefined;
  return [photo.caption, photo.author, photo.license, "Wikimedia Commons"].join(
    " · ",
  );
}
export function dayInRome(now: Date) {
  const civil = new Intl.DateTimeFormat("it-IT", {
    timeZone: "Europe/Rome",
    day: "2-digit",
    month: "2-digit",
  }).formatToParts(now);
  return (
    civil.find((p) => p.type === "month")!.value +
    "-" +
    civil.find((p) => p.type === "day")!.value
  );
}
// Exact references only. The statistical locality is a separate, wider filter.
export function storiesAtAtlasPlace(id: string) {
  return calendar.episodes.filter((e) =>
    calendar.places[e.place].atlasIds?.includes(id),
  );
}
export function placeProfile(place: MemoryPlace) {
  const id =
    place.atlasIds?.[0] ?? (place.locality ? "loc:" + place.locality : null);
  return id ? "/temi?" + new URLSearchParams({ luogo: id }) : null;
}
/** Le storie il cui luogo sta in una zona sola. */
export const storiesInZone = (zone: string) =>
  calendar.episodes.filter((e) => zonaDiMemoria(e.place)?.id === zone);
export function storiesInLocality(locality: string) {
  return calendar.episodes.filter(
    (e) => calendar.places[e.place].locality === locality,
  );
}
/** I dodici mesi, anche quelli ancora vuoti. */
export const byMonth = (pool = calendar.episodes) =>
  months.map((name, i) => ({
    name,
    stories: pool.filter((e) => Number(e.day.slice(0, 2)) === i + 1),
  }));
export function onDay(day: string, pool = calendar.episodes) {
  return pool.filter((e) => e.day === day);
}
export function dailyReading(day: string): Memory | undefined {
  return calendar.episodes.find((e) => e.day === day);
}
export const fold = (q: string) =>
  q
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export const filters = [
  "tema",
  "epoca",
  "localita",
  "zona",
  "sito",
  "q",
] as const;
export function filterMemories(params: URLSearchParams) {
  const query = fold(params.get("q") ?? "");
  const theme = params.get("tema"),
    locality = params.get("localita"),
    zone = params.get("zona"),
    site = params.get("sito"),
    era = params.get("epoca");
  return calendar.episodes.filter((e) => {
    const place = calendar.places[e.place];
    if (
      (theme && theme !== e.theme) ||
      (site && !place.atlasIds?.includes(site)) ||
      (zone && zonaDiMemoria(e.place)?.id !== zone) ||
      (locality && locality !== place.locality)
    )
      return false;
    if (era === "prima" && !(e.year && e.year < 1968)) return false;
    if (era === "dopo" && !(e.year && e.year >= 1968)) return false;
    if (era === "tradizione") return false;
    if (!query) return true;
    const haystack = fold(
      [
        e.title,
        e.story,
        e.historicalSignificance,
        dateLabel(e),
        place.label,
        ...place.areas.map((key) => memoryResources.areas[key]),
        calendar.themes[e.theme],
        e.evidence.note,
        ...e.evidence.sources.map((k) => calendar.sources[k].label),
      ].join(" "),
    );
    return query.split(" ").every((part) => haystack.includes(part));
  });
}
export function readingFor(params: URLSearchParams, today: string) {
  const pool = filterMemories(params);
  const preferred = pool.find((e) => e.id === params.get("storia"));
  const request = params.get("giorno");
  const filtered = filters.some((k) => params.get(k));
  const day =
    preferred?.day ??
    (request && days.includes(request)
      ? request
      : filtered && pool.length
        ? pool[0].day
        : today);
  const events = onDay(day, pool);
  const reading = preferred ?? events.at(0);
  const next = pool.find((e) => e.day > day) ?? pool[0];
  return { pool, filtered, day, events, reading, next };
}
