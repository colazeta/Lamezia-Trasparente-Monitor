import { readOpenCupAfterTimeout, acquisitionSummary, openCupHttpFault, openCupTransportFault, openCupBatchStart, runOpenCupBatch } from "./pnrr/openCupRefresh.mjs";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  COMUNE_PNRR_INDEX_URL,
  OPENCUP_PROJECT_BASE_URL,
  buildOpenCupProjectUrl,
  buildPnrrVerification,
  buildAlboEvidenceArchive,
  buildStaticPnrrDataset,
  extractProjectLinks,
  findNewProjectCups,
  parseOpenCupProject,
  pnrrFetchFailureLabel,
  pnrrShouldRetryHttpStatus,
  parseMunicipalPnrrProject,
  reconcileOpenCupAcquisition,
  stableDatasetPayload,
  stableStringify,
  validateCoverageRegression,
  validateStaticPnrrDataset,
} from "./pnrr/lameziaPnrrCore.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const outputPath = path.join(
  repoRoot,
  "artifacts/lamezia-trasparente/src/data/generated/lameziaPnrrProjects.json",
);
const latestAlboPath = path.join(repoRoot, "data/public/albo/latest.json");
const deliberationArchivePath = path.join(
  repoRoot,
  "data/public/albo/delibere-archive.json",
);
const documentManifestPath = path.join(
  repoRoot,
  "data/public/albo/documents-manifest.json",
);
const reviewedDocumentAllowlistPath = path.join(
  repoRoot,
  "data/public/albo/reviewed-document-serving-allowlist.json",
);
const verifyPublic = process.argv.includes("--verify-public");
const minimumProjectCount = Number.parseInt(
  process.env.LAMEZIA_PNRR_MIN_PROJECTS ?? "10",
  10,
);
const concurrency = Number.parseInt(
  process.env.LAMEZIA_PNRR_FETCH_CONCURRENCY ?? (verifyPublic ? "1" : "5"),
  10,
);
const openCupConcurrency = Number.parseInt(
  process.env.LAMEZIA_PNRR_OPENCUP_FETCH_CONCURRENCY ?? (verifyPublic ? "1" : "3"),
  10,
);
const materializationAttemptedAt = new Date().toISOString();
const reconcileLocal = process.argv.includes("--reconcile-local");
if (process.argv.length > 3 || (process.argv.length === 3 && !reconcileLocal && !verifyPublic)) {
  throw new Error("Usage: node scripts/build-lamezia-pnrr-static-data.mjs [--reconcile-local | --verify-public]");
}

if (!Number.isInteger(minimumProjectCount) || minimumProjectCount < 1) {
  throw new Error(`Invalid LAMEZIA_PNRR_MIN_PROJECTS: ${minimumProjectCount}`);
}
if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 10) {
  throw new Error(
    `Invalid LAMEZIA_PNRR_FETCH_CONCURRENCY: ${concurrency}; expected 1-10.`,
  );
}
if (
  !Number.isInteger(openCupConcurrency) ||
  openCupConcurrency < 1 ||
  openCupConcurrency > 5
) {
  throw new Error(
    `Invalid LAMEZIA_PNRR_OPENCUP_FETCH_CONCURRENCY: ${openCupConcurrency}; expected 1-5.`,
  );
}

const [
  indexHtml,
  latestAlbo,
  deliberationArchive,
  documentManifest,
  reviewedDocumentAllowlist,
  existing,
] = await Promise.all([
  reconcileLocal ? Promise.resolve(null) : fetchText(COMUNE_PNRR_INDEX_URL),
  readJson(latestAlboPath),
  readJson(deliberationArchivePath),
  readJson(documentManifestPath),
  readJson(reviewedDocumentAllowlistPath),
  readJson(outputPath, null),
]);

// Reconcile publication policy independently of remote acquisition. Keep the
// original materialisation clock: a local repair is not a fresh source fetch.
if (reconcileLocal) {
  if (!existing) throw new Error("Local reconciliation requires an existing feed.");
  const alboEvidence = buildAlboEvidenceArchive({
    currentSources: [deliberationArchive, latestAlbo],
    existingEvidence: existing.albo_evidence,
    officialProjectCups: existing.projects.map((project) => project.cup).filter(Boolean),
    documentManifest,
    reviewedDocumentAllowlist,
  });
  const candidate = buildStaticPnrrDataset({
    projects: existing.projects,
    alboEvidence,
    materializedAt: existing.metadata.materialized_at,
    alboSnapshotGeneratedAt: latestAlbo.generated_at ?? null,
  });
  validateStaticPnrrDataset(candidate, { minimumProjects: minimumProjectCount });
  validateCoverageRegression(candidate, existing);

  await writeFile(outputPath, `${JSON.stringify(candidate, null, 2)}\n`, "utf8");
  console.log("Reconciled local PNRR evidence; source acquisition timestamps were preserved.");
  process.exit(0);
}

