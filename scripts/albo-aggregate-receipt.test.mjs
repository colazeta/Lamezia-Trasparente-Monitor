import assert from "node:assert/strict";
import { test } from "node:test";
import { OFFICIAL_URL } from "./albo-jcitygov-current.mjs";
import { observationReceipt } from "./albo-aggregate-receipt.mjs";
const snapshot = {
  schemaVersion: 1, provider: "jcitygov", officialUrl: OFFICIAL_URL,
  observedAt: "2026-12-30T15:03:18.066Z", total: 220,
  categoryCounts: [{ category: "Atti amministrativi", count: 201 }, { category: "Pubblicazioni generali", count: 19 }],
};
test("preserves the current observation whether or not a proposal would change", () => {
  for (const changed of [true, false]) {
    const logged = { ...snapshot, candidateChanged: changed, localWrite: changed };
    assert.deepEqual(observationReceipt(logged), snapshot);
  }
});
test("rejects extra fields, invalid counters and inconsistent execution flags", () => {
  const valid = { ...snapshot, candidateChanged: true, localWrite: true };
  for (const payload of [
    { ...valid, csv: "TEST" }, { ...valid, records: [] },
    { ...valid, total: 221 }, { ...valid, categoryCounts: [{ category: "Atti amministrativi", count: 219 }, { category: "Pubblicazioni generali", count: 1 }] },
    { ...valid, localWrite: false }, { ...valid, candidateChanged: "true" },
  ]) assert.throws(() => observationReceipt(payload));
});

test("CLI writes only the observation and fails closed on malformed input", async () => {
  const { mkdtemp, writeFile, readFile, rm, stat } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const { spawnSync } = await import("node:child_process");
  const root = await mkdtemp(join(tmpdir(), "albo-observation-"));
  const input = join(root, "logged.json"), output = join(root, "receipt.json");
  const script = fileURLToPath(new URL("./albo-aggregate-receipt.mjs", import.meta.url));
  const invoke = () => spawnSync(process.execPath, [script, input, output], { encoding: "utf8" });
  try {
    await writeFile(input, JSON.stringify({ ...snapshot, candidateChanged: false, localWrite: false }));
    assert.equal(invoke().status, 0);
    assert.deepEqual(JSON.parse(await readFile(output, "utf8")), snapshot);
    assert.equal((await stat(output)).mode & 0o777, 0o600);
    assert.equal(invoke().status, 1, "do not replace an existing receipt");
    await rm(output);
    await writeFile(input, JSON.stringify({ ...snapshot, raw: "TEST", candidateChanged: true, localWrite: true }));
    const rejected = invoke();
    assert.equal(rejected.status, 1);
    assert.doesNotMatch(rejected.stderr, /TEST/);
    await assert.rejects(() => stat(output), { code: "ENOENT" });
  } finally { await rm(root, { force: true, recursive: true }); }
});
