import { readFile, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const GENERATED_DIR = "artifacts/lamezia-trasparente/src/data/generated";
const CACHE_DIR = "data/raw/comune-lamezia-opendata";
const AIRPORT_ID = "lamezia-air-traffic-monthly";
const LICENSE_CCBY40 = "https://w3id.org/italia/controlled-vocabulary/licences/A21_CCBY40";
const USER_AGENT = "Lamezia-Trasparente-Monitor source refresh";

const MUNICIPAL_SERIES = [
  {
    id: "lamezia-municipal-demographic-trend",
    output: "lameziaDemographicTrend.json",
    builder: "scripts/build-lamezia-demographic-trend-data.mjs",
    cacheName: "trend-demografico",
    resourceId: "634c5b42-1bd4-43bd-ac0a-6fb9ace5f3e9",
    detailUrl:
      "https://dataportal.maggioli.cloud/api/v1/mgg-od/datasets/detail/be119781-22b5-4883-ae4e-7f299546c2b7?cod-ente=188067-opendata&organizations=comune-di-lamezia-terme",
  },
  {
    id: "lamezia-foreign-residents-age-sex",
    output: "lameziaForeignResidentsAgeSex.json",
    builder: "scripts/build-lamezia-foreign-residents-data.mjs",
    cacheName: "stranieri-sesso-eta",
    resourceId: "55ffccd6-5ed9-4633-a592-53dab719620b",
    detailUrl:
      "https://dataportal.maggioli.cloud/api/v1/mgg-od/datasets/detail/fc9889e0-ea84-44b1-a95d-9c6c1fa7e115?cod-ente=188067-opendata&organizations=comune-di-lamezia-terme",
  },
  {
    id: "lamezia-families-children",
    output: "lameziaFamiliesChildren.json",
    builder: "scripts/build-lamezia-families-children-data.mjs",
    cacheName: "famiglie-per-numero-figli",
    resourceId: "c29d86df-a1ad-48f7-a702-1c74abcf2946",
    detailUrl:
      "https://dataportal.maggioli.cloud/api/v1/mgg-od/datasets/detail/bbd58e2a-af9f-41cb-bd32-f56410863eb4?cod-ente=188067-opendata&organizations=comune-di-lamezia-terme",
  },
];

// Keep failures independent, but never stage the failed lane's output or cache.
export async function refreshOpenData({
  root = REPO_ROOT,
  run = runNodeScript,
  getJson = fetchJson,
} = {}) {
  const states = {};
  const failures = [];
  try {
    run("scripts/check-lamezia-air-traffic-delta.mjs", { root });
    // A data-reuse authorization is not authorization for scheduled retrieval.
    // This job validates the published copy only; it does not contact the source.
    states[AIRPORT_ID] = "integrity_only";
    console.log(`${AIRPORT_ID}: published copy integrity verified; source not checked.`);
  } catch (error) {
    states[AIRPORT_ID] = "failed";
    failures.push(AIRPORT_ID);
    console.error(`${AIRPORT_ID}: retained snapshot integrity check failed.`, error);
  }
  for (const series of MUNICIPAL_SERIES) {
    const output = path.join(GENERATED_DIR, series.output);
    const paths = [
      output,
      path.join(CACHE_DIR, `${series.cacheName}.csv`),
      path.join(CACHE_DIR, `${series.cacheName}-detail.json`),
    ];
    try {
      await withRollback(root, paths, async () => {
        const local = await readGeneratedJson(root, series.output);
        const remote = await getJson(series.detailUrl);
        const resource = remote.resources?.find(
          (candidate) => candidate.id === series.resourceId,
        );
        if (!resource) throw new Error("Expected resource is missing from official metadata.");
        const metadata = local.metadata ?? {};
        if (remote.id !== metadata.dataset_id || resource.id !== metadata.resource_id) {
          throw new Error("Unexpected official dataset or resource identity.");
        }
        if (resource.licenseType !== LICENSE_CCBY40 ||
            remote.licenseId !== metadata.license_id ||
            remote.licenseTitle !== metadata.license_title) {
          throw new Error("The verified municipal reuse terms have changed or are unavailable.");
        }
        checkMetadataChronology(metadata, remote, resource);
        const changed =
          resource.hash !== metadata.resource_hash ||
          resource.lastModified !== metadata.resource_last_modified ||
          remote.metadataModified !== metadata.metadata_modified;
        if (!changed) {
          console.log(`${series.id}: official resource metadata unchanged; keeping the snapshot.`);
          return;
        }

        run(series.builder, { root });
        const refreshed = await readGeneratedJson(root, series.output);
        assertMunicipalOutputMatchesSource(series, refreshed.metadata ?? {}, remote, resource);
        if (refreshed.schema_version !== local.schema_version ||
            refreshed.metadata.dataset_id !== metadata.dataset_id ||
            refreshed.metadata.resource_id !== metadata.resource_id ||
            refreshed.metadata.license_id !== remote.licenseId ||
            refreshed.metadata.license_title !== remote.licenseTitle ||
            refreshed.metadata.license_type !== resource.licenseType ||
            !Number.isInteger(refreshed.metadata.rows) || refreshed.metadata.rows < metadata.rows ||
            (Number.isInteger(metadata.latest_year) && (
              !Number.isInteger(refreshed.metadata.latest_year) ||
              refreshed.metadata.latest_year < metadata.latest_year
            ))) {
          throw new Error("Rebuilt output has unverified provenance, less coverage or an unexpected schema.");
        }
      });
      states[series.id] = "checked";
    } catch (error) {
      // If rollback failed, no part of this checkout is eligible for staging.
      if (error instanceof RollbackError) throw error;
      states[series.id] = "failed";
      failures.push(series.id);
      console.error(`${series.id}: no update staged for this source.`, error);
    }
  }

  // The municipal copy is checked and reported here, but the public trend
  // card describes the independent canonical ISTAT API, not this copy.
  const { "lamezia-municipal-demographic-trend": _municipalTrend, ...publicStates } = states;
  run("scripts/build-lamezia-opendata-series-status.mjs", {
    root,
    env: { ...process.env, LAMEZIA_OPENDATA_CHECK_RESULTS: JSON.stringify(publicStates) },
  });
  return { states, failures };
}

class RollbackError extends AggregateError {}

async function withRollback(root, paths, action) {
  const snapshots = await Promise.all(paths.map(async (relativePath) => {
    const absolutePath = path.join(root, relativePath);
    try {
      return [absolutePath, await readFile(absolutePath)];
    } catch (error) {
      if (error?.code === "ENOENT") return [absolutePath, null];
      throw error;
    }
  }));
  try {
    await action();
  } catch (error) {
    const failures = [];
    for (const [absolutePath, previous] of snapshots) {
      try {
        if (previous === null) await rm(absolutePath, { force: true });
        else {
          const current = await readFile(absolutePath).catch((err) => {
            if (err?.code === "ENOENT") return null;
            throw err;
          });
          if (current === null || !previous.equals(current)) await writeFile(absolutePath, previous);
        }
      } catch (restoreError) {
        failures.push(restoreError);
      }
    }
    if (failures.length) {
      throw new RollbackError([error, ...failures], "Could not restore a failed series; publication prohibited.");
    }
    throw error;
  }
}

function checkMetadataChronology(metadata, remote, resource) {
  if (typeof resource.hash !== "string" || !resource.hash.trim()) {
    throw new Error("Official resource is missing its content identifier.");
  }
  for (const [previous, next] of [
    [metadata.resource_last_modified, resource.lastModified],
    [metadata.metadata_modified, remote.metadataModified],
  ]) {
    if (!Number.isFinite(Date.parse(next)) || Date.parse(next) < Date.parse(previous)) {
      throw new Error("Official revision time is missing or older than the retained version.");
    }
  }
}

function assertMunicipalOutputMatchesSource(
  series,
  localMetadata,
  remote,
  resource,
) {
  const mismatches = [];
  if (localMetadata.resource_hash !== resource.hash) mismatches.push("resource hash");
  if (localMetadata.resource_last_modified !== resource.lastModified) {
    mismatches.push("resource lastModified");
  }
  if (localMetadata.metadata_modified !== remote.metadataModified) {
    mismatches.push("dataset metadataModified");
  }

  if (mismatches.length > 0) {
    throw new Error(
      `${series.id}: rebuilt output does not match official source metadata (${mismatches.join(", ")}).`,
    );
  }
}

async function readGeneratedJson(root, fileName) {
  return JSON.parse(await readFile(path.join(root, GENERATED_DIR, fileName), "utf8"));
}

function runNodeScript(relativePath, { root, env = process.env }) {
  const result = spawnSync(process.execPath, [path.join(root, relativePath)], {
    cwd: root,
    env,
    timeout: 120_000,
    encoding: "utf8",
    stdio: "inherit",
  });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${relativePath} failed with exit code ${result.status}.`);
  }
}

export async function fetchJson(url, request = fetch, pause = ms => new Promise(resolve => setTimeout(resolve, ms))) {
  const read = () => request(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": USER_AGENT,
    },
    signal: AbortSignal.timeout(30_000),
  });

  let response = await read();
  if ([500, 502, 503, 504].includes(response.status) && !response.headers.has("retry-after")) {
    await response.body?.cancel();
    await pause(1500);
    response = await read();
  }
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`HTTP ${response.status} while checking ${url}`);
  }

  return response.json();
}

async function main() {
  const result = await refreshOpenData();
  const lines = Object.entries(result.states).map(([id, status]) => `- ${id}: ${status}`);
  console.log(`Open Data source checks (not deployment):\n${lines.join("\n")}`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    const { appendFile } = await import("node:fs/promises");
    await appendFile(process.env.GITHUB_STEP_SUMMARY, `### Open Data source checks (not deployment)\n\n${lines.join("\n")}\n`);
  }
  if (process.argv.includes("--workflow-report") && process.env.GITHUB_OUTPUT) {
    const { appendFile } = await import("node:fs/promises");
    await appendFile(process.env.GITHUB_OUTPUT, `failed_sources=${result.failures.length}\n`);
  } else if (result.failures.length) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
