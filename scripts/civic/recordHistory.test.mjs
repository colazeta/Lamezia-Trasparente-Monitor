import test from "node:test";
import assert from "node:assert/strict";
import { appendEditions, checkHistory } from "./recordHistory.mjs";
import { cronologie } from "../../artifacts/lamezia-trasparente/src/pages/monitoraggio/cronologie.ts";

test("lo storico coincide con tutte le schede pubblicate", async () => {
  await checkHistory("9999-12-31");
});

test("avanzamenti e correzioni nello stesso giorno conservano fatti, esiti e fonti", () => {
  const cases = structuredClone(cronologie);
  const original = appendEditions({}, cases, "2026-12-26");
  assert.deepEqual(appendEditions(original, cases, "2026-12-27"), original);
  const { id, verifica } = cases[0];
  verifica.esito = "riscontrato";
  verifica.riferimenti[0].titolo += " · rettifica";
  const updated = appendEditions(original, cases, "2026-12-26");
  assert.equal(original[id].length, 1);
  assert.equal(updated[id].length, 2);
  assert.deepEqual(updated[id][0], original[id][0]);
  assert.equal(updated[id][1].scheda.esito, "riscontrato");
  verifica.riferimenti[0].url += "-2";
  assert.equal(appendEditions(updated, cases, "2026-12-26")[id].length, 3);
  assert.throws(() => appendEditions(updated, cases, "2026-12-25"), /retrodatata/);
  assert.throws(() => appendEditions(original, cases.slice(1), "2026-12-27"), /rimosso/);
  assert.throws(() => appendEditions(original, [...cases, cases[0]], "2026-12-27"), /duplicato/);
  assert.throws(() => appendEditions(original, cases, "2026-02-29"), /Data/);
});