const links = extractProjectLinks(indexHtml);
if (links.length < minimumProjectCount) {
  throw new Error(
    `Municipal PNRR index exposed ${links.length} project links; expected at least ${minimumProjectCount}. Previous output was not changed.`,
  );
}

const municipalProjects = await mapWithConcurrency(
  links,
  concurrency,
  async (link) => {
    const html = await fetchText(link.source_url);
    return parseMunicipalPnrrProject({
      sourceId: link.source_id,
      sourceUrl: link.source_url,
      html,
    });
  },
);

const existingProjectByCup = new Map(
  (existing?.projects ?? [])
    .filter((project) => project.cup)
    .map((project) => [project.cup, project]),
);
const newCups = findNewProjectCups(municipalProjects, existing?.projects ?? []);
console.log(
  newCups.length > 0
    ? `Detected ${newCups.length} new municipal CUP${newCups.length === 1 ? "" : "s"}: ${newCups.join(", ")}. OpenCUP acquisition starts in this run.`
    : "No new municipal CUP detected; existing OpenCUP records will be refreshed.",
);
const openCupWarnings = [];
function retainedProject(project) {
  if (!project.cup) return { ...project, opencup: null, opencup_acquisition: null };
  const previousProject = existingProjectByCup.get(project.cup) ?? null;
  return {
    ...project,
    ...reconcileOpenCupAcquisition({
      fetchedOpenCup: null,
      previousOpenCup: previousProject?.opencup ?? null,
      previousAcquisition: previousProject?.opencup_acquisition ?? legacyOpenCupAcquisition(previousProject, existing),
      attemptedAt: materializationAttemptedAt,
    }),
  };
}
const batch = await runOpenCupBatch(
  municipalProjects,
  openCupConcurrency,
  async (project, guard) => {
    const previousProject = existingProjectByCup.get(project.cup) ?? null;
    const previousOpenCup = previousProject?.opencup ?? null;
    const previousAcquisition = previousProject?.opencup_acquisition ?? legacyOpenCupAcquisition(previousProject, existing);
    const sourceUrl = buildOpenCupProjectUrl(project.cup);
    try {
      const html = await fetchText(sourceUrl, guard);
      const fetchedOpenCup = parseOpenCupProject({ cup: project.cup, sourceUrl, html });
      return { project: {
        ...project,
        ...reconcileOpenCupAcquisition({ fetchedOpenCup, previousOpenCup, previousAcquisition, attemptedAt: materializationAttemptedAt }),
      }, originFault: null };
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      openCupWarnings.push(
        `${project.cup}: ${detail}; ${previousOpenCup ? "retained previous OpenCUP record and marked it stale" : "marked OpenCUP acquisition pending for automatic retry"}`,
      );
      return { project: retainedProject(project), originFault: error?.openCupOriginFault ?? null };
    }
  },
  retainedProject,
  { start: openCupBatchStart(materializationAttemptedAt), priorityCups: newCups },
);
const projects = batch.projects;
const batchSummary = `OpenCUP batch: ${batch.attempted} project acquisitions started, ${batch.deferred} deferred without a request${batch.stopReason ? `; batch stopped (${batch.stopReason})` : ""}.`;
console.log(batchSummary);

for (const warning of openCupWarnings) {
  console.warn(`OpenCUP enrichment warning: ${warning}`);
}

const officialProjectCups = projects
  .map((project) => project.cup)
  .filter(Boolean);
const alboEvidence = buildAlboEvidenceArchive({
  currentSources: [deliberationArchive, latestAlbo],
  existingEvidence: existing?.albo_evidence ?? [],
  officialProjectCups,
  documentManifest,
  reviewedDocumentAllowlist,
});
const candidate = buildStaticPnrrDataset({
  projects,
  alboEvidence,
  materializedAt: materializationAttemptedAt,
  alboSnapshotGeneratedAt: latestAlbo.generated_at ?? null,
});
validateStaticPnrrDataset(candidate, { minimumProjects: minimumProjectCount });
validateCoverageRegression(candidate, existing);

// On-demand receipt only. Never replace either dataset or update a verification
// date from a local rebuild, an incomplete acquisition or an older edition.
if (verifyPublic) {
  const snapshot = await readJson(path.join(repoRoot, "data/public/canonical/civic-snapshot.json"));
  const receipt = buildPnrrVerification(candidate, snapshot.pnrr, new Date().toISOString());
  const receiptPath = path.join(path.dirname(outputPath), "lameziaPnrrVerification.json");
  await writeFile(receiptPath, `${JSON.stringify(receipt, null, 2)}\n`, "utf8");
  console.log(`Verified ${receipt.projects} municipal projects and ${receipt.openCup} OpenCUP records against the published edition.`);
  process.exit(0);
}

