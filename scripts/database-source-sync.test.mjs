import assert from "node:assert/strict";
import test from "node:test";
import {
  compareSnapshotCheckpoint,
  validateSnapshotPlan,
} from "./lib/sourceSnapshotVerification.mjs";

function fixture() {
  const sources = [
    [
      "lamezia.albo.current",
      "data/public/albo/latest.json",
      { items: 1, excluded: 1 },
      null,
    ],
    [
      "lamezia.albo.delibere",
      "data/public/albo/delibere-archive.json",
      { items: 2 },
      null,
    ],
    [
      "lamezia.pnrr.municipal",
      "artifacts/lamezia-trasparente/src/data/generated/lameziaPnrrProjects.json",
      { projects: 2, albo_evidence: 0 },
      null,
    ],
    [
      "lamezia.anac.cig",
      "data/public/contracts/anac-bdncp/latest.json",
      { records: 2 },
      null,
    ],
    [
      "lamezia.anac.authority",
      "data/public/contracts/anac-authority/latest.json",
      { records: 2 },
      null,
    ],
    [
      "lamezia.albo.jcitygov.registry",
      "data/public/albo/registro.json",
      { records: 2 },
      { kind: "dataset_observed_at", value: "2026-09-07T12:00:00.000Z" },
    ],
    [
      "lamezia.albo.jcitygov.aggregate",
      "data/public/albo/jcitygov-current.json",
      { categoryCounts: 2 },
      { kind: "dataset_observed_at", value: "2026-09-07T12:00:00.000Z" },
    ],
    [
      "lamezia.albo.jcitygov.delibere",
      "data/public/albo/delibere-jcitygov.json",
      { records: 2 },
      { kind: "latest_row_observed_on", value: "2026-09-07" },
    ],
  ].map(([source, path, collections, observation]) => ({
    source,
    path,
    byteHash: "b".repeat(64),
    bytes: 10,
    records: 2,
    collections,
    sourceStatus: observation ? null : "degraded",
    sourceTimestampRaw: observation ? null : "1970-01-01T00:00:00Z",
    observation,
  }));
  const plan = {
    schemaVersion: "lt-source-import-report.v2",
    importerVersion: "source-snapshot-import.v2",
    mode: "plan",
    status: "planned",
    repositoryCommit: "a".repeat(40),
    generatedAt: "2026-09-07T12:00:00.000Z",
    pnrrExpected: 2,
    sources,
  };
  const checkpoint = {
    status: "verified",
    verificationBasis: "process_startup",
    report: {
      ...structuredClone(plan),
      mode: "execute",
      status: "verified",
      generatedAt: "2026-09-07T12:00:00.000Z",
      completedAt: "2026-09-07T12:01:00.000Z",
      canonicalPnrr: {
        status: "verified",
        sourceRecords: 2,
        projectRecords: 2,
        projects: 2,
      },
      canonicalAlbo: { status: "verified", sourceRecords: 4, versions: 4 },
      results: plan.sources.map((source) => ({
        source: source.source,
        status: "succeeded",
        byteHash: source.byteHash,
        records: 2,
        verified: 2,
        inserted: 0,
        legacy:
          source.source === "lamezia.pnrr.municipal"
            ? { matched: 2, inserted: 0 }
            : null,
      })),
    },
  };
  return { plan, checkpoint };
}

test("accepts complete idempotent reconciliation while retaining degraded source status", () => {
  const { plan, checkpoint } = fixture();
  checkpoint.report.sources.reverse();
  assert.deepEqual(compareSnapshotCheckpoint(plan, checkpoint), {
    ok: true,
    errors: [],
  });
});

test("rejects stale commits, wrong hashes, missing results and partial reconciliation", () => {
  const mutations = [
    (c) => {
      c.report.repositoryCommit = "c".repeat(40);
    },
    (c) => {
      c.report.sources[0].byteHash = "c".repeat(64);
    },
    (c) => {
      c.report.results.pop();
    },
    (c) => {
      c.report.results[0] = c.report.results[1];
    },
    (c) => {
      c.report.results[0].status = "failed";
    },
    (c) => {
      c.report.results[0].verified = 0;
    },
    (c) => {
      c.report.results[2].legacy.matched = 1;
    },
    (c) => {
      delete c.report.results[2].legacy;
    },
    (c) => {
      c.report.sources[0].sourceTimestampRaw = null;
    },
    (c) => {
      c.report.sources[0].collections = { different: 2 };
    },
    (c) => {
      c.report.completedAt = "invalid";
    },
    (c) => {
      c.report.error = "DATABASE_FAILURE";
    },
  ];
  for (const mutate of mutations) {
    const { plan, checkpoint } = fixture();
    mutate(checkpoint);
    assert.equal(
      compareSnapshotCheckpoint(plan, checkpoint).ok,
      false,
      mutate.toString(),
    );
  }
});

test("malformed or incomplete checkpoints never become successful empty imports", () => {
  const { plan } = fixture();
  for (const checkpoint of [
    null,
    [],
    {},
    { status: "disabled" },
    { status: "verified", verificationBasis: "process_startup", report: null },
  ])
    assert.equal(compareSnapshotCheckpoint(plan, checkpoint).ok, false);
  assert.throws(
    () => compareSnapshotCheckpoint({ ...plan, sources: [] }, {}),
    /INVALID_LOCAL_PLAN/,
  );
});

test("v2 requires precise observation kinds and rejects legacy date substitution", () => {
  for (const mutate of [
    (p) => {
      p.sources[5].observation.value = "2026-02-31T12:00:00.000Z";
    },
    (p) => {
      p.sources[7].observation.value = "2026-09-07T12:00:00.000Z";
    },
    (p) => {
      p.sources[5].sourceTimestampRaw = p.sources[5].observation.value;
    },
    (p) => {
      p.sources[0].observation = {
        kind: "dataset_observed_at",
        value: "2026-09-07T12:00:00.000Z",
      };
    },
    (p) => {
      p.sources[7].source = "unknown.source";
    },
    (p) => {
      p.sources[5].path = "data/public/albo/latest.json";
    },
    (p) => {
      p.sources[6].collections = { records: 2 };
    },
    (p) => {
      p.sources[2].collections = { projects: 1, albo_evidence: 1 };
    },
    (p) => {
      p.sources.pop();
    },
  ]) {
    const { plan } = fixture();
    mutate(plan);
    assert.throws(() => validateSnapshotPlan(plan), /INVALID_LOCAL_PLAN/);
  }
  for (const mutate of [
    (c) => {
      c.report.sources[5].observation.value = "2026-09-06T12:00:00.000Z";
    },
    (c) => {
      delete c.report.sources[7].observation;
    },
    (c) => {
      c.report.sources[7].observation.kind = "dataset_observed_at";
    },
    (c) => {
      c.report.schemaVersion = "lt-source-import-report.v1";
    },
    (c) => {
      delete c.report.canonicalPnrr;
    },
    (c) => {
      c.report.canonicalPnrr.projectRecords = 1;
    },
    (c) => {
      c.report.canonicalAlbo.sourceRecords = 10;
    },
    (c) => {
      c.report.canonicalAlbo.versions = 3;
    },
  ]) {
    const { plan, checkpoint } = fixture();
    mutate(checkpoint);
    assert.equal(compareSnapshotCheckpoint(plan, checkpoint).ok, false);
  }
});

test("qualified canonical project identities may deduplicate source project records", () => {
  const { plan, checkpoint } = fixture();
  checkpoint.report.canonicalPnrr.projects = 1;
  assert.equal(compareSnapshotCheckpoint(plan, checkpoint).ok, true);
});
