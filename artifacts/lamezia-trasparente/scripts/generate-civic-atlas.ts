import { projectHistory } from "../../../lib/civic-atlas/src/historical";
import { periods } from "../src/data/tracce";
import { places } from "../src/data/tracceLuoghi";
import { bodyReviews } from "./civic-body-reviews";
import { events } from "../src/lib/vivere";
import { civicArchives } from "./civic-archives";
import { articlePlaces } from "../../../lib/civic-atlas/src/article-places";
import { buildPlaceGraph } from "../../../lib/civic-atlas/src/place-graph";
import { councilSessionV0ReviewedRecords } from "../src/data/councilSessionV0Reviewed";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  buildStreetAreaIndex,
  addCadastralContexts,
  type SpatialResult,
} from "../../../lib/civic-atlas/src/street-areas";
import { collectStreetSpatialEvidence } from "../../../lib/civic-atlas/src/street-spatial.mjs";
import { readRecentStreetContext } from "../../../lib/civic-atlas/src/street-recent-context";
import { createHash } from "node:crypto";
import snapshot from "../../../data/public/canonical/civic-snapshot.json";
import { assertCivicPublicSnapshot } from "@workspace/publication-standardisation/canonical-public";
import { buildCivicIndex } from "../../../lib/civic-atlas/src/index";
import { geoFilters, geoMode } from "../../../lib/civic-atlas/src/query";
import { populationContext } from "./civic-population";
import { registeredPlaces } from "../../../lib/civic-atlas/src/geography";
import { withGeoFrame } from "../../../lib/civic-atlas/src/geo-frames";
import { civicGraph } from "../../../lib/civic-atlas/src/jsonld";
import {
  federateKnowledge,
  publicRoutePatterns,
} from "../../../lib/civic-atlas/src/universal.mjs";
import calendar from "../src/data/calendario.json";
import controls from "../src/lib/presidi/repertorio.json";
import registry from "../../../architecture/data-domain-registry.v1.json";
import { civicOtherActs, sectionOfPoint, sheetOfPoint } from "./civic-acts";
import { civicPublications } from "./civic-publications";
import {
  registerEdition,
  writeRegister,
} from "../../../scripts/albo-registro-grafo.mjs";
import { modelCoverage } from "../../../lib/civic-atlas/src/model-coverage";
import { relationExamples } from "../../../lib/civic-atlas/src/model-examples";
import { connectAtlas } from "../../../lib/civic-atlas/src/connections";
import {
  civicSessions,
  linkSessionDecisions,
  institutionalSources,
} from "./civic-sessions";
import { civicKnowledge } from "./civic-knowledge";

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
const censusGeometry = JSON.parse(
  readFileSync(
    new URL(
      "../../../data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
      import.meta.url,
    ),
    "utf8",
  ),
);
const polygons = censusGeometry.features;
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
// Complete municipal register audit; the private working coordinates never
// enter either public projection. Reject unreviewed changes to pinned inputs.
function verifiedInput(path: string, expected?: string) {
  const text = readFileSync(
    new URL("../../../" + path, import.meta.url),
    "utf8",
  );
  if (expected && createHash("sha256").update(text).digest("hex") !== expected)
    throw Error("Unreviewed source edition: " + path);
  return text;
}
const streetSpatial = collectStreetSpatialEvidence(
  verifiedInput(
    "data/raw/geo/anncsu_lamezia_stradario_20260602.csv",
    "90761af2032c1d1139517bb8f7f6f07da793a5d009c9d8ec2b0745509889d6e5",
  ),
  verifiedInput(
    "data/raw/geo/anncsu_lamezia_indirizzario_20260602.csv",
    "fb2941b1442c494402cb9e23653ee16ef0772d409353bfb3a57af4984522947e",
  ),
  verifiedInput(
    "data/interim/qa/anncsu_coordinate_suspect_points_2025.csv",
    "185b2e98cbe8b0135130bba92bb4c2d2cfdc1002ff2f71522194af364017a008",
  ),
  censusGeometry,
  JSON.parse(
    verifiedInput("artifacts/lamezia-trasparente/src/data/casa/fogli.json"),
  ),
  verifiedInput("data/interim/geo/anncsu_electoral_street_crosswalk_2025.csv"),
) as SpatialResult;
addCadastralContexts(index.places);
const streetBaseline = buildStreetAreaIndex(index.places, streetSpatial);
const recentReceipt = JSON.parse(
  verifiedInput("data/curated/territorio/anncsu-context-20261201.json"),
);
const microText = verifiedInput(
  "artifacts/lamezia-trasparente/src/data/casa/micro.json",
);
const registerText = verifiedInput(
  "data/raw/geo/anncsu_lamezia_stradario_20260602.csv",
);
const censusText = verifiedInput(
  "data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
);
const sha = (text: string) => createHash("sha256").update(text).digest("hex");
const recent = readRecentStreetContext(
  recentReceipt,
  JSON.parse(microText),
  registerText,
  censusGeometry.features,
  streetBaseline,
  {
    microSha256: sha(microText),
    registerSha256: sha(registerText),
    censusGeometrySha256: sha(censusText),
  },
);
index.streetAreas = buildStreetAreaIndex(index.places, streetSpatial, recent);
console.log("Copertura stradario e quartieri", index.streetAreas.coverage);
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
Object.assign(
  index,
  buildPlaceGraph(
    index.places,
    new Set(index.streetAreas.associations.map((a) => a.odonymId)),
  ),
);
index.articleIndex = articlePlaces(
  councilSessionV0ReviewedRecords,
  index.places,
  bodyReviews,
);
console.log("Menzioni nella rassegna", index.articleIndex.coverage);
// Session pages only need the handful of matching URLs, not the full atlas.
emit(
  "articoli.json",
  Object.fromEntries(
    index.articleIndex.articles.map((a) => [
      a.url,
      {
        title: a.title,
        places: a.mentions.map(({ id, headline, bodyReviewedAt }) => ({
          headline,
          bodyReviewedAt,
          id,
          label: index.places[id].label,
        })),
      },
    ]),
  ),
);
index.archiveIndex = civicArchives(index);
console.log("Archivi", index.archiveIndex.coverage);
// Secondary pages load a compact reverse lookup, never the full atlas.
emit(
  "rimandi.json",
  Object.fromEntries(
    index.archiveIndex.references
      .filter((r) =>
        [
          "eventi",
          "storie",
          "linee",
          "percorsi",
          "incidenti",
          "media",
        ].includes(r.archive),
      )
      .map((r) => [
        r.archive + ":" + r.id,
        {
          title: r.title,
          places: r.links.map(({ id }) => ({
            id,
            label: index.places[id].label,
          })),
        },
      ]),
  ),
);
emit("json", index);
// Reuse only already-public navigation frames. Never infer the project footprint.
emit("plastico.json", index.records.flatMap((record) => {
  if (!record.funding || record.href !== "/pnrr/" + record.funding.cup) return [];
  return record.placeIds.flatMap((id) => {
    const place = index.places[id];
    if (!place?.bounds || place.confidence !== "alta" ||
        !["quartiere", "edificio", "frazione"].includes(place.kind)) return [];
    return [{ title: record.title, cup: record.funding!.cup, placeId: id,
      label: place.label, bounds: place.bounds }];
  });
}));
// L’Atlante unico legge titolo, data e luoghi, non l’intero indice. Un luogo
// citato insieme a ciò che lo contiene conta una volta, nel più preciso.
const precisi = (ids: string[]) =>
  ids.filter((id) => !ids.some((altro) => altro !== id &&
    [index.places[altro]?.parentId, index.places[altro]?.street?.id].includes(id)));
