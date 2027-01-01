import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildSnapshot, materialiseD7b } from "./build-lamezia-d7b-snapshot.mjs";

const root = new URL("../", import.meta.url);
const read = p => readFileSync(new URL(p, root));
const m = JSON.parse(read("data/curated/demografia/d7b/releases.json"));
const raw = read(m.current.rawPath);
const prior = JSON.parse(read(m.previous[0].projectionPath));
const live = JSON.parse(raw);
const checked = JSON.parse(read("artifacts/lamezia-trasparente/src/data/generated/lameziaD7bSnapshot.json"));
function changed(edit, descriptor = {}) {
  const copy = structuredClone(live); edit(copy);
  const bytes = Buffer.from(JSON.stringify(copy));
  return materialiseD7b(bytes, { ...m.current, rawSha256: createHash("sha256").update(bytes).digest("hex"), ...descriptor }, [prior]);
}

test("reproduces the September edition exactly from all 27 official rows", () => {
  assert.deepEqual(buildSnapshot(), checked);
  assert.equal(checked.sourceSha256, m.current.rawSha256);
  assert.equal(checked.startOfJanuaryIsFinal, true);
  assert.equal(checked.response.current.length, 9);
  assert.equal(checked.response.current[0].populationStart, 67020);
  assert.equal(checked.response.current.at(-1).period, "2026-09");
  assert.equal(checked.response.current.at(-1).populationEnd, 67085);
  assert.equal(checked.response.current.at(-1).observedChange, 37);
  assert.ok(checked.response.current.every(p => p.sourceStatus === "provisional" && p.reconciliation === "exact" && p.residual === 0));
  assert.deepEqual(checked.response.summaries.full, {from:"2026-01",to:"2026-09",periods:9,observedChange:65,naturalBalance:-157,internalBalance:-144,foreignBalance:366,adjustment:null,dominantComponent:"foreign",exactPeriods:9,narrative:null});
  assert.deepEqual(prior.response.current.map(p => p.period), checked.response.current.slice(0,8).map(p => p.period));
  assert.equal(prior.response.current[0].populationStart, 67005);
  assert.equal(prior.response.current.at(-1).populationEnd, 67037);
  assert.equal(checked.response.current[7].populationEnd, 67048);
});
test("rejects tampered bytes, geography, duplicate sex and a partial month", () => {
  assert.throws(() => materialiseD7b(raw, {...m.current,rawSha256:"0".repeat(64)}, [prior]), /source receipt/);
  assert.throws(() => changed(d => d.datatable.data[0].codistat = "079023"), /Invalid D7B row/);
  assert.throws(() => changed(d => d.datatable.data[1] = structuredClone(d.datatable.data[0])), /Duplicate/);
  assert.throws(() => changed(d => d.datatable.data.pop()), /identity or coverage/);
});
test("rejects a wrong status, missing census note, wrong publication month or January stock", () => {
  assert.throws(() => changed(d => d.datatable.data[0].flag = "v"), /Invalid D7B row/);
  assert.throws(() => changed(d => d.nota = "provvisorio"), /identity or coverage/);
  assert.throws(() => changed(() => {}, { referenceThrough: "2026-10" }), /identity or coverage/);
  assert.throws(() => changed(() => {}, { expectedJanuaryStock: 67005 }), /January stock/);
});
test("rejects invalid stock-flows, sex totals, internal month chain and lost coverage", () => {
  assert.throws(() => changed(d => d.datatable.data[0].pop_finale++), /stock-flow/);
  assert.throws(() => changed(d => { const r=d.datatable.data[0]; r.iscr_altrimotivi++;r.saldo_altrimotivi++; }), /sex totals/);
  assert.throws(() => changed(d => { for(const r of d.datatable.data.filter(x=>x.mese===2)){ const n=r.sesso===9?2:1;r.pop_iniziale+=n;r.pop_finale+=n; } }), /month stocks/);
  assert.throws(() => materialiseD7b(raw, m.current, [{...prior,referenceThrough:"2026-10"}]), /incomplete coverage/);
});
