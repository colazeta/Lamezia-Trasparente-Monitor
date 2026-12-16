import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { appendObserved, requireSafeIndex } from "./delibere-jcitygov.mjs";

const index = JSON.parse(
  await readFile(
    new URL("../data/public/albo/delibere-jcitygov.json", import.meta.url),
    "utf8",
  ),
);
const first = index.records.find((r) => r.registration === "2026/4059");
const prior = { ...index, records: [first] };

test("the public index contains only validated administrative metadata", () => {
  requireSafeIndex(index);
  assert.equal(first.number, "306");
  assert.equal(first.actDate, "2026-12-10");
  assert.equal(
    index.records.filter(
      (r) =>
        r.organ === "giunta" &&
        r.actDate.startsWith("2026") &&
        Number(r.number) >= 279 &&
        Number(r.number) <= 306,
    ).length,
    28,
  );
  assert.throws(() => requireSafeIndex({ ...prior, sourceText: "raw" }));
  for (const invalid of [
    { subject: "raw" },
    { url: "https://example.com" },
    { number: 42 },
    { number: "1.2" },
    { start: "2026-12-01" },
    { actDate: "2026-11-31" },
    { observedOn: "2026-12-27" },
    { registration: "2026/010" },
    { organ: "other" },
    { actDate: ["2026-12-10"] },
  ])
    assert.throws(() => appendObserved(prior, [{ ...first, ...invalid }]));
});

test("expiry and repeated reads cause no churn, conflicts fail closed, organs remain distinct", () => {
  assert.equal(appendObserved(index, []), index);
  assert.equal(
    appendObserved(prior, [{ ...first, observedOn: "2026-12-14" }]),
    prior,
  );
  for (const conflict of [
    { registration: "2026/5000" },
    { actDate: "2026-12-08" },
    { number: "307" },
    { organ: "consiglio" },
  ])
    assert.throws(() => appendObserved(prior, [{ ...first, ...conflict }]));
  const next = appendObserved(prior, [
    { ...first, organ: "consiglio", registration: "2026/5000" },
  ]);
  assert.equal(next.records.length, 2);
  assert.equal(prior.records.length, 1);
});
