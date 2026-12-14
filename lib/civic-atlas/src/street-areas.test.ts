import { strict as assert } from "node:assert";
import test from "node:test";
import { registeredPlaces } from "./geography";
import { odonyms } from "./geo-data.generated";
import { buildStreetAreaIndex, streetAreaRelations } from "./street-areas";
import { civicGraph } from "./jsonld";
import { buildCivicIndex } from "./index";

test("complete registered inventory and traceable non-exclusive street-area assertions", () => {
  const places = Object.fromEntries([...registeredPlaces()].map(p => [p.id, p]));
  const index = buildStreetAreaIndex(places);
  assert.equal(index.registeredIds.length, 1320);
  assert.equal(index.coverage.statisticalLocalities, 69);
  assert.equal(index.coverage.roads, 1078);
  assert.equal(index.coverage.linkedOdonyms, 219);
  assert.equal(index.coverage.sourceAssertions, 237);
  assert.equal(index.coverage.linkedRoads, 208);
  assert.equal(index.associations.filter(a => a.method === "anncsu-locality").length, 20);
  assert.equal(index.unresolvedIds.length + index.coverage.linkedOdonyms, Object.keys(odonyms).length);
  assert.equal(new Set(index.associations.map(a => a.id)).size, index.associations.length);
  for (const a of index.associations) {
    assert.ok(places[a.odonymId] && places[a.areaId]);
    assert.match(a.source.url, /^https:\/\//);
    assert.ok(streetAreaRelations(index, a.odonymId).includes(a));
    assert.ok(streetAreaRelations(index, a.areaId).includes(a));
  }
  assert.ok(index.unmatchedSourceLabels.some(a => a.reportedLabel === "Piazza Stocco" && a.candidateIds.length > 1));
  assert.ok(index.associations.some(a => a.scope === "service-context"));
  const multi = new Set(index.associations.filter(a => places[a.odonymId].label === "VIA TOSCANA").map(a => a.areaId));
  assert.ok(multi.size > 1);
  const base = buildCivicIndex([], "street-area-test");
  const graph = civicGraph({...base, places, streetAreas: index});
  assert.equal(graph["@graph"].filter(x => x["@type"] === "lt:StreetAreaAssociation").length, index.associations.length);
  assert.equal(base.records.length, 0);
  assert.equal(index.coverage.classified, 1320);
  assert.equal(Object.keys(index.resolution).length,1320);
});
