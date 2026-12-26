import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  conceptGroups,
  modelProjections,
  validateSemanticModel,
} from "./generate-model.mjs";

const registry = JSON.parse(
  await readFile(
    new URL("../../architecture/data-domain-registry.v1.json", import.meta.url),
    "utf8",
  ),
);
const model = registry.conceptualCatalog;
test("semantic model refuses collapsed identity, unowned relations and civic/application conflation", () => {
  assert.deepEqual(validateSemanticModel(model), []);
  const changed = structuredClone(model);
  changed.concepts.find((c) => c.id === "document").rdfClass =
    "lt:PublicationEvent";
  changed.concepts.find((c) => c.id === "application").rdfClass =
    "lt:Application";
  changed.relationships[0].rdfProperty = changed.relationships[1].rdfProperty;
  changed.concepts.find((c) => c.id === "publication").rdfParents = [];
  assert.ok(
    validateSemanticModel(changed).some((e) =>
      e.startsWith("collapsed RDF identity"),
    ),
  );
  assert.ok(
    validateSemanticModel(changed).some((e) => e.startsWith("outside concept")),
  );
  assert.ok(
    validateSemanticModel(changed).some((e) =>
      e.startsWith("missing/duplicate RDF relation"),
    ),
  );
  assert.ok(
    validateSemanticModel(changed).some((e) =>
      e.startsWith("qualified subject lacks identity"),
    ),
  );
});
test("every runtime table is bound to an explicit concept without an invented RDF export", () => {
  const projections = modelProjections(model, "", "");
  const mapping = JSON.parse(
    projections.get(
      "artifacts/lamezia-trasparente/public/semantic/model-mapping.json",
    ),
  );
  assert.equal(
    Object.keys(mapping.tables).length,
    Object.keys(model.tables).length,
  );
  assert.equal(
    mapping.tables.document_publications.rdfClass,
    "lt:PublicationEvent",
  );
  assert.equal(
    mapping.tables.document_acts.rdfClass,
    "lt:AdministrativeDecision",
  );
  assert.equal(
    mapping.tables.document_documents.rdfClass,
    "lt:DocumentResource",
  );
  assert.equal(
    mapping.tables.procurement_mentions.rdfClass,
    "lt:ProcurementMention",
  );
  assert.equal(
    mapping.tables.procurement_contracts.rdfClass,
    "lt:ProcurementContract",
  );
  assert.equal(mapping.tables.conversations.rdfClass, null);
  assert.match(mapping.scope, /not record population/);
});
test("every civic concept belongs to one connected model", () => {
  assert.equal(conceptGroups(model).length, 1);
  const changed = structuredClone(model);
  changed.relationships = changed.relationships.filter(
    (r) => r.source !== "asset" && r.target !== "asset",
  );
  assert.deepEqual(validateSemanticModel(changed), [
    "disconnected concepts: asset",
  ]);
});
test("the public atlas export uses only declared lt terms", async () => {
  const read = (file) =>
    readFile(new URL(`../../${file}`, import.meta.url), "utf8");
  const assets = "artifacts/lamezia-trasparente/public/semantic";
  const declared = new Set(
    (
      (await read(`${assets}/ontology.ttl`)) +
      (await read(`${assets}/territory.ttl`)) +
      (await read(`${assets}/universal.ttl`))
    ).match(/^lt:\w+(?= a )/gm),
  );
  const source =
    (await read("lib/civic-atlas/src/jsonld.ts")) +
    (await read("lib/civic-atlas/src/connections.ts")) +
    (await read("lib/civic-atlas/src/universal.mjs"));
  const kinds = source.match(/const types[^{]*\{([^}]*)\}/)[1];
  const used = new Set([
    ...source.match(/(?<=")lt:[A-Za-z]\w*(?=")/g),
    ...[...kinds.matchAll(/: "(\w+)"/g)].map((m) => `lt:${m[1]}`),
  ]);
  assert.ok(used.has("lt:projectFunding") && used.has("lt:PlannedPublicWork"));
  assert.deepEqual(
    [...used].filter((term) => !declared.has(term)),
    [],
  );
});
