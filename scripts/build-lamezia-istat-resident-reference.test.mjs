import test from "node:test";
import assert from "node:assert/strict";
import { materialiseIstatReference } from "./build-lamezia-istat-resident-reference.mjs";

const retrieval = "2026-12-04T02:05:00Z";
const heading = "DATAFLOW,FREQ,REF_AREA,DATA_TYPE,SEX,AGE,MARITAL_STATUS,TIME_PERIOD,OBS_VALUE,OBS_STATUS";
const row = (year, population, status = "") => `IT1:22_289(1.0),A,079160,JAN,9,TOTAL,99,${year},${population},${status}`;
const csv = (...rows) => [heading, ...rows, ""].join("\n");
const officialShape = csv(row(2026, 12, "e"), row(2025, 14));

test("extracts chronological annual values and preserves estimate and unspecified status without invented release history", () => {
  const snapshot = materialiseIstatReference(officialShape, retrieval);
  assert.deepEqual(snapshot.observations, [
    { year: 2025, residents: 14, observationStatus: null },
    { year: 2026, residents: 12, observationStatus: "e" },
  ]);
  assert.equal(snapshot.geography.code, "079160");
  assert.equal(snapshot.licence, "CC BY 4.0");
  assert.match(snapshot.sourceSha256, /^[a-f0-9]{64}$/);
  assert.equal(Object.hasOwn(snapshot, "releases"), false);
  assert.equal(materialiseIstatReference(officialShape, "2026-12-05", snapshot), snapshot);
});

test("rejects foreign municipality, unknown status, invalid counts, future dates, duplicates, gaps and regressions", () => {
  for (const bad of [
    row(2026, 12).replace("079160", "079161"),
    row(2026, 12, "u"), row(2026, "12x"), row(2026, "0"), row(2027, 12),
    row(2025, 12), row(2023, 12),
  ]) {
    assert.throws(() => materialiseIstatReference(csv(row(2025, 14), bad), retrieval));
  }
  const old = materialiseIstatReference(officialShape, retrieval);
  assert.throws(() => materialiseIstatReference(csv(row(2024, 15), row(2025, 14)), retrieval, old),
    /lost previously verified coverage/);
});
