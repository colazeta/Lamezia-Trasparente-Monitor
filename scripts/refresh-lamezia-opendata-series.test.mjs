import { test } from "node:test";
import assert from "node:assert/strict";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { refreshOpenData, fetchJson } from "./refresh-lamezia-opendata-series.mjs";

const rootRepo = fileURLToPath(new URL("../", import.meta.url));
const dirPath = "artifacts/lamezia-trasparente/src/data/generated";
const household = "artifacts/api-server/src/data/lameziaHouseholdComposition2023.json";
const residentsReference = "lameziaIstatResidentsReference.json";
const status = "lameziaOpenDataSeriesStatus.json";
const statusBuilder = "scripts/build-lamezia-opendata-series-status.mjs";
const airportGate = "scripts/check-lamezia-air-traffic-delta.mjs";
const airport = "lamezia-air-traffic-monthly";
const municipal = {
  "lamezia-municipal-demographic-trend": ["lameziaDemographicTrend.json", "trend-demografico", "demographic-trend"],
  "lamezia-foreign-residents-age-sex": ["lameziaForeignResidentsAgeSex.json", "stranieri-sesso-eta", "foreign-residents"],
  "lamezia-families-children": ["lameziaFamiliesChildren.json", "famiglie-per-numero-figli", "families-children"],
};
const istatTrend = "lamezia-demographic-trend";
const [demographic, foreign, families] = Object.keys(municipal);

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "opendata-series-test-"));
  t.after(() => rmSync(root, { force: true, recursive: true }));
  const files = [status, residentsReference, ...Object.values(municipal).map(([name]) => name),
    "lameziaClimateDaily.metadata.json", "lameziaAirTrafficMonthly.metadata.json",
    "lameziaAirTrafficMonthly.delta.json", "lameziaAirTrafficMonthly.json"];
  mkdirSync(join(root, dirPath), { recursive: true });
  for (const filename of files) {
    copyFileSync(join(rootRepo, dirPath, filename), join(root, dirPath, filename));
  }
  mkdirSync(join(root, "artifacts/api-server/src/data"), { recursive: true });
  copyFileSync(join(rootRepo, household), join(root, household));
  mkdirSync(join(root, "scripts"));
  copyFileSync(join(rootRepo, statusBuilder), join(root, statusBuilder));
  const read = (file) => readFileSync(join(root, dirPath, file), "utf8");
  const source = new Map(Object.entries(municipal).map(([id, [file]]) => {
    const m = JSON.parse(read(file)).metadata;
    return [id, {
      id: m.dataset_id, metadataModified: m.metadata_modified,
      licenseId: m.license_id, licenseTitle: m.license_title,
      resources: [{ id: m.resource_id, hash: m.resource_hash,
        lastModified: m.resource_last_modified, licenseType: m.license_type }],
    }];
  }));
  function getJson(url) {
    const id = basename(new URL(url).pathname);
    return [...source.values()].find((item) => item.id === id);
  }
  function change(id) {
    const item = source.get(id);
    const firstNewTime = Math.max(
      Date.parse(item.metadataModified), Date.parse(item.resources[0].lastModified),
    ) + 1_000;
    item.resources[0].lastModified = new Date(firstNewTime).toISOString();
    item.metadataModified = new Date(firstNewTime + 1_000).toISOString();
    item.resources[0].hash = "verified-source-hash";
  }
  function materialize(id) {
    const [file] = municipal[id];
    const value = JSON.parse(read(file));
    const { metadataModified, resources: [resource] } = source.get(id);
    Object.assign(value.metadata, { metadata_modified: metadataModified,
      resource_last_modified: resource.lastModified, resource_hash: resource.hash });
    writeFileSync(join(root, dirPath, file), JSON.stringify(value));
  }
  function buildManifest(options = {}) {
    const child = spawnSync(process.execPath, [join(root, statusBuilder)],
      { cwd: root, env: options.env ?? process.env, encoding: "utf8" });
    assert.equal(child.status, 0, child.stderr);
    return new Map(JSON.parse(read(status)).series.map((series) => [series.id, series]));
  }
  const run = (script, options) => {
    if (script === airportGate) return;
    if (script === statusBuilder) return buildManifest(options);
    if (script.includes("airport") || script.includes("air-traffic")) {
      assert.fail("Restricted airport content must not be fetched or refreshed");
    }
    const match = Object.keys(municipal).find((id) => script.endsWith(`-${municipal[id][2]}-data.mjs`));
    assert.ok(match, script);
    materialize(match);
  };
  return { root, read, source, getJson, change, materialize, buildManifest, run };
}

