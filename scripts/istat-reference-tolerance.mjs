#!/usr/bin/env node
/**
 * The ISTAT population reference is annual and the service is often slow.
 * One unanswered check keeps the published copy and is a warning. The run
 * fails only when no check on main has been confirmed for several days.
 */
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

export const WORKFLOW = "lamezia-opendata-series.yml";
export const CONFIRMED_STEP = "Confirm the ISTAT population reference";
export const TOLERATED_DAYS = 7;
const DAY_MS = 86_400_000;

/** Runs older than the marker step were red whenever ISTAT did not answer. */
export function confirmsIstat(run, steps) {
  const marker = steps.find((step) => step.name === CONFIRMED_STEP);
  return marker ? marker.conclusion === "success" : run.conclusion === "success";
}

/** Most recent run on main, within the window, that read the ISTAT source. */
export async function lastConfirmedRun({ request, now, currentRunId }) {
  const oldest = now - TOLERATED_DAYS * DAY_MS;
  const listing = await request(
    `/actions/workflows/${WORKFLOW}/runs?branch=main&status=completed&per_page=50`,
  );
  if (!Array.isArray(listing?.workflow_runs)) throw new Error("Unexpected run listing");
  const recent = listing.workflow_runs
    .filter((run) => run.event !== "pull_request" && String(run.id) !== String(currentRunId))
    .filter((run) => Date.parse(run.created_at) >= oldest)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  for (const run of recent) {
    const { jobs } = await request(`/actions/runs/${run.id}/jobs`);
    if (!Array.isArray(jobs)) throw new Error("Unexpected job listing");
    if (confirmsIstat(run, jobs.flatMap((job) => job.steps ?? []))) return run;
  }
  return null;
}

async function main() {
  const { GH_TOKEN, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
  if (!GH_TOKEN || !GITHUB_REPOSITORY) throw new Error("GitHub token and repository required");
  const request = async (path) => {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}${path}`, {
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${GH_TOKEN}` },
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
    return response.json();
  };
  const run = await lastConfirmedRun({ request, now: Date.now(), currentRunId: GITHUB_RUN_ID });
  if (!run) {
    console.error(`::error::ISTAT reference not confirmed for ${TOLERATED_DAYS} days. The published copy was retained.`);
    process.exitCode = 1;
    return;
  }
  console.log(`::warning::ISTAT did not answer. Published copy retained; last confirmed check ${run.created_at.slice(0, 10)}.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`::error::ISTAT tolerance could not be verified: ${error.message}`);
    process.exitCode = 1;
  });
}
