import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerGraph } from "../albo-registro-grafo.mjs";
import { readArchiveLinks } from "./archiveLinks.mjs";
import { atlasAwardNodes, buildEntities, entityNodes, readEntities } from "./entities.mjs";

const cig = "BE307C22A7",
  cup = "C85H22003140002";
const date = "2026-03-16",
  outcome = "AGGIUDICATA";
const key = "a".repeat(32);
const placeId = "quartiere:bella";
const projectId = "progetto:" + cup;
const planId = "intervento:piano:" + cup;
const source = { url: "https://example.org/avviso.pdf#page=5" };
const links = {
  rows: [
    { cig, status: "linked" },
    { cig, status: "linked" },
  ],
  byCig: { [cig]: ["2026/1", "2026/2"] },
  byCup: { [cup]: [cig] },
};
function inputs() {
  const mention = {
    placeIds: [placeId],
    geoScope: "locale",
    placeConfidence: { [placeId]: "alta" },
    placeEvidence: { [placeId]: { method: "testo", source } },
  };
  return {
    suppliers: {
      checkedAt: date,
      licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      records: [
        {
          cig,
          operatorKey: key,
          name: "riservato",
          role: "MANDANTE",
          date,
          solo: false,
          tenderId: 7,
          amount: 731.2,
        },
      ],
    },
    awards: { schemaVersion: "anac-awards.v1", records: [{ cig, awardDate: date, outcome }] },
    authority: {
      schemaVersion: "anac-authority-discovery.v1",
      records: [{ cig, outcome, contractingAuthorityTaxId: "00301390795", recordId: 7 }],
    },
    execution: { schemaVersion: "anac-execution.v1", records: [], withheldCigs: [] },
    anac: {
      schemaVersion: "anac-bdncp-sync.v1",
      records: [],
      cigDetails: { records: [{ cig, outcome }] },
    },
    snapshotHash: "edizione",
    atlas: {
      sourceHash: "edizione",
      places: { [placeId]: { id: placeId, label: "Bella", lat: 38.99, sourceUrl: "riservato" } },
      records: [
        { ...mention, kind: "contratto", id: "contratto:" + cig },
        { ...structuredClone(mention), kind: "progetto", id: projectId },
        {
          kind: "intervento",
          id: planId,
          phase: "proposto",
          sources: [source],
          title: "Lavori pubblici",
          relations: [projectId],
        },
      ],
    },
  };
}

test("ruolo ANAC, riferimenti territoriali e intervento proposto con URI canoniche", () => {
  const data = inputs();
  const original = structuredClone(data);
  const index = buildEntities(links, data);
  assert.deepEqual(data, original);
  assert.deepEqual(index.coverage, { operators: 1, cigsWithOperator: 1, places: 1, works: 1 });
  assert.deepEqual(index.operatorsByCig[cig], [{ key, role: "MANDANTE", date, solo: false }]);
  assert.deepEqual(index.worksByCup[cup], { id: planId, title: "Lavori pubblici" });
  const nodes = entityNodes(index);
  const ids = new Set(nodes.map((n) => n["@id"]));
  assert.equal(ids.size, nodes.length);
  assert.ok(ids.has("/incarichimetro?fornitore=" + key));
  assert.ok(ids.has("/temi?luogo=quartiere%3Abella"));
  assert.ok(ids.has("/temi?rif=" + encodeURIComponent(planId)));
  assert.equal(nodes.filter((n) => n["@type"] === "lt:LocationEvidence").length, 2);
  assert.ok(nodes.every((n) => n["dct:identifier"] && n["prov:wasDerivedFrom"]["@id"]));
  assert.equal(
    nodes.find((n) => n["@type"] === "schema:Role")["dct:relation"]["@id"],
    "/temi?rif=contratto%3A" + cig,
  );
  assert.doesNotMatch(
    JSON.stringify([nodes, index]),
    /riservato|731\.2|00301390795|schema:location|38\.99/,
  );
});