test("rejects stale airport credit during the actual integrity check", (t) => {
  const f = fixture(t);
  const publication = "scripts/lamezia-air-traffic-publication.mjs";
  for (const script of [airportGate, publication]) {
    copyFileSync(join(rootRepo, script), join(f.root, script));
  }
  const check = () => spawnSync(process.execPath, [join(f.root, airportGate)],
    { cwd: f.root, encoding: "utf8" });
  assert.equal(check().status, 0);
  const file = "lameziaAirTrafficMonthly.metadata.json";
  const metadata = JSON.parse(f.read(file));
  metadata.source = "Assaeroporti";
  writeFileSync(join(f.root, dirPath, file), JSON.stringify(metadata));
  const failed = check();
  assert.equal(failed.status, 1);
  assert.match(failed.stderr, /match the generated release and source attribution/);
});

test("permits verified municipal output while checking only stored airport data", async (t) => {
  const f = fixture(t);
  const airportBytes = f.read("lameziaAirTrafficMonthly.delta.json");
  f.change(demographic);
  const result = await refreshOpenData({ root: f.root, getJson: f.getJson, run: f.run });
  assert.equal(result.states[airport], "integrity_only");
  assert.deepEqual(result.failures, []);
  assert.equal(JSON.parse(f.read(municipal[demographic][0])).metadata.resource_hash, "verified-source-hash");
  assert.equal(f.read("lameziaAirTrafficMonthly.delta.json"), airportBytes);
  const independentBuild = f.buildManifest();
  assert.equal(independentBuild.get(airport).source_check_status, "integrity_only");
  assert.equal(independentBuild.get(airport).automation_status_label,
    "Controllo mensile il 28 · copia verificata");
  assert.equal(result.states[demographic], "checked");
  assert.equal(independentBuild.get(istatTrend).source_url, "https://demo.istat.it/");
  assert.deepEqual(independentBuild.get(istatTrend).source_links, [
    { label: "Fonte ufficiale", url: "https://demo.istat.it/" },
    { label: "Estratto dei residenti · IstatData", url: JSON.parse(f.read(residentsReference)).sourceUrl },
  ]);
  const latest = JSON.parse(f.read(residentsReference)).observations.reduce(
    (newest, observation) => observation.year > newest.year ? observation : newest,
  );
  assert.equal(independentBuild.get(istatTrend).latest_observation, `${latest.year}-01-01`);
  assert.equal(independentBuild.get(istatTrend).latest_observation_label,
    `1 gen ${latest.year} (${latest.observationStatus === "e" ? "stima ISTAT" : "estratto ISTAT"})`);
  assert.ok(!Object.hasOwn(independentBuild.get(istatTrend), "source_check_status"));
  assert.equal(independentBuild.get(foreign).source_check_status, "checked");
});

test("distinguishes a failed copy integrity check from a failed airport source check", async (t) => {
  const f = fixture(t);
  const airportBytes = f.read("lameziaAirTrafficMonthly.delta.json");
  const result = await refreshOpenData({ root: f.root, getJson: f.getJson, run(script, options) {
    if (script === airportGate) throw new Error("fictional invalid copy");
    return f.run(script, options);
  } });
  assert.deepEqual(result.failures, [airport]);
  assert.equal(f.read("lameziaAirTrafficMonthly.delta.json"), airportBytes);
  const manifest = f.buildManifest();
  assert.equal(manifest.get(airport).source_check_status, "failed");
  assert.equal(manifest.get(airport).automation_status_label,
    "Controllo della copia pubblicata non riuscito; nessun nuovo dato inserito");
  assert.equal(manifest.get(foreign).source_check_status, "checked");
});

