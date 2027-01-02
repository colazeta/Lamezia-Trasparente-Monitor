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

import { createHash } from "node:crypto";
import { recoverRegistryAggregate } from "./albo-registry-aggregate-recovery.mjs";

const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const registryFixture = {
  schemaVersion: "albo-registro.v1",
  observedAt: "2026-12-30T23:30:00.000Z", officialUrl: OFFICIAL_URL,
  // At the instant of reading it is already 31 December in Rome.
  records: Array.from({length:14}, (_,i) => ({
    number: "2026/" + (i+1), start: i < 12 ? "2026-12-31" : "2026-12-30",
    end: i < 12 ? "2027-01-15" : "2026-12-30",
    kind: "determina", source: i < 12 ? "jcitygov" : "tinnvision",
  })),
};
const registryLog = {
  changed: true, active: 12, added: 0, total: 14,
  types: [[" ATTI AMMINISTRATIVI / DETERMINAZIONE",7],["PUBBLICAZIONI GENERALI / AVVISO",5]],
  officesWithoutEntry: [], withoutTopic: 0, words: [["TEST_NON_EXPORT",4]],
};
function registryInputs(log=registryLog, register=registryFixture) {
  const logged = Buffer.from(JSON.stringify(log)), saved = Buffer.from(JSON.stringify(register));
  return {logged,saved,evidence:{
    schemaVersion:1,runId:123,jobId:456,artifactId:789,
    summarySha256:hash(logged),registerSha256:hash(saved),observedAt:register.observedAt,
  }};
}
function recovered(log=registryLog, register=registryFixture) {
  const {logged,saved,evidence}=registryInputs(log,register);
  return recoverRegistryAggregate(logged,saved,evidence);
}
test("registry recovery uses raw category counts and exact Rome reading, not editorial kinds",()=>{
  assert.deepEqual(recovered(), {
    schemaVersion:1,provider:"jcitygov",officialUrl:OFFICIAL_URL,
    observedAt:registryFixture.observedAt,total:12,
    categoryCounts:[{category:"Atti amministrativi",count:7},{category:"Pubblicazioni generali",count:5}],
  });
  assert.doesNotMatch(JSON.stringify(recovered()), /TEST_NON_EXPORT|DETERMINAZIONE|2026\/\d/);
});
test("registry recovery applies the same privacy collapse at less than five",()=>{
  const output = recovered({...registryLog,types:[["ATTI AMMINISTRATIVI / DETERMINAZIONE",8],["PUBBLICAZIONI GENERALI / AVVISO",4]]});
  assert.deepEqual(output.categoryCounts,[{category:"Pubblicazioni",count:12}]);
  assert.deepEqual(recovered({...registryLog,types:[["ATTI AMMINISTRATIVI / DETERMINAZIONE",12]]}).categoryCounts,[{category:"Atti amministrativi",count:12}]);
});
test("registry recovery fails closed on stale artifact, ambiguous source categories and mismatched counts",()=>{
  const invalid = [
    {...registryLog,changed:false},
    {...registryLog,active:11}, {...registryLog,total:13}, {...registryLog,added:-1},
    {...registryLog,types:[["ATTI AMMINISTRATIVI / DETERMINAZIONE",7],["ALTRO IGNOTO / AVVISO",5]]},
    {...registryLog,types:[["ATTI AMMINISTRATIVI / DETERMINAZIONE / ALTRO",7],["PUBBLICAZIONI GENERALI / AVVISO",5]]},
    {...registryLog,types:[["ATTI AMMINISTRATIVI / DETERMINAZIONE",7],["ATTI AMMINISTRATIVI / DETERMINAZIONE",5]]},
    {...registryLog,types:[["ATTI AMMINISTRATIVI / DETERMINAZIONE",7],["PUBBLICAZIONI GENERALI / AVVISO",4]]},
    {...registryLog,types:[["ATTI AMMINISTRATIVI / DETERMINAZIONE",12],["PUBBLICAZIONI GENERALI / AVVISO",0]]},
    {...registryLog,rawRows:["DO_NOT_EXPORT"]}, {...registryLog,withoutTopic:13},
  ];
  for (const log of invalid) assert.throws(()=>recovered(log));
  assert.throws(()=>recovered(registryLog,{...registryFixture,records:registryFixture.records.map((r,i)=>i===0?{...r,source:"tinnvision"}:r)}));
  assert.throws(()=>recovered(registryLog,{...registryFixture,observedAt:"2026-12-30T10:00:00.000Z"}));
});
test("registry recovery requires exact byte digests, positive provenance IDs and matching observation",()=>{
  const {logged,saved,evidence}=registryInputs();
  for (const invalid of [
    {...evidence,summarySha256:"0".repeat(64)},
    {...evidence,registerSha256:"0".repeat(64)},
    {...evidence,runId:0}, {...evidence,jobId:"456"},
    {...evidence,observedAt:"2026-12-30T23:31:00.000Z"},
    {...evidence,extra:"unverified"},
  ]) assert.throws(()=>recoverRegistryAggregate(logged,saved,invalid));
  assert.throws(()=>recoverRegistryAggregate(Buffer.concat([logged,Buffer.from("\n")]),saved,evidence));
});
test("registry recovery CLI only writes an exclusive aggregate receipt, never input fields",async()=>{
  const {mkdtemp,writeFile,readFile,rm,stat}=await import("node:fs/promises");
  const {tmpdir}=await import("node:os");
  const {join}=await import("node:path");
  const {fileURLToPath}=await import("node:url");
  const {spawnSync}=await import("node:child_process");
  const root=await mkdtemp(join(tmpdir(),"albo-registry-recovery-"));
  const [log,registry,evidenceFile,output]=["summary.json","registro.json","evidence.json","receipt.json"].map(p=>join(root,p));
  const script=fileURLToPath(new URL("./albo-registry-aggregate-recovery.mjs",import.meta.url));
  const invoke=()=>spawnSync(process.execPath,[script,log,registry,evidenceFile,output],{encoding:"utf8"});
  const {logged,saved,evidence}=registryInputs();
  try {
    await writeFile(log,logged); await writeFile(registry,saved); await writeFile(evidenceFile,JSON.stringify(evidence));
    assert.equal(invoke().status,0);
    assert.deepEqual(JSON.parse(await readFile(output,"utf8")),recovered());
    assert.equal((await stat(output)).mode & 0o777,0o600);
    assert.equal(invoke().status,1);
    await rm(output); await writeFile(log,JSON.stringify({...registryLog,rawRows:["DO_NOT_EXPORT"]}));
    const rejected=invoke();
    assert.equal(rejected.status,1);
    assert.doesNotMatch(rejected.stderr,/DO_NOT_EXPORT/);
    await assert.rejects(()=>stat(output),{code:"ENOENT"});
  } finally {await rm(root,{force:true,recursive:true});}
});
