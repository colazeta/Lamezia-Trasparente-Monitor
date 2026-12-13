import assert from "node:assert/strict";
import test from "node:test";
import { assertCivicPublicSnapshot } from "@workspace/publication-standardisation/canonical-public";
import snapshot from "../../../data/public/canonical/civic-snapshot.json";
import { buildCivicIndex } from "../../../lib/civic-atlas/src/index";
import { identity, linkedRecords } from "../../../lib/civic-atlas/src/query";
import { civicPublications } from "./civic-publications";
import { civicOtherActs, sectionOfPoint } from "./civic-acts";
import { proposteMandato } from "../src/data/programmaMandato";
import roads from "../src/components/notte/tratti.json";

const edition: unknown = snapshot;
assertCivicPublicSnapshot(edition);
const inputs = [...civicPublications(edition), ...civicOtherActs()];
const { records } = buildCivicIndex(inputs, snapshot.body_hash);
const byKey = new Map(
  records.flatMap((row) => identity(row).map((key) => [key, row] as const)),
);

test("the archive, current Albo and PNRR evidence resolve to one reference per act", () => {
  for (const row of [...snapshot.albo.items, ...snapshot.alboArchive.items]) {
    const record = byKey.get("albo:" + row.id);
    assert.ok(record, row.id);
    if (row.public_visibility === "metadata_only") {
      assert.equal(record.placeIds.length, 0);
      assert.match(record.title, /Oggetto non riprodotto/);
      assert.equal(record.relations?.length, 0);
    }
  }
  assert.equal(
    byKey.get("delibera:albo-2026-2830"),
    byKey.get("albo:albo-2026-2830"),
  );
  for (const row of records)
    for (const source of row.sources)
      assert.doesNotMatch(
        source.url,
        /\/papca\/display\/|\/data\/public\/albo\/documents\/|tinnvision\.cloud\/allegati\//,
      );
  for (const project of snapshot.pnrr.projects) {
    const row = byKey.get("progetto:pnrr:" + project.source_id);
    assert.ok(row);
    for (const id of project.albo_evidence_ids) {
      assert.ok(byKey.has("albo:" + id));
      assert.ok(row.relations?.includes("albo:" + id));
    }
  }
});

test("a completed lot, an exterior project and a liquidation do not complete the entire nursery", () => {
  const project = "progetto:C86F24000150006";
  const works = byKey.get("contratto:B63A87D3EA");
  assert.equal(works?.phase, "realizzato");
  assert.match(works!.phaseEvidence, /Solo per il contratto B63A87D3EA/);
  assert.ok(linkedRecords(records, project).includes(works!));
  assert.notEqual(byKey.get(project)?.phase, "realizzato");
  const exterior = byKey.get("progetto:C85E26000580004");
  assert.equal(exterior?.phase, "deliberato");
  assert.ok(exterior?.relations?.includes(project));
  const liquidation = records.filter((r) => r.id === "albo:albo-2026-4080");
  assert.equal(liquidation.length, 1);
  assert.ok(liquidation[0].relations?.includes(project));
  assert.ok(liquidation[0].relations?.includes("contratto:B4A8CE6CE1"));
  assert.equal(liquidation[0].phase, "menzione");
  assert.notEqual(byKey.get("contratto:A01D5289C5")?.phase, "realizzato");
});

test("the programme and night dossiers preserve their documentary scope", () => {
  for (const p of proposteMandato) {
    const promise = byKey.get("programma:" + p.id);
    assert.equal(promise?.phase, "proposto");
    for (const link of promise?.relations ?? [])
      if (link.startsWith("albo:") || link.startsWith("delibera:"))
        assert.ok(byKey.has(link), link);
  }
  for (const road of roads) {
    const dossier = byKey.get("segnalazione:notte:" + road.posizione);
    assert.equal(dossier?.phase, "menzione");
    assert.ok(dossier?.placeIds.some((id) => id.startsWith("sez:")));
    assert.ok(!dossier.date);
  }
});

test("section containment rejects boundaries, holes and overlapping features", () => {
  const section: Parameters<typeof sectionOfPoint>[1][number] = {
    properties: { sezione_censimento_id: "0791600000001" },
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [0, 0],
          [5, 0],
          [5, 5],
          [0, 5],
          [0, 0],
        ],
        [
          [2, 2],
          [4, 2],
          [4, 4],
          [2, 4],
          [2, 2],
        ],
      ],
    },
  };
  assert.deepEqual(sectionOfPoint([1, 1], [section]), ["sez:0791600000001"]);
  assert.deepEqual(sectionOfPoint([1, 1], [section, section]), []);
  assert.deepEqual(sectionOfPoint([3, 3], [section]), []);
  assert.deepEqual(sectionOfPoint([5, 2], [section]), []);
  assert.deepEqual(sectionOfPoint([6, 3], [section]), []);
});