test("rolls back failed municipal JSON and raw cache while checking remaining sources", async (t) => {
  const f = fixture(t);
  f.change(demographic);
  f.change(families);
  const demographyBefore = f.read(municipal[demographic][0]);
  const cache = join(f.root, "data/raw/comune-lamezia-opendata");
  mkdirSync(cache, { recursive: true });
  const retained = join(cache, "trend-demografico.csv");
  const created = join(cache, "trend-demografico-detail.json");
  writeFileSync(retained, "prior");
  const run = (script, options) => {
    if (script.includes("demographic-trend-data")) {
      f.materialize(demographic);
      writeFileSync(retained, "new;invalid");
      writeFileSync(created, "new;invalid");
      throw new Error("fictional builder exit after writing");
    }
    return f.run(script, options);
  };
  const result = await refreshOpenData({ root: f.root, getJson: f.getJson, run });
  assert.equal(f.read(municipal[demographic][0]), demographyBefore);
  assert.equal(readFileSync(retained, "utf8"), "prior");
  assert.throws(() => readFileSync(created, "utf8"), { code: "ENOENT" });
  assert.deepEqual(result.failures, [demographic]);
  assert.equal(result.states[foreign], "checked");
  assert.equal(result.states[families], "checked");
  assert.notEqual(f.read(municipal[families][0]).indexOf("verified-source-hash"), -1);
  const card = f.buildManifest().get(istatTrend);
  assert.equal(card.automation_status_label, "Controllo automatico previsto");
  assert.ok(!Object.hasOwn(card, "source_check_status"));
});

test("rolls back post-build source mismatch, rejects withdrawn licence and stale remote without invoking the builders", async (t) => {
  const f = fixture(t);
  for (const id of Object.keys(municipal)) f.change(id);
  f.source.get(foreign).resources[0].licenseType = "https://example.test/other-terms";
  f.source.get(families).resources[0].lastModified = "2025-01-01T00:00:00.000Z";
  const before = f.read(municipal[demographic][0]);
  const run = (script, options) => {
    if (script.includes("demographic-trend-data")) {
      f.materialize(demographic);
      const p = join(f.root, dirPath, municipal[demographic][0]);
      const value = JSON.parse(readFileSync(p, "utf8"));
      value.metadata.resource_hash = "changed-mid-run";
      writeFileSync(p, JSON.stringify(value));
      return;
    }
    assert.ok(script === airportGate || script === statusBuilder);
    f.run(script, options);
  };
  const result = await refreshOpenData({ root: f.root, getJson: f.getJson, run });
  assert.deepEqual(result.failures, [demographic, foreign, families]);
  assert.equal(f.read(municipal[demographic][0]), before);
  assert.equal(f.buildManifest().get(foreign).source_check_status, "failed");
});

test("rejects foreign ISTAT statuses and drops any previously misattributed municipal badge", (t) => {
  const f = fixture(t);
  const manifest = JSON.parse(f.read(status));
  const card = manifest.series.find(({ id }) => id === istatTrend);
  card.source_check_status = "checked";
  writeFileSync(join(f.root, dirPath, status), JSON.stringify(manifest));
  const bad = spawnSync(process.execPath, [join(f.root, statusBuilder)], {
    cwd: f.root, encoding: "utf8", env: {
      ...process.env, LAMEZIA_OPENDATA_CHECK_RESULTS: JSON.stringify({ [istatTrend]: "checked" }),
    },
  });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /Unrecognised Open Data source check state/);
  const rebuilt = f.buildManifest().get(istatTrend);
  assert.ok(!Object.hasOwn(rebuilt, "source_check_status"));
  assert.equal(rebuilt.source_url, "https://demo.istat.it/");
});

test("refuses publication when restoration itself cannot be verified", async (t) => {
  const f = fixture(t);
  f.change(demographic);
  const run = (script, options) => {
    if (script === airportGate) return f.run(script, options);
    if (!script.includes("demographic-trend-data")) assert.fail("No further builders after rollback failure");
    const filename = join(f.root, dirPath, municipal[demographic][0]);
    rmSync(filename);
    mkdirSync(filename);
    throw new Error("fictional irrecoverable filesystem failure");
  };
  await assert.rejects(refreshOpenData({ root: f.root, getJson: f.getJson, run }),
    /Could not restore a failed series; publication prohibited/);
});

