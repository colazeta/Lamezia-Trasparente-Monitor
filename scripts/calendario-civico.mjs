#!/usr/bin/env node
// Offline by default. Search results are leads for editorial review, never calendar records.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    discover: { type: "boolean" },
    from: { type: "string" },
    query: { type: "string" },
  },
});
const app = new URL("../artifacts/lamezia-trasparente/", import.meta.url);
const { episodes: catalogue, photos, places, areas, themes, sources, reviewedAt } =
  JSON.parse(readFileSync(new URL("src/data/calendario.json", app), "utf8"));
const episodes = [];
const dayMs = 86400000;
const yearStart = Date.UTC(2000, 0, 1);
const days = Array.from({ length: 366 }, (_, i) =>
  new Date(yearStart + i * dayMs).toISOString().slice(5, 10),
);
const validDate = (value) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;
const https = (url) => new URL(url).protocol === "https:";
const ids = new Set(),
  covered = new Set(),
  known = new Set();
const normalise = (url) => {
  const parsed = new URL(url);
  parsed.hash = "";
  return parsed.href.replace(/\/$/, "");
};
assert(validDate(reviewedAt), "Invalid reviewedAt");
assert(catalogue.length, "Empty catalogue");
for (const [id, photo] of Object.entries(photos)) {
  assert(
    /^[a-z0-9-]+$/.test(id) &&
      photo.author &&
      photo.caption &&
      https(photo.source),
    id,
  );
  assert(
    ["CC0", "Pubblico dominio", "CC BY-SA 3.0", "CC BY-SA 4.0"].includes(
      photo.license,
    ),
    id,
  );
  if (photo.episode === null) assert(photo.date === null, id);
  else {
    const match = catalogue.find((e) => e.id === photo.episode);
    assert(
      match &&
        match.year &&
        match.photos.includes(id) &&
        validDate(photo.date) &&
        photo.date === match.year + "-" + match.day,
      id,
    );
  }
  const data = readFileSync(new URL("public/memorie/" + id + ".webp", app));
  assert(
    data.toString("ascii", 0, 4) === "RIFF" &&
      data.toString("ascii", 8, 12) === "WEBP",
    id,
  );
  // Le misure servono a riservare lo spazio prima che la foto arrivi.
  assert(photo.width > 0 && photo.height > 0, id);
}
for (const [id, source] of Object.entries(sources)) {
  assert(source.label && https(source.url), id);
  known.add(normalise(source.url));
}
let previous = "";
for (const e of catalogue) {
  const { id, day, year, theme, place, title, story, evidence } = e;
  assert(/^[a-z0-9-]+$/.test(id) && !ids.has(id), id);
  assert(
    days.includes(day) && day >= previous,
    "Sort by day or correct invalid date for " + id,
  );
  assert(
    year === null ||
      (Number.isInteger(year) &&
        validDate(year + "-" + day) &&
        year + "-" + day <= reviewedAt),
    id,
  );
  assert(
    title &&
      story &&
      themes[theme] &&
      places[place]?.label &&
      places[place].areas.length &&
      places[place].areas.every((a) => Object.hasOwn(areas, a)),
    id,
  );
  // Una data può stare senza foto: meglio niente che una veduta qualunque.
  assert(
    Array.isArray(e.photos) && e.photos.every((k) => Object.hasOwn(photos, k)),
    id,
  );
  assert(
    evidence.kind &&
      evidence.note &&
      evidence.sources.length &&
      evidence.sources.every((k) => Object.hasOwn(sources, k)),
    id,
  );
  ids.add(id);
  if (Object.hasOwn(e, "historicalSignificance")) {
    assert(
      year !== null &&
        typeof e.historicalSignificance === "string" &&
        e.historicalSignificance.trim(),
      "Historical entries need an exact year and a reason for inclusion: " + id,
    );
    episodes.push(e);
    covered.add(day);
  }
  previous = day;
}
assert(episodes.length, "No historical anniversaries selected");
const from =
  values.from ??
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(
    new Date(),
  );
assert(validDate(from), "Use --from YYYY-MM-DD");
const start = days.indexOf(from.slice(5));
const upcoming = [...days.slice(start), ...days.slice(0, start)]
  .slice(0, 28)
  .filter((day) => covered.has(day));
const frequency = Object.entries(areas)
  .map(([k, label]) => ({
    label,
    count: episodes.filter((e) => places[e.place].areas.includes(k)).length,
  }))
  .sort((a, b) => a.count - b.count);
const topics = [
  "storia di Sambiase",
  "unificazione dei tre comuni",
  "ricostruzione dopo il terremoto",
  "storia di Nicastro",
  "bonifica della piana",
  "storia di Sant’Eufemia",
  "storia delle ferrovie",
  "memoria collettiva",
  "archivio storico",
];
const week = Math.floor((Date.parse(from) - yearStart) / (7 * dayMs));
const query =
  values.query ??
  topics[((week % topics.length) + topics.length) % topics.length];
const report = {
  from,
  reviewedAt,
  episodes: episodes.length,
  archived: catalogue.length - episodes.length,
  covered: covered.size,
  missing: 366 - covered.size,
  before1968: episodes.filter((e) => e.year !== null && e.year < 1968).length,
  photos: new Set(episodes.flatMap((e) => e.photos)).size,
  sources: new Set(episodes.flatMap((e) => e.evidence.sources)).size,
  upcomingAnniversaries: upcoming,
  leastRepresentedAreas: frequency.slice(0, 4),
  search: query,
  leads: [],
  unavailable: [],
};
if (values.discover) {
  // Only public WordPress search endpoints. No article bodies, reader traffic or writes.
  const sites = ["www.lameziainforma.it", "www.corrieredilamezia.it"];
  await Promise.all(
    sites.map(async (site) => {
      const api = new URL("https://" + site + "/wp-json/wp/v2/search");
      api.searchParams.set("search", query);
      api.searchParams.set("per_page", "5");
      try {
        const response = await fetch(api, {
          signal: AbortSignal.timeout(12000),
          redirect: "error",
          headers: { accept: "application/json" },
        });
        if (!response.ok) throw Error("HTTP " + response.status);
        const items = await response.json();
        if (!Array.isArray(items)) throw Error("Invalid search response");
        for (const item of items.slice(0, 5)) {
          const url = new URL(item.url);
          const key = normalise(item.url);
          if (
            url.protocol !== "https:" ||
            url.hostname !== site ||
            known.has(key)
          )
            continue;
          known.add(key);
          report.leads.push({ site, url: key });
        }
      } catch (error) {
        report.unavailable.push({ site, error: error.message });
      }
    }),
  );
  report.leads.sort((a, b) => a.url.localeCompare(b.url));
  report.unavailable.sort((a, b) => a.site.localeCompare(b.site));
  if (report.unavailable.length === sites.length) process.exitCode = 2;
}
console.log(JSON.stringify(report, null, 2));
