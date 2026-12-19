import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import snapshot from "../../../data/public/canonical/civic-snapshot.json";
import { assertCivicPublicSnapshot } from "@workspace/publication-standardisation/canonical-public";
import { buildCivicIndex } from "../../../lib/civic-atlas/src/index";
import { geoFilters, geoMode } from "../../../lib/civic-atlas/src/query";
import { populationContext } from "./civic-population";
import { registeredPlaces } from "../../../lib/civic-atlas/src/geography";
import { withGeoFrame } from "../../../lib/civic-atlas/src/geo-frames";
import { civicGraph } from "../../../lib/civic-atlas/src/jsonld";
import { federateKnowledge, publicRoutePatterns } from "../../../lib/civic-atlas/src/universal.mjs";
import calendar from "../src/data/calendario.json";
import controls from "../src/lib/presidi/repertorio.json";
import registry from "../../../architecture/data-domain-registry.v1.json";
import { civicOtherActs, sectionOfPoint, sheetOfPoint } from "./civic-acts";
import { civicPublications } from "./civic-publications";
import { civicSessions, linkSessionDecisions } from "./civic-sessions";

const edition: unknown = snapshot;
assertCivicPublicSnapshot(edition);
const acts = [
  ...civicPublications(edition).map((row) => ({
    ...row,
    edition: "canonical" as const,
  })),
  ...civicOtherActs(),
];
linkSessionDecisions(acts);
const rows = [...acts, ...civicSessions()];
const index = buildCivicIndex(rows, edition.body_hash);
// Exact public landmarks only. A navigation envelope or a centroid is never
// sufficient for attribution to a census polygon.
const polygons = JSON.parse(
  readFileSync(
    new URL(
      "../../../data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
      import.meta.url,
    ),
    "utf8",
  ),
).features;
index.population = populationContext(polygons);
const streetCounts = new Map<string, number>();
for (const place of registeredPlaces()) {
  index.places[place.id] ??= withGeoFrame(place);
  if (place.id.startsWith("anncsu:"))
    streetCounts.set(place.label, (streetCounts.get(place.label) ?? 0) + 1);
}
const housingRoads = JSON.parse(
  readFileSync(new URL("../src/data/casa/micro.json", import.meta.url), "utf8"),
).roads;
for (const p of Object.values(index.places)) {
  if (
    p.id.startsWith("anncsu:") &&
    streetCounts.get(p.label) === 1 &&
    Object.hasOwn(housingRoads, p.label)
  )
    index.places[p.id] = { ...p, housingStreet: true };
  if (
    p.kind !== "edificio" ||
    p.precision !== "punto" ||
    p.lon == null ||
    p.lat == null
  )
    continue;
  const [section] = sectionOfPoint([p.lon, p.lat], polygons);
  const sheetId = sheetOfPoint([p.lon, p.lat]);
  if (sheetId)
    assert(index.places["foglio:" + sheetId], "Foglio non censito " + sheetId);
  index.places[p.id] = { ...p, sectionId: section?.slice(4), sheetId };
}
const ids = new Set<string>();
for (const row of index.records) {
  for (const key of [row.id, ...(row.aliases ?? [])]) {
    assert(!ids.has(key), "Duplicate identifier " + key);
    ids.add(key);
  }
  assert(
    row.themes.length && row.phaseEvidence && row.sources.length,
    "Incomplete reference " + row.id,
  );
  assert(
    !row.date || /^\d{4}-\d{2}-\d{2}/.test(row.date),
    "Invalid date " + row.id,
  );
  assert(
    row.placeIds.every(
      (id) =>
        index.places[id] &&
        row.placeConfidence[id] &&
        row.placeEvidence?.[id]?.source.url,
    ),
    "Missing place " + row.id,
  );
}
assert(
  rows.every((row) => ids.has(row.id)),
  "Source lost during reconciliation",
);
const emit = (ext: string, value: unknown) =>
  writeFileSync(
    new URL("../public/data/atlante-civico." + ext, import.meta.url),
    JSON.stringify(value) + "\n",
  );
emit("json", index);
const knowledge = federateKnowledge(
  civicGraph(index),
  index,
  calendar,
  controls,
  registry.conceptualCatalog,
  publicRoutePatterns(readFileSync(new URL("../src/Router.tsx", import.meta.url), "utf8")),
);
emit("jsonld", knowledge.graph);
writeFileSync(
  new URL("../public/data/knowledge-coverage.json", import.meta.url),
  JSON.stringify(knowledge.coverage, null, 2) + "\n",
);
console.log("Copertura semantica", knowledge.coverage.counts, knowledge.coverage.routeAudit);
console.log("Atlante civico", {
  inputs: rows.length,
  references: index.records.length,
  profiles: Object.keys(index.places).length,
  denominators: Object.keys(index.population.byPlace).length,
  fundedProjects: index.records.filter((r) => r.funding).length,
  georeferenced: index.records.filter((r) => r.placeIds.length).length,
  fromReferences: index.records.filter((r) => geoMode(r) === "collegato")
    .length,
  mapped: index.records.filter((r) => geoFilters(index, r).includes("mappa"))
    .length,
  municipal: index.records.filter((r) => r.geoScope === "comunale").length,
  awaitingTheme: index.records.filter(
    (r) => r.themes[0].id === "non_classificato",
  ).length,
});