test("protected proposal ignores a prior airport orphan and reuses only an exact safe tree", (t) => {
  const temp = mkdtempSync(join(tmpdir(), "opendata-submit-test-"));
  t.after(() => rmSync(temp, { force: true, recursive: true }));
  const bare = join(temp, "origin.git");
  const work = join(temp, "work");
  const bin = join(temp, "bin");
  const log = join(temp, "gh.log");
  const finance = `${dirPath}/lameziaDemographicTrend.json`;
  const restricted = `${dirPath}/lameziaAirTrafficMonthly.delta.json`;
  const unsafe = "data/refresh-opendata-z-old-airport";
  const safe = "data/refresh-opendata-a-exact-current";
  mkdirSync(work); mkdirSync(bin);
  const exec = (command, args, opts = {}) => {
    const child = spawnSync(command, args, { cwd: work, encoding: "utf8", ...opts });
    assert.equal(child.status, 0, String(child.stderr) + String(child.stdout));
    return child.stdout.trim();
  };
  const git = (...args) => exec("git", args);
  git("init", "--bare", bare);
  git("init", "-b", "main");
  git("config", "user.email", "tester@example.test");
  git("config", "user.name", "Test Fixture");
  git("remote", "add", "origin", bare);
  mkdirSync(join(work, dirPath), { recursive: true });
  writeFileSync(join(work, finance), '{"snapshot":"prior"}');
  writeFileSync(join(work, restricted), '{"snapshot":"prior-airport"}');
  git("add", ".");
  git("commit", "-m", "Exact base");
  git("push", "origin", "main");
  git("switch", "-c", unsafe);
  writeFileSync(join(work, restricted), '{"snapshot":"unapproved-airport"}');
  git("add", restricted);
  git("commit", "-m", "Old unapproved candidate");
  const unsafeHash = git("rev-parse", "HEAD");
  git("push", "origin", unsafe);
  git("switch", "main");
  git("switch", "-c", safe);
  writeFileSync(join(work, finance), '{"snapshot":"new verified"}');
  git("add", finance);
  git("commit", "-m", "Previously verified safe candidate");
  git("push", "origin", safe);
  git("switch", "main");
  writeFileSync(join(work, finance), '{"snapshot":"new verified"}');
  writeFileSync(join(bin, "gh"), `#!/bin/bash\nset -eu\nprintf '%s\\n' "$*" >> "$GH_LOG"\ncase "$1 $2" in\n  'pr list') for arg in "$@"; do if [[ "$arg" == all ]]; then echo 0; break; fi; done ;;\n  'pr create') echo https://example.test/pull/42 ;;\nesac\n`, { mode: 0o700 });
  const env = {
    ...process.env, PATH: `${bin}:${process.env.PATH}`, GH_TOKEN: "mock",
    GH_LOG: log, GITHUB_REPOSITORY: "local/test", GITHUB_RUN_ID: "54321",
  };
  delete env.GITHUB_STEP_SUMMARY;
  const args = [join(rootRepo, "scripts/submit-data-refresh-pr.sh"), "opendata", "Test refresh"];
  const denied = spawnSync("bash", [...args, restricted], { cwd: work, env, encoding: "utf8" });
  assert.equal(denied.status, 1);
  assert.match(denied.stderr, /Unexpected refresh path/);
  writeFileSync(join(work, restricted), '{"snapshot":"already staged, unapproved-airport"}');
  git("add", restricted);
  const contaminated = spawnSync("bash", [...args, finance], { cwd: work, env, encoding: "utf8" });
  assert.equal(contaminated.status, 1);
  assert.match(contaminated.stderr, /Unexpected staged path in isolated Open Data refresh/);
  git("restore", "--source=HEAD", "--staged", "--worktree", restricted);
  const output = exec("bash", [...args, finance], { env });
  assert.match(output, /Preserving a different Open Data orphan/);
  assert.match(output, /Recovering preserved opendata proposal branch/);
  const ghLog = readFileSync(log, "utf8");
  assert.match(ghLog, /pr create .*--head data\/refresh-opendata-a-exact-current/);
  assert.doesNotMatch(ghLog, /pr create .*--head data\/refresh-opendata-z-old-airport/);
  assert.equal(git("rev-parse", unsafe), unsafeHash);
});

