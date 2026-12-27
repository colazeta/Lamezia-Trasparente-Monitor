import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { detailsOnly } from "./anacDetailsOnly";
import { planDetails } from "./anacCigDetailsSync";
import { validateAnacBdncpSyncSnapshot } from "../../artifacts/lamezia-trasparente/src/lib/anacBdncpSync";
import { validateAnacAuthorityDiscoverySnapshot } from "../../artifacts/lamezia-trasparente/src/lib/anacAuthorityDiscovery";

function fixture() {
  const load = (dataset: string) =>
    JSON.parse(
      readFileSync(
        new URL(
          "../../data/public/contracts/" + dataset + "/latest.json",
          import.meta.url,
        ),
        "utf8",
      ),
    );
  const base = validateAnacBdncpSyncSnapshot(load("anac-bdncp"));
  const known = validateAnacAuthorityDiscoverySnapshot(load("anac-authority"));
  const now =
    Math.max(Date.parse(base.generatedAt), Date.parse(known.generatedAt)) +
    86400000;
  const start = new Date(now - 300000).toISOString();
  const end = new Date(now).toISOString();
  const scan = {
    ...known,
    status: "stale",
    failureCategory: "source-unavailable",
    generatedAt: end,
    lastAttemptAt: end,
  };
  const next = {
    ...structuredClone(base),
    generatedAt: start,
    lastAttemptAt: start,
  };
  const planned = planDetails(
    [...base.trackedCigs, ...known.records.map((r) => r.cig)],
    base.cigDetails,
    start,
  );
  const row = next.cigDetails!.records.find((r) => planned.includes(r.cig))!;
  row.acquiredAt = new Date(now - 30000).toISOString();
  row.lotCount = (row.lotCount ?? 0) + 1;
  return { base, next, known, scan, now, row };
}
test("a point API correction leaves every archive field untouched", () => {
  const { base, next, known, scan, now } = fixture();
  const result = detailsOnly(base, next, known, scan, now);
  assert.deepEqual(result, { ...base, cigDetails: next.cigDetails });
  next.cigDetails = base.cigDetails;
  assert.equal(detailsOnly(base, next, known, scan, now), null);
});
test("reject invalid scope, stale details, removals and injected fields", () => {
  const { base, next, known, scan, now, row } = fixture();
  const deliver = () => detailsOnly(base, next, known, scan, now);
  assert.throws(() =>
    detailsOnly(base, next, known, { ...scan, records: [] }, now),
  );
  assert.throws(() =>
    detailsOnly(
      base,
      next,
      known,
      { ...scan, failureCategory: "unexpected-format" },
      now,
    ),
  );
  assert.throws(() => detailsOnly(base, next, known, scan, now + 3600001));
  const acquiredAt = row.acquiredAt;
  row.acquiredAt = base.generatedAt;
  assert.throws(deliver);
  row.acquiredAt = acquiredAt;
  Object.assign(row, { extra: "not allowed" });
  assert.throws(deliver);
  next.cigDetails!.records = next.cigDetails!.records.filter(
    (r) => r.cig !== row.cig,
  );
  assert.throws(deliver);
});
