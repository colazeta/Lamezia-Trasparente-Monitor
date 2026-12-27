import test from "node:test";
import assert from "node:assert/strict";
import {
  collectDetails,
  planDetails,
  mergeDetails,
} from "./anacCigDetailsSync";
import {
  cigEndpoint,
  type CigDetail,
} from "../../artifacts/lamezia-trasparente/src/lib/anacCigDetails";

const at = "2026-12-11T00:00:00.000Z";
const row: CigDetail = {
  cig: "B123456789",
  acquiredAt: at,
  tenderId: "1234",
  tenderTotal: 700000,
  ordinaryProcurement: true,
  contractType: "Servizi",
  primary: { code: "85312110-3" },
};
const good = mergeDetails(undefined, [row]);
test("never replace a verified CIG with an older, truncated or unchanged response", () => {
  const acquiredAt = "2026-12-12T00:00:00.000Z";
  assert.deepEqual(
    mergeDetails(good, [
      { ...row, acquiredAt },
      { ...row, acquiredAt, tenderTotal: undefined },
      { ...row, acquiredAt, ordinaryProcurement: undefined },
      { ...row, acquiredAt, primary: undefined },
      { ...row, tenderId: "abc", acquiredAt: "2026-12-01T00:00:00.000Z" },
    ]),
    good,
  );
  const changed = mergeDetails(good, [
    { ...row, acquiredAt, invitation: "2026-03-04" },
  ]);
  assert.equal(changed.records[0].invitation, "2026-03-04");
  assert.deepEqual(mergeDetails(changed, []), changed);
});
test("retain verified lot count and lot amount on incomplete non-cancelled replies", () => {
  const prior = mergeDetails(undefined, [
    { ...row, tender: 120000, lotCount: 3 },
  ]);
  const acquiredAt = "2026-12-12T00:00:00.000Z";
  const old = prior.records[0];
  for (const omitted of [
    { ...old, acquiredAt, tender: undefined },
    { ...old, acquiredAt, lotCount: undefined },
  ]) {
    assert.deepEqual(mergeDetails(prior, [omitted]), prior);
  }
  const corrected = mergeDetails(prior, [
    { ...old, acquiredAt, tender: 125000, lotCount: 4 },
  ]);
  assert.equal(corrected.records[0].tender, 125000);
  assert.equal(corrected.records[0].lotCount, 4);
  const cancelled = mergeDetails(prior, [
    { cig: old.cig, acquiredAt, cancelled: true },
  ]);
  assert.equal(cancelled.records[0].cancelled, true);
});

test("rotate both queues even when codes remain unavailable", () => {
  const cigs = Array.from(
    { length: 400 },
    (_, i) => "B" + String(i).padStart(9, "0"),
  );
  const previous = mergeDetails(
    undefined,
    cigs.slice(0, 320).map((cig) => ({ ...row, cig })),
  );
  const seen = new Set<string>();
  for (let i = 0; i < 15; i++) {
    const plan = planDetails(
      [...cigs, cigs[1], "unknown"],
      previous,
      new Date(Date.parse(at) + i * 43200000).toISOString(),
    );
    assert.equal(plan.length, 48);
    assert.equal(new Set(plan).size, 48);
    assert.ok(plan.some((item) => cigs.indexOf(item) >= 320));
    assert.ok(plan.some((item) => cigs.indexOf(item) < 320));
    plan.forEach((item) => seen.add(item));
  }
  assert.deepEqual(seen, new Set(cigs));
});
test("no arbitrary URLs, redirects or repeated requests after a rate limit", async () => {
  let count = 0;
  const actual = await collectDetails(
    [row.cig, "BE3B37DA0F", "x/y"],
    good,
    at,
    async (url, init) => {
      assert.equal(url, cigEndpoint + "BE3B37DA0F");
      assert.equal(init?.redirect, "error");
      count++;
      return new Response("", { status: 429 });
    },
  );
  assert.equal(count, 1);
  assert.deepEqual(actual, good);
});
test("an empty or oversized response leaves the last good record untouched", async () => {
  for (const r of [
    Response.json({ codice_risposta: "NOKCN" }),
    new Response("a".repeat(1024 * 1024 + 1)),
  ])
    assert.deepEqual(
      await collectDetails([row.cig], good, at, async () => r),
      good,
    );
});
test("the log states why a cycle stopped early, without response content", async (t) => {
  const cigs = Array.from({ length: 8 }, (_, i) => "C" + String(i).padStart(9, "0"));
  const lines: string[] = [];
  t.mock.method(console, "log", (line: string) => lines.push(line));
  await collectDetails(cigs, undefined, at, async () => new Response("segreto", { status: 403 }));
  assert.match(lines[0], /verificate in questo ciclo 0 su 8/);
  assert.match(lines[1], /^::warning::.*accesso rifiutato dalla fonte \(HTTP 403\)/);
  lines.length = 0;
  let count = 0;
  await collectDetails(cigs, undefined, at, async () => {
    count++;
    throw new TypeError("segreto", { cause: { code: "ECONNRESET" } });
  });
  assert.equal(count, 5);
  assert.match(lines[1], /cinque errori di fila, ultimo TypeError ECONNRESET/);
  assert.doesNotMatch(lines.join(), /segreto/);
});

test("a persistent upstream outage costs at most one extra GET per batch", async () => {
  let calls = 0;
  const ids = Array.from({length: 9}, (_, i) => "C" + String(i).padStart(9, "0"));
  const actual = await collectDetails(ids, good, at, async () => {
    calls++;
    return new Response(null, {status: 500});
  });
  assert.equal(calls, 6);
  assert.deepEqual(actual, good);
});