test("temporary server failure can recover once without retrying refusals", async () => {
  for (const status of [401, 403, 429, 500, 503]) {
    let calls = 0;
    const run = () => fetchJson("fixture", async () => {
      if (++calls === 2) return Response.json({ ok: true });
      return new Response(null, {status});
    }, async () => {});
    if (status >= 500) assert.deepEqual(await run(), {ok:true});
    else await assert.rejects(run, new RegExp("HTTP " + status));
    assert.equal(calls, status >= 500 ? 2 : 1);
  }
  let calls = 0;
  await assert.rejects(fetchJson("fixture", async () => {
    calls++;
    return new Response(null, {status:503, headers:{"Retry-After":"120"}});
  }), /HTTP 503/);
  assert.equal(calls, 1);
});

test("a metadata refusal can only confirm the identical public edition", async (t) => {
  const { createHash } = await import("node:crypto");
  const f = fixture(t);
  const filename = municipal[foreign][0];
  const local = JSON.parse(f.read(filename));
  const m = local.metadata;
  const csv = Buffer.from("year,count\r\n2025,1\r\n");
  m.resource_hash = createHash("md5").update(csv).digest("hex");
  writeFileSync(join(f.root, dirPath, filename), JSON.stringify(local));
  const copy = f.read(filename);
  const resource = {
    id: m.resource_id, package_id: m.dataset_id, state: "active", license_type: m.license_type,
    format: "CSV", mimetype: "text/csv", size: csv.length,
    hash: m.resource_hash, last_modified: m.resource_last_modified.slice(0, 19) + ".234567",
    url: "https://www.opendata.maggioli.cloud" + new URL(m.source_csv_url).pathname,
  };
  const entry = {
    id: m.dataset_id, name: m.dataset_name, organization: { name: m.organization, state: "active" },
    state: "active", private: false, license_id: m.license_id, license_title: m.license_title,
    resources: [resource],
  };
  async function check(catalog, content = csv, mime = "text/csv") {
    const result = await refreshOpenData({ root: f.root, run: f.run, getJson(url) {
      if (!url.includes(m.dataset_id)) return f.getJson(url);
      return fetchJson(url, async () => new Response(null, { status: 403 }));
    }, request: async (url, opts) => {
      assert.equal(opts.redirect, "error");
      if (url === m.source_csv_url) return new Response(content, { headers: { "content-type": mime } });
      assert.equal(url, "https://www.opendata.maggioli.cloud/api/3/action/package_show?id=" + m.dataset_id);
      return Response.json({ success: true, result: catalog });
    } });
    assert.equal(f.read(filename), copy);
    return result;
  }
  const ok = await check(entry);
  assert.deepEqual(ok.confirmedCopies, [foreign]);
  assert.deepEqual(ok.failures, []);
  for (const bad of [{ private: true }, { license_id: "other" }, { id: "other" },
    { resources: [resource, resource] }, { resources: [{ ...resource, license_type: "other" }] },
    { resources: [{ ...resource, url: "https://example.org/stale" }] },
    { resources: [{ ...resource, last_modified: "2001-01-01T00:00:00" }] },
    { resources: [{ ...resource, hash: "0".repeat(32) }] }]) {
    assert.deepEqual((await check({ ...entry, ...bad })).failures, [foreign]);
  }
  assert.deepEqual((await check(entry, Buffer.alloc(csv.length))).failures, [foreign]);
  assert.deepEqual((await check(entry, csv, "text/html")).failures, [foreign]);
});

