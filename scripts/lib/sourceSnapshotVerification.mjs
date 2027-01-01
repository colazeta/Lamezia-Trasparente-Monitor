import { isDeepStrictEqual } from "node:util";

const record = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
const count = (value) => Number.isSafeInteger(value) && value >= 0;
const hash = (value) =>
  typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
const date = (value) =>
  typeof value === "string" && Number.isFinite(Date.parse(value));

const isoDay = (value) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  date(value) &&
  new Date(value).toISOString().slice(0, 10) === value;
const instant = (value) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
  date(value) &&
  new Date(value).toISOString() === value;

const expectedSources = Object.freeze({
  "lamezia.albo.current": {
    path: "data/public/albo/latest.json",
    collections: ["items", "excluded"],
  },
  "lamezia.albo.delibere": {
    path: "data/public/albo/delibere-archive.json",
    collections: ["items"],
  },
  "lamezia.pnrr.municipal": {
    path: "artifacts/lamezia-trasparente/src/data/generated/lameziaPnrrProjects.json",
    collections: ["projects", "albo_evidence"],
  },
  "lamezia.anac.cig": {
    path: "data/public/contracts/anac-bdncp/latest.json",
    collections: ["records"],
  },
  "lamezia.anac.authority": {
    path: "data/public/contracts/anac-authority/latest.json",
    collections: ["records"],
  },
  "lamezia.albo.jcitygov.registry": {
    path: "data/public/albo/registro.json",
    collections: ["records"],
    obs: "dataset_observed_at",
  },
  "lamezia.albo.jcitygov.aggregate": {
    path: "data/public/albo/jcitygov-current.json",
    collections: ["categoryCounts"],
    obs: "dataset_observed_at",
  },
  "lamezia.albo.jcitygov.delibere": {
    path: "data/public/albo/delibere-jcitygov.json",
    collections: ["records"],
    obs: "latest_row_observed_on",
  },
});
const exactSet = (keys, wanted) =>
  keys.length === wanted.length &&
  keys.every((x) => wanted.includes(x)) &&
  new Set(keys).size === keys.length;
function validObservation(spec, value) {
  if (!spec.obs) return value === null;
  return (
    record(value) &&
    Object.keys(value).length === 2 &&
    value.kind === spec.obs &&
    (value.kind === "dataset_observed_at"
      ? instant(value.value)
      : isoDay(value.value))
  );
}

function sourceMap(sources) {
  if (
    !Array.isArray(sources) ||
    sources.length !== Object.keys(expectedSources).length
  )
    return null;
  const result = new Map();
  for (const source of sources) {
    if (
      !record(source) ||
      typeof source.source !== "string" ||
      !Object.hasOwn(expectedSources, source.source) ||
      result.has(source.source)
    )
      return null;
    result.set(source.source, source);
  }
  return result;
}

export function validateSnapshotPlan(plan) {
  if (
    !record(plan) ||
    plan.schemaVersion !== "lt-source-import-report.v2" ||
    plan.mode !== "plan" ||
    plan.status !== "planned" ||
    plan.importerVersion !== "source-snapshot-import.v2" ||
    !instant(plan.generatedAt) ||
    !/^[a-f0-9]{40}$/.test(plan.repositoryCommit ?? "") ||
    !count(plan.pnrrExpected)
  )
    throw new Error("INVALID_LOCAL_PLAN");
  const sources = sourceMap(plan.sources);
  if (!sources?.has("lamezia.pnrr.municipal"))
    throw new Error("INVALID_LOCAL_PLAN");
  for (const source of sources.values()) {
    const spec = expectedSources[source.source];
    if (
      source.path !== spec.path ||
      !hash(source.byteHash) ||
      !count(source.bytes) ||
      source.bytes === 0 ||
      !count(source.records) ||
      !record(source.collections) ||
      !exactSet(Object.keys(source.collections), spec.collections) ||
      !Object.values(source.collections).every(count) ||
      Object.values(source.collections).reduce((a, b) => a + b, 0) !==
        source.records ||
      !(
        source.sourceStatus === null || typeof source.sourceStatus === "string"
      ) ||
      !(
        source.sourceTimestampRaw === null ||
        typeof source.sourceTimestampRaw === "string"
      ) ||
      !validObservation(spec, source.observation) ||
      (spec.obs && source.sourceTimestampRaw !== null)
    )
      throw new Error("INVALID_LOCAL_PLAN");
  }
  if (
    sources.get("lamezia.pnrr.municipal").collections.projects !==
    plan.pnrrExpected
  )
    throw new Error("INVALID_LOCAL_PLAN");
  return sources;
}

