import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { sourceSnapshotManifest } from "./sourceSnapshotManifest";
import {
  planSourceSnapshot,
  canonicalSnapshotJson,
  snapshotHash,
  snapshotDataStatements,
  persistSourceSnapshot,
  type SnapshotQueryClient,
} from "./sourceSnapshotPersistence";
import { pnrrCompatibilityRows } from "./sourceSnapshotPnrr";

const commit = "a".repeat(40),
  source = sourceSnapshotManifest[0];
const plan = (value: unknown) =>
  planSourceSnapshot(source, Buffer.from(JSON.stringify(value)), commit);
test("all original metadata, exclusions, keys and record order are reconstructable", () => {
  const input = {
    generated_at: "1970-01-01T00:00:00.000Z",
    known_limits: ["incompleto"],
    items: [
      { id: "a", title: "L'acqua € e $$", amount: null },
      { id: "b", title: "" },
    ],
    excluded: [{ id: "c", reason: "privacy" }],
  };
  const p = plan(input),
    restored = { ...p.metadata };
  for (const collection of Object.keys(p.collections))
    restored[collection] = p.records
      .filter((r) => r.collection_key === collection)
      .sort((a, b) => a.ordinal - b.ordinal)
      .map((r) => r.payload);
  assert.deepEqual(restored, input);
  assert.equal(p.byteHash, snapshotHash(Buffer.from(p.contentText)));
  assert.equal(p.sourceTimestampRaw, input.generated_at);
  assert.equal(
    p.records[0].record_hash,
    snapshotHash(canonicalSnapshotJson(input.items[0])),
  );
});
test("native-key duplicates and missing native keys are retained as separate observations", () => {
  const p = plan({
    items: [{ id: "x", v: 1 }, { id: "x", v: 2 }, { v: 3 }],
    excluded: [],
  });
  assert.deepEqual(
    p.records.map((r) => [r.ordinal, r.native_key]),
    [
      [0, "x"],
      [1, "x"],
      [2, null],
    ],
  );
  assert.equal(new Set(p.records.map((r) => r.id)).size, 3);
});
test("record hashes are independent of object-key order while original bytes remain distinct", () => {
  const a = plan({ items: [{ id: "a", x: 1 }], excluded: [] });
  const b = plan({ excluded: [], items: [{ x: 1, id: "a" }] });
  assert.equal(a.records[0].record_hash, b.records[0].record_hash);
  assert.notEqual(a.byteHash, b.byteHash);
});
test("unsupported inputs fail before an import can begin", () => {
  assert.throws(() => plan({ items: [] }), /MISSING_COLLECTION/);
  assert.throws(() => plan({ items: [null], excluded: [] }), /INVALID_RECORD/);
  assert.throws(() =>
    planSourceSnapshot(source, new Uint8Array([0xff]), commit),
  );
  assert.throws(
    () => planSourceSnapshot(source, Buffer.from("[]"), commit),
    /OBJECT_REQUIRED/,
  );
  assert.throws(
    () => planSourceSnapshot(source, Buffer.from("{}"), "main"),
    /INVALID_REPOSITORY_COMMIT/,
  );
  assert.throws(
    () => planSourceSnapshot(source, Buffer.alloc(4194305), commit),
    /SIZE_LIMIT/,
  );
  assert.throws(
    () => canonicalSnapshotJson(Number.MAX_SAFE_INTEGER + 1),
    /UNSUPPORTED_JSON_NUMBER/,
  );
});
test("SQL keeps hostile source content in parameters", () => {
  const payload = "'); DROP TABLE source_records; -- $$ $1";
  const p = plan({ items: [{ id: payload }], excluded: [] });
  const statements = snapshotDataStatements(p);
  assert.ok(statements.every((s) => !s.text.includes(payload)));
  assert.ok(
    statements.some((s) =>
      s.values.some((v) => typeof v === "string" && v.includes(payload)),
    ),
  );
});
test("real PNRR mapping retains nulls and every attachment without conflating project source keys", () => {
  const source = sourceSnapshotManifest.find(
    (s) => s.key === "lamezia.pnrr.municipal",
  )!;
  const bytes = readFileSync(
    new URL(`../../../${source.path}`, import.meta.url),
  );
  const p = planSourceSnapshot(source, bytes, commit),
    rows = pnrrCompatibilityRows(p);
  const input = JSON.parse(bytes.toString());
  assert.equal(rows.length, input.projects.length);
  rows.forEach((row, i) => {
    assert.deepEqual(row.attachments, input.projects[i].attachments);
    assert.equal(row.status, input.projects[i].status);
    assert.equal(row.source_id, input.projects[i].source_id);
  });
});
test("PNRR money and date mapping refuse rounding and artificial timestamps", () => {
  const source = sourceSnapshotManifest.find(
    (s) => s.key === "lamezia.pnrr.municipal",
  )!;
  const input = JSON.parse(
    readFileSync(
      new URL(`../../../${source.path}`, import.meta.url),
    ).toString(),
  );
  input.projects[0].amount_eur = 12.345;
  assert.throws(
    () =>
      pnrrCompatibilityRows(
        planSourceSnapshot(source, Buffer.from(JSON.stringify(input)), commit),
      ),
    /AMOUNT_PRECISION/,
  );
  input.projects[0].amount_eur = null;
  input.projects[0].published_at = "2026-02-30";
  assert.throws(
    () =>
      pnrrCompatibilityRows(
        planSourceSnapshot(source, Buffer.from(JSON.stringify(input)), commit),
      ),
    /INVALID_DATE/,
  );
});
test("failed reconciliation rolls back data and leaves a failed attempt rather than success", async () => {
  const statements: string[] = [];
  const client: SnapshotQueryClient = {
    query: async (text) => {
      statements.push(text);
      return {
        rows: text.includes("AS release_id")
          ? [{ release_id: "x", verified: false, records: 1 }]
          : [],
      };
    },
  };
  await assert.rejects(
    persistSourceSnapshot(client, plan({ items: [{ id: "x" }], excluded: [] })),
    /RECONCILIATION_FAILED/,
  );
  const rollback = statements.lastIndexOf("ROLLBACK");
  assert.ok(rollback > statements.indexOf("COMMIT"));
  assert.ok(statements[rollback + 1].includes("status='failed'"));
  assert.ok(!statements.some((s) => s.includes("status='succeeded'")));
});