// Emit evidence for this live attempt even when the versioned payload is stable.
// Both the local reconciliation and verification-only branches have returned.
if (process.env.GITHUB_OUTPUT) {
  const { complete, summary } = acquisitionSummary(candidate.coverage);
  await appendFile(process.env.GITHUB_OUTPUT, "opencup_complete=" + complete + "\n");
  if (process.env.GITHUB_STEP_SUMMARY)
    await appendFile(process.env.GITHUB_STEP_SUMMARY, summary + "\n" + batchSummary + "\n");
}

if (
  existing &&
  stableStringify(stableDatasetPayload(existing)) ===
    stableStringify(stableDatasetPayload(candidate))
) {
  console.log(
    `PNRR static feed already matches ${links.length} official municipal project pages, ${candidate.coverage.projects_with_opencup_fresh} fresh OpenCUP records, ${candidate.coverage.projects_with_opencup_stale} stale records, ${candidate.coverage.projects_pending_opencup} pending acquisitions and ${alboEvidence.length} retained Albo evidence records.`,
  );
  process.exit(0);
}

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(candidate, null, 2)}\n`, "utf8");
console.log(
  `Wrote ${candidate.coverage.projects} projects, ${candidate.coverage.projects_with_opencup_fresh} fresh OpenCUP records, ${candidate.coverage.projects_with_opencup_stale} stale records, ${candidate.coverage.projects_pending_opencup} pending acquisitions and ${candidate.coverage.albo_evidence} Albo evidence records to ${path.relative(repoRoot, outputPath)}.`,
);

function legacyOpenCupAcquisition(previousProject, previousDataset) {
  if (!previousProject?.opencup) return null;
  const acquiredAt = previousDataset?.metadata?.materialized_at;
  if (!acquiredAt) return null;
  return {
    status: "fresh",
    acquired_at: acquiredAt,
    status_observed_at: acquiredAt,
    fallback_used: false,
  };
}

async function fetchText(url, openCupGuard = null) {
  let lastError, lastOriginFault = null;
  const openCup = url.startsWith(OPENCUP_PROJECT_BASE_URL + "/");
  function requireRequest() {
    if (openCup && openCupGuard && !openCupGuard.mayRequest()) {
      const error = new Error("OpenCUP: additional request suppressed after batch rate limit");
      error.openCupOriginFault = "rate-limit";
      throw error;
    }
  }
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    requireRequest();
    try {
      const response = await fetch(url, {
        headers: {
          Accept: "text/html,application/xhtml+xml",
          "User-Agent":
            "Lamezia-Trasparente-Monitor pnrr-static-feed/1.0 (+https://github.com/colazeta/Lamezia-Trasparente-Monitor)",
        },
        signal: AbortSignal.timeout(30_000),
      });
      if (response.status === 429) {
        if (openCup) {
          // Announce the rate limit before awaiting body disposal so other
          // admitted projects cannot start an additional request in the meantime.
          openCupGuard?.noteRateLimit();
          await response.body?.cancel().catch(() => undefined);
          lastError = "HTTP 429";
          lastOriginFault = "rate-limit";
          break;
        }
        // Avoid retrying three times within a second during a rate limit.
        // Leave long pauses to the next scheduled check.
        const retryAfter = response.headers.get("Retry-After");
        const delay = !retryAfter ? 30_000 * attempt
          : /^\d+$/.test(retryAfter) ? Number(retryAfter) * 1000
          : Date.parse(retryAfter) - Date.now();
        await response.body?.cancel();
        lastError = "HTTP 429";
        if (attempt === 3 || delay > 60_000 || !Number.isFinite(delay)) break;
        await new Promise((resolve) => setTimeout(resolve, Math.max(delay, 1_000)));
        continue;
      }
      if (!response.ok) {
        await response.body?.cancel().catch(() => undefined);
        lastError = `HTTP ${response.status}`;
        lastOriginFault = openCup ? openCupHttpFault(response.status) : null;
        if (!pnrrShouldRetryHttpStatus(response.status)) break;
        if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
        continue;
      }
      return await response.text();
    } catch (error) {
      if (attempt === 1 && error?.cause?.code === "UND_ERR_CONNECT_TIMEOUT" &&
          openCup) {
        requireRequest();
        try { return await readOpenCupAfterTimeout(url); }
        catch (recoveryError) {
          if (recoveryError?.openCupOriginFault === "rate-limit") openCupGuard?.noteRateLimit();
          throw recoveryError;
        }
      }
      lastError = pnrrFetchFailureLabel(error);
      lastOriginFault = openCup ? openCupTransportFault(error) : null;
      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
      }
    }
  }
  const error = new Error(`Unable to fetch ${url}: ${lastError ?? "unclassified fetch failure"}`);
  if (lastOriginFault) error.openCupOriginFault = lastOriginFault;
  throw error;
}

async function readJson(filePath, fallback) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if (error?.code === "ENOENT" && arguments.length > 1) return fallback;
    throw error;
  }
}

async function mapWithConcurrency(items, limit, mapper) {
  const results = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await mapper(items[index], index);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => worker()),
  );
  return results;
}
