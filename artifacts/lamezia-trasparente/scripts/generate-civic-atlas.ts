import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import snapshot from "../../../data/public/canonical/civic-snapshot.json";
import { assertCivicPublicSnapshot } from "@workspace/publication-standardisation/canonical-public";
import { buildCivicIndex } from "../../../lib/civic-atlas/src/index";
import { civicGraph } from "../../../lib/civic-atlas/src/jsonld";
import { civicOtherActs } from "./civic-acts";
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
    row.placeIds.every((id) => index.places[id] && row.placeConfidence[id]),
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
emit("jsonld", civicGraph(index));
console.log("Atlante civico", {
  inputs: rows.length,
  references: index.records.length,
  georeferenced: index.records.filter((r) => r.placeIds.length).length,
  awaitingTheme: index.records.filter(
    (r) => r.themes[0].id === "non_classificato",
  ).length,
});