test("JCityGov publication observation is not a source edition date", () => {
  const sources = sourceSnapshotManifest.filter((s) => s.observationKind);
  assert.equal(sources.length, 3);
  for (const s of sources) {
    const bytes = readFileSync(new URL(`../../../${s.path}`, import.meta.url));
    const p = planSourceSnapshot(s, bytes, commit);
    assert.equal(p.sourceTimestampRaw, null);
    assert.equal(p.observation?.kind, s.observationKind);
    const input = JSON.parse(bytes.toString());
    assert.equal(
      p.observation?.value,
      s.observationKind === "dataset_observed_at"
        ? input.observedAt
        : input.records
            .map((r: any) => r.observedOn)
            .sort()
            .at(-1),
    );
    if (s.observationKind === "dataset_observed_at")
      input.observedAt = "2026-02-31T12:00:00.000Z";
    else input.records[0].observedOn = "2026-02-31";
    assert.throws(
      () => planSourceSnapshot(s, Buffer.from(JSON.stringify(input)), commit),
      /INVALID_.*_OBSERVATION/,
    );
  }
  assert.equal(plan({ items: [], excluded: [] }).observation, null);
});

test("mixed-provider registry descriptor is corrected from exact predecessor without changing immutable releases", async () => {
  const descriptor = sourceSnapshotManifest.find(
    (s) => s.key === "lamezia.albo.jcitygov.registry",
  )!;
  const previous = {
    ...descriptor,
    ...descriptor.previousDescriptor!,
    previousDescriptor: undefined,
  };
  const bytes = readFileSync(
    new URL(`../../../${descriptor.path}`, import.meta.url),
  );
  const planRegistry = (s: typeof descriptor) =>
    planSourceSnapshot(s, bytes, commit);
  assert.deepEqual(
    new Set(planRegistry(descriptor).records.map((r) => r.payload.source)),
    new Set(["tinnvision", "jcitygov"]),
  );
  const migration = readFileSync(
    new URL("../migrations/0020_source_snapshot_registry.sql", import.meta.url),
    "utf8",
  );
  const db = new PGlite();
  const client: SnapshotQueryClient = {
    query: async (sql, values) =>
      db.query<Record<string, unknown>>(sql, values),
  };
  try {
    await db.exec(migration);
    const old = await persistSourceSnapshot(client, planRegistry(previous));
    const identity = async () =>
      (
        await db.query<{
          id: string;
          source_key: string;
          title: string;
          upstream_urls: string[];
        }>("SELECT id,source_key,title,upstream_urls FROM source_sources")
      ).rows;
    const immutable = async () =>
      (
        await db.query(
          "SELECT id,artifact_id,metadata,collections,source_status,source_timestamp_raw,importer_version FROM source_releases",
        )
      ).rows;
    const before = await identity(),
      releases = await immutable();
    const upgraded = await persistSourceSnapshot(
      client,
      planRegistry(descriptor),
    );
    assert.equal(upgraded.inserted, 0);
    assert.equal(upgraded.releaseId, old.releaseId);
    assert.deepEqual(await immutable(), releases);
    assert.deepEqual(await identity(), [
      {
        ...before[0],
        title: descriptor.title,
        upstream_urls: descriptor.upstreamUrls,
      },
    ]);
    const repeated = await persistSourceSnapshot(
      client,
      planRegistry(descriptor),
    );
    assert.equal(repeated.inserted, 0);
    assert.equal(repeated.releaseId, old.releaseId);
    await db.query(
      "UPDATE source_sources SET title='unexplained manual descriptor'",
    );
    await assert.rejects(
      () => persistSourceSnapshot(client, planRegistry(descriptor)),
      /SNAPSHOT_SOURCE_DESCRIPTOR_CONFLICT/,
    );
    assert.deepEqual(await immutable(), releases);
    assert.equal((await identity())[0].title, "unexplained manual descriptor");
    const count = (
      await db.query<{ n: number }>(
        "SELECT count(*)::int AS n FROM source_records",
      )
    ).rows[0].n;
    assert.equal(count, planRegistry(descriptor).records.length);
  } finally {
    await db.close();
  }
  const fresh = new PGlite();
  try {
    await fresh.exec(migration);
    const result = await persistSourceSnapshot(
      {
        query: async (sql, values) =>
          fresh.query<Record<string, unknown>>(sql, values),
      },
      planRegistry(descriptor),
    );
    assert.equal(result.verified, planRegistry(descriptor).records.length);
    assert.deepEqual(
      (await fresh.query("SELECT title,upstream_urls FROM source_sources"))
        .rows,
      [{ title: descriptor.title, upstream_urls: descriptor.upstreamUrls }],
    );
  } finally {
    await fresh.close();
  }
});
