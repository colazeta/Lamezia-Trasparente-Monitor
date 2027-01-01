import { readFileSync } from "node:fs";
import { territoryProfile } from "./memory";
import { collectStreetSpatialEvidence } from "./street-spatial.mjs";
import { createHash } from "node:crypto";
import { readRecentStreetContext, recentContextMethod } from "./street-recent-context";
import type { SpatialResult } from "./street-areas";
import { strict as assert } from "node:assert";
import test from "node:test";
import { registeredPlaces } from "./geography";
import { odonyms } from "./geo-data.generated";
import {
  addCadastralContexts,
  buildStreetAreaIndex,
  streetAreaRelations,
} from "./street-areas";
import { civicGraph } from "./jsonld";
import { buildCivicIndex } from "./index";

test("complete registered inventory and traceable non-exclusive street-area assertions", () => {
  const places = Object.fromEntries(
    [...registeredPlaces()].map((p) => [p.id, p]),
  );
  addCadastralContexts(places);
  const index = buildStreetAreaIndex(places);
  assert.equal(index.registeredIds.length, 1320);
  assert.equal(index.coverage.statisticalLocalities, 69);
  assert.equal(index.coverage.roads, 1078);
  assert.equal(index.coverage.otherRoadProfiles, 17);
  assert.ok(!Object.hasOwn(index.resolution, "area:sp-73"));
  assert.equal(index.coverage.linkedOdonyms, 339);
  assert.equal(index.coverage.sourceAssertions, 387);
  assert.equal(index.coverage.linkedRoads, 327);
  assert.equal(
    index.associations.filter((a) => a.method === "anncsu-locality").length,
    20,
  );
  assert.equal(
    index.unresolvedIds.length + index.coverage.linkedOdonyms,
    Object.keys(odonyms).length,
  );
  assert.equal(
    new Set(index.associations.map((a) => a.id)).size,
    index.associations.length,
  );
  for (const a of index.associations) {
    assert.ok(places[a.odonymId] && places[a.areaId]);
    assert.match(a.source.url, /^https:\/\//);
    assert.ok(streetAreaRelations(index, a.odonymId).includes(a));
    assert.ok(streetAreaRelations(index, a.areaId).includes(a));
  }
  assert.ok(
    index.unmatchedSourceLabels.some(
      (a) => a.reportedLabel === "Piazza Stocco" && a.candidateIds.length > 1,
    ),
  );
  assert.ok(index.associations.some((a) => a.scope === "service-context"));
  const multi = new Set(
    index.associations
      .filter((a) => places[a.odonymId].label === "VIA TOSCANA")
      .map((a) => a.areaId),
  );
  assert.ok(multi.size > 1);
  const base = buildCivicIndex([], "street-area-test");
  const graph = civicGraph({ ...base, places, streetAreas: index });
  assert.equal(
    graph["@graph"].filter((x) => x["@type"] === "lt:StreetAreaAssociation")
      .length,
    index.associations.length,
  );
  assert.equal(base.records.length, 0);
  assert.equal(index.coverage.classified, 1320);
  assert.equal(Object.keys(index.resolution).length, 1320);
});

test("homonyms, historical cadastral sources and multiple references stay distinct", () => {
  const places = Object.fromEntries(
    [...registeredPlaces()].map((p) => [p.id, p]),
  );
  addCadastralContexts(places);
  const index = buildStreetAreaIndex(places);
  assert.deepEqual(index.ambiguousLabels["PIAZZA STOCCO"], [
    "anncsu:1245284",
    "anncsu:1245950",
  ]);
  assert.equal(index.coverage.ambiguousNames, 3);
  for (const id of index.ambiguousLabels["PIAZZA STOCCO"])
    assert.equal(index.resolution[id], "unresolved");
  assert.deepEqual(
    streetAreaRelations(index, "anncsu:1245360").map((r) => r.areaId),
    ["catasto:A"],
  );
  const links = streetAreaRelations(index, "anncsu:1245818");
  assert.deepEqual(
    links.map((a) => a.areaId),
    ["loc:07916010010", "loc:07916010011"],
  );
  assert.ok(links.every((a) => a.extent === "undetermined"));
  assert.equal(places["anncsu:1245818"].parentId, undefined);
  assert.ok(index.coverage.uniquePairs < index.coverage.sourceAssertions);
  assert.equal(index.coverage.documentedLocalityRoads, 323);
  assert.throws(
    () =>
      buildStreetAreaIndex({
        ...places,
        "anncsu:1245818": { ...places["anncsu:1245818"], label: "Via diversa" },
      }),
    /Missing ANNCSU/,
  );
});

test("the pinned spatial edition reconciles without changing administrative attention", () => {
  const read = (name: string) =>
    readFileSync(new URL("../../../" + name, import.meta.url), "utf8");
  const places = Object.fromEntries(
    [...registeredPlaces()].map((p) => [p.id, p]),
  );
  addCadastralContexts(places);
  const spatial = collectStreetSpatialEvidence(
    read("data/raw/geo/anncsu_lamezia_stradario_20260602.csv"),
    read("data/raw/geo/anncsu_lamezia_indirizzario_20260602.csv"),
    read("data/interim/qa/anncsu_coordinate_suspect_points_2025.csv"),
    JSON.parse(
      read(
        "data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
      ),
    ),
    JSON.parse(read("artifacts/lamezia-trasparente/src/data/casa/fogli.json")),
    read("data/interim/geo/anncsu_electoral_street_crosswalk_2025.csv"),
  ) as SpatialResult;
  const index = buildStreetAreaIndex(places, spatial);
  const c = index.coverage;
  assert.deepEqual(
    [
      c.documentOnlyRoads,
      c.bothRoads,
      c.spatialOnlyRoads,
      c.referenceOnlyRoads,
      c.noContextRoads,
    ],
    [96, 231, 644, 60, 47],
  );
  assert.equal(c.linkedRoads, c.documentedRoads + c.spatialOnlyRoads);
  assert.equal(c.unresolvedRoads + c.linkedRoads, c.roads);
  assert.equal(c.spatialRoads, c.bothRoads + c.spatialOnlyRoads);
  assert.equal(c.sourceAssertions, 3224);
  assert.equal(c.uniquePairs, 3191);
  assert.equal(c.linkedRoads, 971);
  assert.equal(c.unresolvedRoads, 107);
  assert.equal(c.reviewLabels, 92);
  assert.equal(c.spatialRoads, 875);
  assert.equal(index.spatial?.audit.excludedFlagged, 345);
  assert.equal(index.spatial?.audit.accesses, 22757);
  assert.ok(!("relations" in index.spatial!));
  assert.equal(index.resolution["anncsu:1244976"], "documented");
  assert.deepEqual(
    [
      ...new Set(
        streetAreaRelations(index, "anncsu:1244976").map((r) => r.areaId),
      ),
    ],
    ["quartiere:bella"],
  );
  // The newer AgID receipt is separate evidence, not a rewrite of the June edition.
  const microText = read(
    "artifacts/lamezia-trasparente/src/data/casa/micro.json",
  );
  const registerText = read(
    "data/raw/geo/anncsu_lamezia_stradario_20260602.csv",
  );
  const geometryText = read(
    "data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
  );
  const receipt = JSON.parse(
    read("data/curated/territorio/anncsu-context-20261201.json"),
  );
  const sha = (text: string) => createHash("sha256").update(text).digest("hex");
  const hashes = {
    microSha256: sha(microText),
    registerSha256: sha(registerText),
    censusGeometrySha256: sha(geometryText),
  };
  const validate = (r: unknown, h = hashes) =>
    readRecentStreetContext(
      r,
      JSON.parse(microText),
      registerText,
      JSON.parse(geometryText).features,
      index,
      h,
    );
  const recent = validate(receipt);
  const updated = buildStreetAreaIndex(places, spatial, recent);
  assert.equal(updated.coverage.linkedRoads, 988);
  assert.equal(updated.coverage.unresolvedRoads, 90);
  assert.equal(updated.coverage.sourceAssertions, 3252);
  assert.equal(updated.coverage.uniquePairs, 3219);
  assert.equal(updated.coverage.spatialRoads, 892);
  assert.equal(updated.coverage.documentedRoads, c.documentedRoads);
  assert.deepEqual(
    updated.associations.filter((x) => x.method !== recentContextMethod),
    index.associations,
  );
  assert.deepEqual(updated.spatial, index.spatial);
  assert.equal(updated.recentSpatial?.roads, 17);
  assert.equal(updated.recentSpatial?.associations, 28);
  const musolino = streetAreaRelations(updated, "anncsu:1245050");
  assert.deepEqual(musolino.map((x) => x.areaId).sort(), [
    "loc:07916010008",
    "sez:0791600000032",
  ]);
  assert.ok(
    musolino.every(
      (x) =>
        x.source.date === "2026-12-01" &&
        x.extent === "undetermined" &&
        x.support === "3+",
    ),
  );
  assert.equal(
    updated.spatial?.dispositions.find((x) => x.odonymId === "anncsu:1245050")
      ?.status,
    "disconnected-positions",
  );
  assert.throws(
    () => validate(receipt, { ...hashes, microSha256: "changed" }),
    /input edition/,
  );
  const duplicate = structuredClone(receipt);
  duplicate.entries[1] = duplicate.entries[0];
  assert.throws(() => validate(duplicate), /identity or support/);
  const wrongCount = structuredClone(receipt);
  wrongCount.entries[0].sameAccessKeys--;
  assert.throws(() => validate(wrongCount), /identity or support/);
  const wrongArea = structuredClone(receipt);
  wrongArea.entries[0].areas = ["sez:0791600000001"];
  assert.throws(() => validate(wrongArea), /area scope/);
  const later = structuredClone(index);
  later.unresolvedIds = later.unresolvedIds.filter(
    (id) => id !== "anncsu:1245050",
  );
  later.coverage.unresolvedRoads--;
  const laterRecent = readRecentStreetContext(
    receipt,
    JSON.parse(microText),
    registerText,
    JSON.parse(geometryText).features,
    later,
    hashes,
  );
  assert.equal(laterRecent.rows.length, 26);
  assert.ok(laterRecent.rows.every((x) => x.odonymId !== "anncsu:1245050"));

  const base = buildCivicIndex([], "street-area-test");
  base.places = places;
  const street = "anncsu:1245818";
  base.records.push({
    id: "atto:1",
    title: "Manutenzione",
    kind: "atto",
    date: "2026-06-02",
    href: "/atto",
    sources: [{ url: "/atto", label: "Atto" }],
    phase: "menzione",
    phaseEvidence: "Atto",
    themes: [],
    placeIds: [street],
    placeConfidence: { [street]: "alta" },
  });
  const enriched = { ...base, streetAreas: index };
  for (const id of [street, "loc:07916010010", "loc:07916010011"]) {
    const profile = territoryProfile(enriched, new URLSearchParams(), id);
    assert.deepEqual(
      profile,
      territoryProfile(base, new URLSearchParams(), id),
    );
    assert.equal(profile.attention, id === street ? 1 : 0);
  }
  const newStreet="anncsu:1245050";
  base.records.push({...base.records[0],id:"atto:2",href:"/atto2",placeIds:[newStreet],placeConfidence:{[newStreet]:"alta"}});
  const revised={...base,streetAreas:updated};
  for(const id of [newStreet,"loc:07916010008","sez:0791600000032"]){
    const profile=territoryProfile(revised,new URLSearchParams(),id);
    assert.deepEqual(profile,territoryProfile(base,new URLSearchParams(),id));
    assert.equal(profile.attention,id===newStreet?1:0);
  }
  const graph = civicGraph(revised)["@graph"];
  const byId = new Map(graph.map((x) => [x["@id"], x]));
  assert.equal(graph.length, byId.size);
  for (const a of graph) {
    if (!("lt:associationOdonym" in a)) continue;
    const source = byId.get(a["lt:associationOdonym"]["@id"]);
    const target = byId.get(a["lt:associationArea"]["@id"]);
    assert.ok(
      source &&
        "lt:hasStreetAreaAssociation" in source &&
        source["lt:hasStreetAreaAssociation"]?.some(
          (r) => r["@id"] === a["@id"],
        ),
    );
    assert.ok(
      target &&
        "lt:hasAssociatedOdonymRelation" in target &&
        target["lt:hasAssociatedOdonymRelation"]?.some(
          (r) => r["@id"] === a["@id"],
        ),
    );
  }
  assert.throws(
    () =>
      buildStreetAreaIndex(places, {
        ...spatial,
        relations: [...spatial.relations, spatial.relations[0]],
      }),
    /Duplicate street-area/,
  );
  assert.throws(
    () =>
      buildStreetAreaIndex(places, {
        ...spatial,
        dispositions: spatial.dispositions.slice(1),
      }),
    /Incomplete street/,
  );
});

test("four individually verified service and institutional address contexts remain non-exclusive", () => {
  const places = Object.fromEntries([...registeredPlaces()].map((p) => [p.id, p]));
  addCadastralContexts(places);
  const index = buildStreetAreaIndex(places);
  const expected = [
    ["anncsu:1244987", "loc:07916010011", "reported-document-context", "2025-11-18", "Via Aeroporto"],
    ["anncsu:1245041", "quartiere:savutano", "reported-document-context", "2027-01-01", "Via Basilio Sposato"],
    ["anncsu:1245624", "loc:07916010011", "historical-service-context", "2016-12-09", "Via Massimo Campigli"],
    ["anncsu:1245727", "quartiere:nicastro", "municipal-service-context", "2025-07-28", "Via Papa Marcello II"],
  ];
  for (const [id, area, method, date, reported] of expected) {
    const relation = index.associations.find((a) => a.odonymId === id && a.areaId === area);
    assert.ok(relation, id);
    assert.equal(relation.method, method);
    assert.equal(relation.source.date, date);
    assert.equal(relation.reportedLabel, reported);
    assert.equal(relation.extent, "undetermined");
    assert.equal(places[id].parentId, undefined);
    assert.ok(streetAreaRelations(index, area).includes(relation));
    assert.ok(streetAreaRelations(index, id).includes(relation));
  }
  assert.ok(!index.unmatchedSourceLabels.some((row) => row.sourceId === "municipal2025" && row.reportedLabel === "Via Papa Marcello II"));
  assert.ok(index.unmatchedSourceLabels.some((row) => row.reportedLabel === "Via Cefaly"));
  assert.ok(index.unmatchedSourceLabels.some((row) => row.reportedLabel === "Via Campigli"));
  assert.ok(index.unmatchedSourceLabels.some((row) => row.reportedLabel === "Via Luigi De Sarro"));
  assert.ok(!index.associations.some((row) => row.odonymId === "anncsu:1244977" || row.odonymId === "anncsu:1245582"));
});
