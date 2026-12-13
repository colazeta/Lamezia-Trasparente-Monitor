import test from "node:test";
import assert from "node:assert/strict";
import { buildCivicIndex, publicLink } from "./index";
import { civicGraph } from "./jsonld";
import {
  distribution,
  filterAtlas,
  linkedRecords,
  placeIdsForRecord,
  recordsForPlace,
} from "./query";
import type { CivicInput } from "./types";

function act(id: string, patch: Partial<CivicInput> = {}): CivicInput {
  return {
    id,
    title: "Scuole di Nicastro e Sambiase",
    kind: "delibera",
    date: "2026-03-16",
    href: "/delibere",
    sources: [{ label: "Albo pretorio", url: "/fonte/" + id }],
    ...patch,
  };
}

test("unifies identities across editions, without conflating the project and its acts", () => {
  const rows = [
    act("albo:A", { aliases: ["albo:old"], text: "CUP C12D12345678901" }),
    act("delibera:B", { aliases: ["delibera:2026:21"] }),
    act("albo:C", { aliases: ["albo:old", "delibera:2026:21"] }),
    act("progetto:C12D12345678901", {
      kind: "progetto",
      phase: "finanziato",
      title: "Un progetto PNRR",
    }),
  ];
  const index = buildCivicIndex(rows, "test");
  assert.equal(index.records.length, 2);
  const related = linkedRecords(index.records, "delibera:2026:21");
  assert.equal(related.length, 2);
  const decision = related.find((r) => r.kind === "delibera")!;
  assert.equal(decision.phase, "menzione");
  assert.equal(decision.sources.length, 3);
  assert.deepEqual(decision.relations, ["progetto:C12D12345678901"]);
  assert.equal(
    linkedRecords(index.records, "progetto:C12D12345678901").length,
    2,
  );
  assert.ok(!("text" in decision));
  assert.equal(
    JSON.stringify(buildCivicIndex(rows, "test")),
    JSON.stringify(index),
  );
  assert.deepEqual(
    buildCivicIndex(rows.slice(3), "test").records.map((r) => r.id),
    ["progetto:C12D12345678901"],
  );
});

test("rolls up two neighbourhoods once, never pushes a locality down into a section", () => {
  const index = buildCivicIndex(
    [act("a"), act("b", { date: null }), act("c", { noGeo: true })],
    "test",
  );
  const parent = "loc:07916010008";
  assert.equal(recordsForPlace(index, parent).length, 2);
  assert.equal(
    distribution(index.records, (r) => placeIdsForRecord(index, r)).find(
      ([id]) => id === parent,
    )?.[1],
    2,
  );
  assert.equal(recordsForPlace(index, "sez:0791600000001").length, 0);
  assert.equal(
    filterAtlas(
      index,
      new URLSearchParams(
        "luogo=" +
          parent +
          "&anno=2026&mese=2026-03&fase=menzione&tipo=delibera&q=nicastro",
      ),
    ).length,
    1,
  );
  assert.equal(filterAtlas(index, new URLSearchParams("anno=nd"))[0].id, "b");
  assert.equal(filterAtlas(index, new URLSearchParams("luogo=nd"))[0].id, "c");
  assert.equal(
    filterAtlas(index, new URLSearchParams("argomento=inesistente")).length,
    0,
  );
});

test("keeps qualified associations and provenance in the federated public graph", () => {
  const input = act("albo:1", {
    text: "testo ausiliario non riprodotto",
    relations: ["seduta:dossier"],
  });
  const index = buildCivicIndex([input], "test");
  const graph = civicGraph(index);
  const json = JSON.stringify(graph);
  assert.ok(!json.includes(input.text!));
  assert.match(json, /lt:LocationEvidence/);
  assert.match(json, /lt:ClassificationAssignment/);
  assert.match(json, /prov:wasDerivedFrom/);
  assert.match(json, /seduta%3Adossier/);
  assert.equal(
    new Set(graph["@graph"].map((x) => x["@id"])).size,
    graph["@graph"].length,
  );
});

test("rejects links that cannot be published, including empty evidence", () => {
  for (const url of [
    "javascript:alert(1)",
    "//example.org",
    "https://example.org/papca/display/123",
    "/data/public/albo/documents/test.pdf",
    "https://user:pass@example.org",
    "/\\example.org",
    "",
  ])
    assert.equal(publicLink(url), false);
  assert.throws(
    () => buildCivicIndex([act("missing", { sources: [] })], "test"),
    /Missing public evidence/,
  );
});
