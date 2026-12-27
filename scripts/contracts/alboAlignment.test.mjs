import { test } from "node:test";
import assert from "node:assert/strict";
import { facts, reconcile } from "./alboAlignment.mjs";

const cig = "B123456780",
  cup = "C86F24000150006";
const row = {
  publicationNumber: "2026/4000",
  cig,
  cup,
  cardCups: [cup],
  pnrr: true,
  contractId: 1,
  cardAt: "2026-12-10",
};
const act = "albo:albo-2026-4000",
  lot = "contratto:" + cig,
  project = "progetto:" + cup;
const place = {
  placeIds: ["street"],
  placeConfidence: { street: "media" },
  placeEvidence: {
    street: { method: "CUP", via: project, source: { url: "/source" } },
  },
};
function sample() {
  return {
    places: { street: { kind: "strada" } },
    archiveIndex: { references: [{ archive: "gare", id: cig }] },
    records: [
      {
        id: act,
        kind: "determina",
        aliases: ["other"],
        relations: [lot],
        placeIds: [],
      },
      {
        id: lot,
        kind: "contratto",
        relations: [act, project],
        href: "/contratti/1",
        ...place,
      },
      { id: project, kind: "progetto" },
      {
        id: "programma:1",
        kind: "programma",
        relations: ["other"],
        placeIds: [],
      },
      {
        id: "proposta:2",
        kind: "proposta",
        relations: [project],
        placeIds: [],
      },
      { id: "proposta:3", kind: "proposta", relations: ["seduta:1"], ...place },
      { id: "consiglio:4", kind: "consiglio", relations: [lot] },
      { id: "contratto:B123456781", kind: "contratto", relations: [project] },
    ],
  };
}
test("every registered act reaches the same dossier as in the portal", () => {
  const rows = facts();
  assert(rows.length);
  assert.equal(new Set(rows.map((r) => r.publicationNumber)).size, rows.length);
});
test("separate exact references, same street, and additional archives", () => {
  const [v] = reconcile(sample(), [row]);
  assert.deepEqual(
    v.references.map((r) => r.via),
    [["other"], [project], [lot]],
  );
  assert.deepEqual(
    v.candidates.map((r) => r.id),
    ["proposta:3"],
  );
  assert.deepEqual(v.codedArchives, ["gare:" + cig]);
  assert.equal(v.contractPlaces[0].via, project);
  assert.deepEqual(v.actPlaces, []);
});
test("no territorial suggestion based on a district or low confidence", () => {
  const a = sample();
  a.places.street.kind = "quartiere";
  assert.equal(reconcile(a, [row])[0].candidates.length, 0);
  a.places.street.kind = "strada";
  a.records[5].placeConfidence = { street: "bassa" };
  assert.equal(reconcile(a, [row])[0].candidates.length, 0);
});
test("different determinations retain their own edges, conflicting CUP suspends both", () => {
  const a = sample(),
    another = "albo:albo-2026-4001";
  a.records.push({
    id: another,
    kind: "determina",
    relations: [lot],
    placeIds: [],
  });
  a.records[1].relations.push(another);
  const rows = [row, { ...row, publicationNumber: "2026/4001" }];
  assert(!reconcile(a, rows)[1].references.some((r) => r.kind === "programma"));
  for (const v of reconcile(a, rows, [
    { publicationNumber: "2026/4001", cig, cup: "C81B21003570001" },
  ])) {
    assert(v.blocked);
    assert(!v.pnrr);
    assert.deepEqual(v.contractPlaces, []);
    assert.deepEqual(v.references, []);
    assert.deepEqual(v.candidates, []);
  }
});
test("withdrawn, conflicting or restricted cases do not propagate", () => {
  for (const patch of [
    { cancelled: true },
    { withheld: true },
    { discrepancies: 1 },
    { cardCups: [cup, "C81B21003570001"] },
  ])
    assert(reconcile(sample(), [{ ...row, ...patch }])[0].blocked);
  assert(reconcile(sample(), [row], [], [cig])[0].blocked);
});
test("reject missing edges or place evidence", () => {
  const a = sample();
  a.records[0].relations = [];
  assert.throws(() => reconcile(a, [row]));
  const b = sample();
  b.records[1].placeEvidence = {};
  assert.throws(() => reconcile(b, [row]));
});
