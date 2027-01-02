import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import type { Pool } from "pg";
import {
  prepareSourceSnapshotImport,
  executeSourceSnapshotImport,
  publicSnapshotImportReport,
  type SnapshotImportReport,
} from "./sourceSnapshotRunner";

const root = fileURLToPath(new URL("../../../", import.meta.url));

test("planning validates committed inputs without requiring any database configuration", async () => {
  const prepared = await prepareSourceSnapshotImport(root);
  assert.equal(prepared.report.mode, "plan");
  assert.equal(prepared.report.status, "planned");
  assert.equal(prepared.sources.length, 8);
  assert.equal(prepared.report.schemaVersion, "lt-source-import-report.v2");
  assert.equal(prepared.report.importerVersion, "source-snapshot-import.v2");
  assert.equal(
    prepared.report.sources.filter((s) => s.observation !== null).length,
    3,
  );
  assert.deepEqual(prepared.report.results, []);
  assert.match(prepared.report.repositoryCommit, /^[a-f0-9]{40}$/);
});

test("connection and missing-schema failures do not start source writes or expose connection details", async () => {
  const prepared = await prepareSourceSnapshotImport(root);
  const unavailable = {
    connect: async () => {
      throw new Error("postgresql://sensitive-connection");
    },
  } as unknown as Pick<Pool, "connect">;
  const failed = await executeSourceSnapshotImport(unavailable, prepared);
  assert.equal(failed.status, "failed");
  assert.equal(
    failed.connectionOrMigrationError,
    "DATABASE_CONNECTION_OR_SCHEMA_UNAVAILABLE",
  );
  assert.deepEqual(failed.results, []);
  const queries: string[] = [];
  let released = false;
  const absent = {
    connect: async () => ({
      query: async (sql: string) => {
        queries.push(sql);
        return { rows: [{ name: null }] };
      },
      release: () => {
        released = true;
      },
    }),
  } as unknown as Pick<Pool, "connect">;
  const missing = await executeSourceSnapshotImport(absent, prepared);
  assert.equal(
    missing.connectionOrMigrationError,
    "SOURCE_REGISTRY_MIGRATION_REQUIRED",
  );
  assert.equal(missing.status, "failed");
  assert.equal(queries.length, 1);
  assert.ok(queries[0].startsWith("SELECT"));
  assert.ok(released);
});

test("public report omits original bytes, private paths, IDs and unexpected nested fields", () => {
  const privateMarker = "must-never-be-public";
  const report = {
    schemaVersion: "lt-source-import-report.v2",
    importerVersion: "test",
    repositoryCommit: "a".repeat(40),
    mode: "execute",
    generatedAt: "2026-09-07T12:00:00Z",
    completedAt: "2026-09-07T12:01:00Z",
    status: "verified",
    pnrrExpected: 1,
    raw: privateMarker,
    canonicalAlbo: {
      status: "verified",
      resolverVersion: "albo-document-resolution.v1",
      sourceRecords: 1,
      publications: 1,
      versions: 1,
      acts: 0,
      documents: 0,
      assertions: 4,
      candidates: 4,
      resolved: 1,
      unresolved: 0,
      nonResolved: 3,
      notApplicable: 1,
      insufficientEvidence: 2,
      reviewRequired: 0,
      noCanonicalTarget: 0,
      classifications: 3,
      procurementMentions: 0,
      withheldRecords: 1,
      payload: privateMarker,
      identities: privateMarker,
    },
    sources: [
      {
        source: "example",
        path: privateMarker,
        byteHash: "b".repeat(64),
        bytes: 10,
        collections: { projects: 1 },
        records: 1,
        sourceStatus: null,
        sourceTimestampRaw: null,
        observation: {
          kind: "dataset_observed_at",
          value: "2026-09-07T12:00:00.000Z",
          unrecognised: privateMarker,
        },
        content: privateMarker,
      },
    ],
    results: [
      {
        source: "example",
        status: "succeeded",
        byteHash: "b".repeat(64),
        records: 1,
        verified: 1,
        inserted: 0,
        legacy: { inserted: 0, matched: 1, secret: privateMarker },
        runId: privateMarker,
        releaseId: privateMarker,
        sourceStatus: null,
      },
    ],
  } as unknown as SnapshotImportReport;
  const projected = publicSnapshotImportReport(report);
  assert.ok(!JSON.stringify(projected).includes(privateMarker));
  assert.equal(projected.results[0].status, "succeeded");
  assert.deepEqual(projected.sources[0].observation, {
    kind: "dataset_observed_at",
    value: "2026-09-07T12:00:00.000Z",
  });
  assert.equal(projected.canonicalAlbo?.notApplicable, 1);
  assert.equal(projected.canonicalAlbo?.insufficientEvidence, 2);
});
