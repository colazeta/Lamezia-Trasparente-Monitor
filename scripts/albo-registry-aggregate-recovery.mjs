import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { OFFICIAL_URL, requireSafeSnapshot } from "./albo-jcitygov-current.mjs";
import { requireSafeRegister } from "./albo-registro.mjs";

const exactKeys = (value, names) =>
  value !== null && typeof value === "object" && !Array.isArray(value) &&
  Object.keys(value).sort().join(",") === [...names].sort().join(",");
const positive = (n) => Number.isSafeInteger(n) && n > 0;
const nonnegative = (n) => Number.isSafeInteger(n) && n >= 0;
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const digest = value => typeof value === "string" && /^[0-9a-f]{64}$/.test(value);
const fail = () => { throw Error("unverified-registry-aggregate-observation"); };
const romeDay = instant => new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date(instant));

/**
 * A conservative recovery of an aggregate from a successful, independently
 * verified main registry run. Its native summary is a count of the actual
 * raw source categories, not a reconstruction from the registry's editorial
 * kinds. "changed: false" may leave a previous observedAt in the artifact,
 * so it must not be used. The caller verifies run/job/ZIP provenance first.
 * This only verifies integrity and consistency, not source authentication.
 */
export function recoverRegistryAggregate(summaryBytes, registerBytes, evidence) {
  if (!exactKeys(evidence, ["schemaVersion","runId","jobId","artifactId",
    "summarySha256","registerSha256","observedAt"]) || evidence.schemaVersion !== 1 ||
    ![evidence.runId,evidence.jobId,evidence.artifactId].every(positive) ||
    !digest(evidence.summarySha256) || !digest(evidence.registerSha256) ||
    sha256(summaryBytes) !== evidence.summarySha256 || sha256(registerBytes) !== evidence.registerSha256) fail();

  const summary = JSON.parse(summaryBytes);
  const register = requireSafeRegister(JSON.parse(registerBytes));
  if (!exactKeys(summary, ["changed","active","added","total","types",
    "officesWithoutEntry","withoutTopic","words"]) || summary.changed !== true ||
    !positive(summary.active) || !positive(summary.total) || !nonnegative(summary.added) ||
    summary.added > summary.total || summary.active > summary.total ||
    !nonnegative(summary.withoutTopic) || summary.withoutTopic > summary.active ||
    !Array.isArray(summary.officesWithoutEntry) || !Array.isArray(summary.words) ||
    !Array.isArray(summary.types) || !summary.types.length ||
    register.records.length !== summary.total || register.observedAt !== evidence.observedAt) fail();

  const day = romeDay(register.observedAt);
  const active = register.records.filter(r => r.start <= day && day <= r.end);
  if (active.length !== summary.active || active.some(r => r.source !== "jcitygov")) fail();

  const groups = new Map([
    ["ATTI AMMINISTRATIVI",0], ["PUBBLICAZIONI GENERALI",0],
  ]);
  const seen = new Set();
  for (const entry of summary.types) {
    if (!Array.isArray(entry) || entry.length !== 2 ||
      typeof entry[0] !== "string" || !positive(entry[1]) || seen.has(entry[0])) fail();
    seen.add(entry[0]);
    const [category, subtype, extra] = entry[0].split(" / ");
    // Log concatenation is not an unambiguous representation of an unknown
    // raw category. Decline recovery if a delimiter or category is unrecognised;
    // a direct native aggregate read is required in that case.
    const key = category.trim();
    if (extra !== undefined || !subtype?.trim() || !groups.has(key)) fail();
    groups.set(key, groups.get(key) + entry[1]);
  }
  const counts = [...groups.values()];
  if (counts.reduce((sum,n) => sum+n,0) !== summary.active) fail();
  const broad = ["Atti amministrativi","Pubblicazioni generali"];
  const categoryCounts = counts.some(n => n > 0 && n < 5)
    ? [{ category:"Pubblicazioni",count:summary.active }]
    : counts.flatMap((n,i) => n ? [{category:broad[i],count:n}] : []);
  const snapshot = {
    schemaVersion:1, provider:"jcitygov", observedAt:register.observedAt,
    officialUrl:OFFICIAL_URL, total:summary.active, categoryCounts,
  };
  requireSafeSnapshot(snapshot);
  return snapshot;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    if (process.argv.length !== 6) fail();
    const [summaryPath,registerPath,evidencePath,outputPath] = process.argv.slice(2);
    const result = recoverRegistryAggregate(
      await readFile(summaryPath), await readFile(registerPath),
      JSON.parse(await readFile(evidencePath,"utf8")),
    );
    await writeFile(outputPath, JSON.stringify(result,null,2)+"\n", {flag:"wx",mode:0o600});
  } catch {
    console.error("Albo registry aggregate recovery not written");
    process.exitCode = 1;
  }
}
