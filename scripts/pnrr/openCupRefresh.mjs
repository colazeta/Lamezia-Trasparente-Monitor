import { get } from "node:https";
import { OPENCUP_PROJECT_BASE_URL, pnrrFetchFailureLabel } from "./lameziaPnrrCore.mjs";

// Only fixed categories are exposed to the batch controller; a missing CUP,
// unexpected project HTML or other resource-specific failure is not an origin fault.
export function openCupHttpFault(status) {
  if (status === 429) return "rate-limit";
  if (status === 403) return "access-denied";
  if (status === 408 || (status >= 500 && status <= 599)) return "server-unavailable";
  return null;
}

export function openCupTransportFault(error) {
  return error?.name === "TimeoutError" || error?.name === "AbortError" ||
    pnrrFetchFailureLabel(error) !== "unclassified fetch failure" ? "transport" : null;
}

// A fetch body deadline cannot extend Undici's shorter connection deadline.
// Give only a connection timeout one more chance on the same official URL.
// No redirects, proxies, authentication, TLS overrides or retries on refusals.
export function readOpenCupAfterTimeout(url, request = get, deadline = () => AbortSignal.timeout(25000)) {
  const prefix = OPENCUP_PROJECT_BASE_URL + "/";
  if (!url.startsWith(prefix) || !/^[A-Z]\d{2}[A-Z]\d{11}$/.test(url.slice(prefix.length)))
    throw new Error("Invalid OpenCUP project URL");
  return new Promise((resolve, reject) => {
    const signal = deadline();
    const recoveryFailure = (detail, fault = null) => {
      const error = new Error("OpenCUP: initial connection timeout (UND_ERR_CONNECT_TIMEOUT); recovery " + detail);
      if (fault) error.openCupOriginFault = fault;
      reject(error);
    };
    const fail = error => recoveryFailure(
      signal.aborted && signal.reason?.name === "TimeoutError"
        ? "deadline elapsed" : pnrrFetchFailureLabel(error),
      // Even if the recovery abort is unclassified, the preceding real
      // connection timeout is still evidence of a transport failure.
      "transport",
    );
    const req = request(url, {
      signal,
      headers: {
        Accept: "text/html,application/xhtml+xml",
        "User-Agent": "Lamezia-Trasparente-Monitor pnrr-static-feed/1.0 (+https://github.com/colazeta/Lamezia-Trasparente-Monitor)",
      },
    }, response => {
      response.on("error", fail);
      if (response.statusCode !== 200 || !/^(?:text\/html|application\/xhtml\+xml)\b/i.test(response.headers["content-type"] ?? "")) {
        recoveryFailure("unexpected response (HTTP " + response.statusCode + ")", openCupHttpFault(response.statusCode));
        response.destroy();
        return;
      }
      const chunks = [];
      let bytes = 0;
      response.on("data", chunk => {
        bytes += chunk.length;
        if (bytes > 4 * 1024 * 1024) {
          recoveryFailure("oversized project page");
          response.destroy();
        } else chunks.push(chunk);
      });
      response.on("end", () => {
        if (!response.complete) recoveryFailure("incomplete project page");
        else resolve(Buffer.concat(chunks).toString("utf8"));
      });
    });
    req.on("error", fail);
  });
}

const ORIGIN_FAILURE_THRESHOLD = 3;
const ORIGIN_FAULTS = new Set(["transport", "access-denied", "server-unavailable"]);
const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

// Rotate the initial sample across the existing six-hour cadence. This is
// deterministic without new persistent state or schedule changes.
export function openCupBatchStart(at) {
  const time = Date.parse(at);
  if (!Number.isFinite(time) || time < 0) throw new Error("Invalid OpenCUP batch time");
  return Math.floor(time / SIX_HOURS_MS) * ORIGIN_FAILURE_THRESHOLD;
}

// Keep independent project failures and successful results separate. Admit no
// more than the remaining consecutive-failure budget before learning the
// result of a wave. A rate limit stops further admissions immediately after
// already-started work settles. Deferred items never get an individual request.
export async function runOpenCupBatch(items, concurrency, acquire, retain, {start = 0, priorityCups = []} = {}) {
  if (!Number.isInteger(concurrency) || concurrency < 1) throw new Error("Invalid OpenCUP batch concurrency");
  const projects = new Array(items.length);
  const work = [];
  for (const [index, item] of items.entries()) {
    if (item.cup) work.push({ index, item });
    else projects[index] = retain(item);
  }
  if (!Number.isSafeInteger(start) || start < 0) throw new Error("Invalid OpenCUP batch start");
  if (work.length > 0) work.push(...work.splice(0, start % work.length));
  // One new CUP gets first admission, but the remaining sample rotates so
  // repeatedly failing new pages cannot starve the rest of the register.
  const priority = new Set(priorityCups);
  const firstNew = work.findIndex(({item}) => priority.has(item.cup));
  if (firstNew > 0) work.unshift(...work.splice(firstNew, 1));
  let cursor = 0, lastFault = null, stopReason = null, rateLimited = false;
  const guard = { mayRequest: () => !rateLimited, noteRateLimit: () => { rateLimited = true; } };
  const failedCups = new Set();
  while (cursor < work.length && stopReason === null) {
    const size = Math.min(concurrency, ORIGIN_FAILURE_THRESHOLD - failedCups.size);
    const wave = work.slice(cursor, cursor + size);
    cursor += wave.length;
    const settled = await Promise.all(wave.map(async ({ index, item }) => ({ index, item, result: await acquire(item, guard) })));
    if (rateLimited) stopReason = "rate-limit";
    for (const { index, item, result } of settled) {
      projects[index] = result.project;
      if (result.originFault === "rate-limit") {
        stopReason = "rate-limit";
      } else if (ORIGIN_FAULTS.has(result.originFault)) {
        if (result.originFault !== lastFault) failedCups.clear();
        lastFault = result.originFault;
        failedCups.add(String(item.cup).toUpperCase());
        if (failedCups.size >= ORIGIN_FAILURE_THRESHOLD && stopReason === null) stopReason = lastFault;
      } else {
        failedCups.clear();
        lastFault = null;
      }
    }
  }
  for (const { index, item } of work.slice(cursor)) projects[index] = retain(item);
  return { projects, attempted: cursor, deferred: work.length - cursor, stopReason };
}

export function acquisitionSummary(coverage) {
  const { projects_with_cup: total, projects_with_opencup_fresh: fresh,
    projects_with_opencup_stale: stale, projects_pending_opencup: pending } = coverage;
  if (![total, fresh, stale, pending].every(n => Number.isSafeInteger(n) && n >= 0)
    || total === 0 || fresh + stale + pending !== total)
    throw new Error("Invalid OpenCUP acquisition counts");
  return { complete: fresh === total,
    summary: "OpenCUP: " + fresh + "/" + total + " aggiornate, " + stale + " conservate, " + pending + " in attesa." };
}