/** Compare actual reconciliation evidence, never just the HTTP or top-level status. */
export function compareSnapshotCheckpoint(plan, checkpoint) {
  const expected = validateSnapshotPlan(plan);
  const errors = new Set();
  if (
    !record(checkpoint) ||
    checkpoint.status !== "verified" ||
    checkpoint.verificationBasis !== "process_startup"
  )
    return { ok: false, errors: ["CHECKPOINT_NOT_VERIFIED"] };
  const report = checkpoint.report;
  if (
    !record(report) ||
    report.schemaVersion !== plan.schemaVersion ||
    report.mode !== "execute" ||
    report.status !== "verified" ||
    report.error ||
    report.connectionOrMigrationError
  )
    return { ok: false, errors: ["REPORT_NOT_VERIFIED"] };
  if (report.repositoryCommit !== plan.repositoryCommit)
    errors.add("DEPLOY_COMMIT_MISMATCH");
  if (report.importerVersion !== plan.importerVersion)
    errors.add("IMPORTER_VERSION_MISMATCH");
  if (
    !instant(report.generatedAt) ||
    !instant(report.completedAt) ||
    Date.parse(report.completedAt) < Date.parse(report.generatedAt)
  )
    errors.add("INVALID_VERIFICATION_TIME");
  if (report.pnrrExpected !== plan.pnrrExpected)
    errors.add("PNRR_COUNT_MISMATCH");
  const actual = sourceMap(report.sources);
  const results = sourceMap(report.results);
  if (!actual || !results)
    return { ok: false, errors: [...errors, "MISSING_OR_DUPLICATE_SOURCES"] };
  for (const [key, source] of expected) {
    const remote = actual.get(key);
    const result = results.get(key);
    if (!remote || !result) {
      errors.add("MISSING_OR_DUPLICATE_SOURCES");
      continue;
    }
    for (const field of [
      "byteHash",
      "bytes",
      "records",
      "sourceStatus",
      "sourceTimestampRaw",
      "collections",
      "observation",
    ])
      if (!isDeepStrictEqual(remote[field], source[field]))
        errors.add("SOURCE_METADATA_MISMATCH");
    if (
      result.status !== "succeeded" ||
      result.byteHash !== source.byteHash ||
      result.records !== source.records ||
      result.verified !== source.records ||
      !count(result.inserted) ||
      result.inserted > source.records
    )
      errors.add("SOURCE_RECONCILIATION_MISMATCH");
    if (
      key === "lamezia.pnrr.municipal" &&
      (!record(result.legacy) ||
        result.legacy.matched !== plan.pnrrExpected ||
        !count(result.legacy.inserted) ||
        result.legacy.inserted > plan.pnrrExpected)
    )
      errors.add("PNRR_RECONCILIATION_MISMATCH");
  }
  // The canonical public projection remains the legacy two Albo series and
  // PNRR. Raw new JCityGov observations are not proof of canonical promotion.
  const pnrr = report.canonicalPnrr;
  const albo = report.canonicalAlbo;
  if (
    !record(pnrr) ||
    pnrr.status !== "verified" ||
    pnrr.projectRecords !== plan.pnrrExpected ||
    !count(pnrr.projects) ||
    pnrr.projects > plan.pnrrExpected ||
    (plan.pnrrExpected > 0 && pnrr.projects === 0) ||
    pnrr.sourceRecords !== expected.get("lamezia.pnrr.municipal").records
  )
    errors.add("CANONICAL_PNRR_RECONCILIATION_MISMATCH");
  if (
    !record(albo) ||
    albo.status !== "verified" ||
    albo.sourceRecords !==
      expected.get("lamezia.albo.current").records +
        expected.get("lamezia.albo.delibere").records ||
    albo.versions !== albo.sourceRecords
  )
    errors.add("CANONICAL_ALBO_RECONCILIATION_MISMATCH");
  return { ok: errors.size === 0, errors: [...errors] };
}