test("public copy transport retry is bounded per hop and never retries a refusal or partial body", async (t) => {
  const { createHash } = await import("node:crypto");
  const { confirmMunicipalCopy } = await import("./refresh-lamezia-opendata-series.mjs");
  const f = fixture(t);
  const local = JSON.parse(f.read(municipal[foreign][0]));
  const m = local.metadata;
  const csv = Buffer.from("year,count\r\n2025,1\r\n");
  m.resource_hash = createHash("md5").update(csv).digest("hex");
  const ckanUrl = "https://www.opendata.maggioli.cloud/api/3/action/package_show?id=" + m.dataset_id;
  const series = { id: foreign, resourceId: m.resource_id,
    detailUrl: "https://dataportal.maggioli.cloud/api/v1/mgg-od/datasets/detail/" + m.dataset_id };
  const catalog = { success: true, result: {
    id: m.dataset_id, name: m.dataset_name, organization: { name: m.organization, state: "active" },
    state: "active", private: false, license_id: m.license_id, license_title: m.license_title,
    resources: [{ id: m.resource_id, package_id: m.dataset_id, state: "active", license_type: m.license_type,
      format: "CSV", mimetype: "text/csv", size: csv.length, hash: m.resource_hash,
      last_modified: m.resource_last_modified.slice(0, 19) + ".123456",
      url: "https://www.opendata.maggioli.cloud" + new URL(m.source_csv_url).pathname }],
  } };
  const timeout = () => new DOMException("fixture timeout", "TimeoutError");
  const wrongEdition = structuredClone(catalog);
  wrongEdition.result.resources[0].hash = "0".repeat(32);
  wrongEdition.result.resources[0].last_modified = "2001-01-01T00:00:00";
  let requests = 0;
  await assert.rejects(confirmMunicipalCopy(series, local, async (url) => {
    requests += 1;
    assert.equal(url, ckanUrl);
    return Response.json(wrongEdition);
  }), (error) => {
    assert.match(error.message, /resource-checksum/);
    assert.match(error.message, /resource-version/);
    assert.doesNotMatch(error.message, /2001-01-01|0{32}/);
    return true;
  });
  assert.equal(requests, 1);
  for (const [invalid, reason] of [
    [{ ...catalog, result: { ...catalog.result, private: true } }, /catalogue-state/],
    [{ ...catalog, result: { ...catalog.result, license_id: "unknown" } }, /dataset-licence/],
    [{ ...catalog, result: { ...catalog.result, resources: {} } }, /resource-binding/],
  ]) {
    let attempts = 0;
    await assert.rejects(confirmMunicipalCopy(series, local, async (url) => {
      attempts += 1;
      assert.equal(url, ckanUrl);
      return Response.json(invalid);
    }), reason);
    assert.equal(attempts, 1);
  }
  const success = (url) => url === ckanUrl ? Response.json(catalog) :
    new Response(csv, {headers:{"content-type":"text/csv"}});
  async function check(hop, scenario, expectedCalls, expectedError) {
    const calls = new Map();
    const promise = confirmMunicipalCopy(series, local, async (url, opts) => {
      assert.ok(url === ckanUrl || url === m.source_csv_url);
      assert.equal(opts.redirect, "error");
      assert.ok(opts.signal instanceof AbortSignal);
      calls.set(url, (calls.get(url) ?? 0) + 1);
      if (url !== hop) return success(url);
      const attempt = calls.get(url);
      if (scenario === "once" && attempt === 1 || scenario === "always") throw timeout();
      if (scenario === "refusal") return new Response(null, {status:403});
      if (scenario === "rate-limit") return new Response(null, {status:429,headers:{"Retry-After":"120"}});
      if (scenario === "partial") return new Response(new ReadableStream({start(controller) {
        controller.enqueue(Uint8Array.of(1)); controller.error(timeout());
      }}), { headers: { "content-type": url === ckanUrl ? "application/json" : "text/csv" } });
      if (scenario === "network") throw new TypeError("fixture non-timeout failure");
      return success(url);
    });
    if (expectedError) await assert.rejects(promise, expectedError);
    else await promise;
    assert.equal(calls.get(hop), expectedCalls);
    if (hop === ckanUrl && expectedError) assert.ok(!calls.has(m.source_csv_url));
    if (hop === m.source_csv_url) assert.equal(calls.get(ckanUrl), 1);
  }
  for (const [hop, label] of [[ckanUrl, "CKAN catalogue"], [m.source_csv_url, "municipal CSV"]]) {
    await check(hop, "once", 2);
    await check(hop, "always", 2, new RegExp(label + ": TimeoutError"));
    await check(hop, "refusal", 1, new RegExp(label + ": Error: .*HTTP 403"));
    await check(hop, "rate-limit", 1, new RegExp(label + ": Error: .*HTTP 429"));
    await check(hop, "partial", 1, new RegExp(label + ": TimeoutError"));
    await check(hop, "network", 1, new RegExp(label + ": TypeError"));
  }
});
