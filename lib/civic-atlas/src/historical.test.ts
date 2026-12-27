import test from "node:test";
import assert from "node:assert/strict";
import { projectHistory } from "./historical";

const sources = [
  {
    url: "https://example.org/study",
    label: "Studio · scheda 38",
    locator: "scheda-38",
  },
];
const site = {
  id: "hamlet",
  name: "Casale",
  kind: "casale",
  dating: "XII secolo",
  confidence: "sede incerta",
  settlement: true,
};
const places = {
  direct: { name: "Castello", atlas: "edificio:castello" },
  nearby: { name: "Collina", within: "edificio:castello" },
};
const atlasId = "/temi?luogo=edificio%3Acastello";
const period = {
  id: "medioevo",
  name: "Medioevo",
  years: "V–XV secolo",
  sights: [
    { id: "a", title: "Prima", place: "direct", sources, site },
    { id: "b", title: "Seconda", place: "direct", sources },
    { id: "c", title: "Terza", place: "nearby", sources },
    { id: "d", title: "Quarta", sources, site },
    { id: "e", title: "Quinta", sources },
  ],
  names: { items: [{ name: "Toponimo", place: "direct" }], source: sources[0] },
  words: [{ voce: "lemma", lemma: "Lemma", italian: "Esempio" }],
};
function edition() {
  const nodes: Parameters<typeof projectHistory>[0]["@graph"] = [
    { "@id": atlasId, "@type": ["lt:PlaceIdentity"] },
  ];
  return { "@graph": nodes };
}

test("historical projection separates direct, contextual and unlocated evidence", () => {
  const graph = edition();
  const result = projectHistory(graph, [period], places);
  assert.deepEqual(result, {
    historical_period: 1,
    historical_trace: 6,
    lexical_entry: 1,
    local_site: 2,
    unlocated: 2,
  });
  const nodes = graph["@graph"];
  const get = (key: string) => nodes.find((n) => n["dct:identifier"] === key)!;
  const phase = { "@id": "/tracce/#medioevo" };
  assert.deepEqual(nodes[0]["lt:hasHistoricalTrace"], [phase]);
  assert.deepEqual(get("a")["dct:spatial"], { "@id": atlasId });
  assert.equal(get("a")["schema:temporalCoverage"], site.dating);
  assert.equal(get("a")["dct:date"], undefined);
  assert.deepEqual(get("a")["dct:bibliographicCitation"], [
    "Studio · scheda 38 · https://example.org/study",
  ]);
  assert.deepEqual(get("nearby")["dct:relation"], { "@id": atlasId });
  assert.deepEqual(get("c")["dct:spatial"], { "@id": get("nearby")["@id"] });
  assert.deepEqual(get("d")["dct:spatial"], { "@id": get(site.id)["@id"] });
  assert.equal(get(site.id)["@type"], "schema:Place");
  assert.equal(get(site.id)["lt:hasHistoricalTrace"], undefined);
  assert.equal(get("e")["dct:spatial"], undefined);
  assert.deepEqual(get("e")["prov:wasDerivedFrom"], [
    { "@id": sources[0].url },
  ]);
  assert.deepEqual(get("lemma")["lt:entryRecallsPeriod"], [phase]);
  assert.ok(!nodes.some((n) => n["@type"] === "lt:CivicMemory"));
});

test("refuse duplicate anchors, missing sources and stale atlas identities", () => {
  assert.throws(
    () => projectHistory(edition(), [period, period], places),
    /Duplicate/,
  );
  const sight = { ...period.sights[0], sources: [] };
  assert.throws(
    () => projectHistory(edition(), [{ ...period, sights: [sight] }], places),
    /Incomplete/,
  );
  assert.throws(() => projectHistory(edition(), [period], {}), /Unknown/);
  assert.throws(
    () => projectHistory({ "@graph": [] }, [period], places),
    /Missing/,
  );
  const invalid = { ...sight, sources: [{ url: "file:///tmp/x" }] };
  assert.throws(
    () => projectHistory(edition(), [{ ...period, sights: [invalid] }], places),
    /Invalid/,
  );
});