const atti = index.records.filter((r) => r.placeIds.length)
  .map((r) => [precisi(r.placeIds), r.kind, r.title, r.date ?? "", r.href] as const);
const cronacaStradale: { id: string; month: string; kind: string; place: string }[] = JSON.parse(
  readFileSync(new URL("../src/components/atlas/roads/reports.json", import.meta.url), "utf8"),
);
const luoghiIncidenti = new Map(index.archiveIndex.references
  .filter((r) => r.archive === "incidenti")
  .map((r) => [r.id, precisi(r.links.map(({ id }) => id))]));
// L’incrocio o il tratto già tracciato è più preciso dell’intera via.
const tracciate = new Set((JSON.parse(readFileSync(
  new URL("../src/components/atlas/roads/streets.json", import.meta.url), "utf8",
)) as { place: string }[]).map(({ place }) => place));
const incidenti = cronacaStradale.map((r) => [
  tracciate.has(r.place) ? ["strada:" + r.place] : (luoghiIncidenti.get(r.id) ?? []), "incidente", r.kind + ", " + r.place, r.month,
  "/atlante-territoriale?tema=incidenti&episodio=" + r.id + "#inventario",
] as const);
emit("fatti.json", {
  esaminati: index.records.length,
  nomi: Object.fromEntries([...atti, ...incidenti]
    .flatMap(([ids]) => ids.map((id) => [id, index.places[id]?.label ?? id.slice(7)]))),
  atti,
  incidenti,
});
const knowledge = federateKnowledge(
  civicGraph(index),
  index,
  calendar,
  controls,
  registry.conceptualCatalog,
  publicRoutePatterns(
    readFileSync(new URL("../src/Router.tsx", import.meta.url), "utf8"),
  ),
);
const { unlocated, ...historical } = projectHistory(
  knowledge.graph,
  periods,
  places,
);
const traces = knowledge.coverage.sections.find(
  (section: { section: string }) => section.section === "/tracce",
);
assert(traces, "Tracce missing from the conceptual catalogue");
traces.projection = "partial_graph";
traces.projectedKinds = Object.entries(historical).map(([kind, nodes]) => ({
  kind,
  nodes,
}));
console.log("Tracce del Lametino", historical, { unlocated });
const register = registerEdition(true);
const institutional = institutionalSources(index.records);
const { graph, audit } = connectAtlas(knowledge.graph, index, {
  register: register.graph,
  awards: register.awards,
  events,
  cards: register.cards,
  ...institutional,
  knowledge: await civicKnowledge(institutional.sessions),
});
const model = modelCoverage(graph, registry.conceptualCatalog);
const examples = relationExamples(
  graph,
  model.relations.filter((r) => r.assertions).map((r) => r.rdfProperty),
);
writeRegister(register);
emit("jsonld", graph);
emit("relazioni.json", {
  ...audit,
  model: {
    ...model,
    relations: model.relations.map((r) => ({
      ...r,
      examples: examples.get(r.rdfProperty) ?? [],
    })),
  },
});
// The links above bring in classes that the base federation does not count.
const instances = new Map(model.classes.map((c) => [c.id, c.instances]));
for (const [id, kinds] of Object.entries({
  "/organi": ["organisation"],
  "/regolamenti": ["regulation", "regulation_version"],
  "/beni-confiscati": ["asset"],
  "/vocabolario": ["lexical_entry", "cultural_text"],
  "/poesie": ["cultural_text"],
  "/leggende": ["cultural_text"],
  "/natale": ["local_tradition"],
  "/sapori": ["local_product", "local_tradition"],
  "/grammatica": ["grammar_topic"],
})) {
  const section = knowledge.coverage.sections.find(
    (s: { section: string }) => s.section === id,
  );
  assert(section, id + " missing from the conceptual catalogue");
  section.projection = "partial_graph";
  section.projectedKinds = kinds.map((kind) => ({
    kind,
    nodes: instances.get(kind) ?? 0,
  }));
}
console.log("Relazioni dell’Atlante", audit.references, audit.knowledge);
knowledge.coverage.counts.totalTopLevelNodes = audit.nodes;
writeFileSync(
  new URL("../public/data/knowledge-coverage.json", import.meta.url),
  JSON.stringify(knowledge.coverage, null, 2) + "\n",
);
console.log(
  "Copertura semantica",
  knowledge.coverage.counts,
  knowledge.coverage.routeAudit,
);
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