test("incongruenze, revoche e riferimenti ambigui sospendono il collegamento dell'intero gruppo", () => {
  for (const change of [
    (d) => d.awards.records.push(d.awards.records[0]),
    (d) => d.suppliers.records.push(d.suppliers.records[0]),
    (d) => (d.suppliers.records[0].operatorKey = "00301390795"),
    (d) => (d.suppliers.records[0].tenderId = 9),
    (d) => (d.suppliers.records[0].role = "riservato"),
    (d) => (d.suppliers.records[0].solo = true),
    (d) => (d.awards.records[0].awardDate = "2026-03-15"),
    (d) => (d.authority.records[0].outcome = "DESERTA"),
    (d) => (d.anac.cigDetails.records[0].cancelled = true),
    (d) => d.execution.withheldCigs.push(cig),
    (d) => d.execution.records.push({ cig, date: "2026-03-15", kind: "start" }),
  ]) {
    const data = inputs();
    change(data);
    assert.deepEqual(buildEntities(links, data).operatorsByCig, {});
  }
  const disputed = { ...links, rows: [...links.rows, { cig, status: "conflict" }] };
  assert.deepEqual(entityNodes(buildEntities(disputed, inputs())), []);
});

test("Atlante assente o disallineato e associazioni indirette non producono nuove identità", () => {
  for (const atlas of [undefined, { ...inputs().atlas, sourceHash: "altra" }]) {
    const index = buildEntities(links, { ...inputs(), atlas });
    assert.equal(index.atlas, false);
    assert.equal(index.coverage.operators, 1);
    assert.equal(index.coverage.places + index.coverage.works, 0);
  }
  const data = inputs();
  const [contract, project, plan] = data.atlas.records;
  contract.placeEvidence[placeId].method = "CUP";
  project.placeConfidence[placeId] = "media";
  plan.relations = [];
  assert.deepEqual(buildEntities(links, data).coverage, {
    operators: 1,
    cigsWithOperator: 1,
    places: 0,
    works: 0,
  });
  contract.placeEvidence[placeId].method = "documento";
  const updated = buildEntities(links, data);
  assert.equal(updated.placesByCig[cig][0].method, "documento");
  assert.deepEqual(updated.placesByCup, {});
});

test("l'indice effettivo non crea contratti o progetti fuori dal perimetro del registro", () => {
  const links = readArchiveLinks();
  const index = readEntities(links);
  const nodes = entityNodes(index);
  const register = JSON.parse(
    readFileSync(new URL("../../data/public/albo/registro.json", import.meta.url), "utf8"),
  );
  const graph = registerGraph(register, { ...links, entities: index })["@graph"];
  const ids = new Set(graph.map((n) => n["@id"]));
  assert.equal(ids.size, graph.length);
  for (const n of nodes) {
    assert.ok(ids.has(n["@id"]));
    for (const field of ["dct:relation", "schema:about"])
      if (n[field]) assert.ok(ids.has(n[field]["@id"]));
  }
  for (const id of Object.keys(index.operatorsByCig)) assert.ok(links.byCig[id]);
  for (const id of Object.keys(index.worksByCup)) assert.ok(links.byCup[id]);
  for (const row of links.rows) {
    if (row.status === "conflict" || row.status === "missing")
      assert.equal(index.operatorsByCig[row.cig], undefined);
  }
});

test("estende le aggiudicazioni solo fuori dal registro e nei limiti della stessa edizione", () => {
  const sources = inputs();
  const outside = { byCig: {} };
  const nodes = atlasAwardNodes(outside, sources);
  assert.equal(nodes.filter(n => n["@type"] === "schema:Role").length, 1);
  assert.doesNotMatch(JSON.stringify(nodes), /riservato|731\.2/);
  assert.deepEqual(atlasAwardNodes(links, sources), []);
  for (const change of [
    s => { s.snapshotHash = "altra"; },
    s => { s.atlas.records[0].geoScope = "limitato"; },
    s => { s.atlas.records.push(s.atlas.records[0]); },
    s => { s.execution.withheldCigs.push(cig); },
    s => { s.anac.cigDetails.records[0].cancelled = true; },
  ]) {
    const changed = inputs();
    change(changed);
    assert.deepEqual(atlasAwardNodes(outside, changed), []);
  }
});
