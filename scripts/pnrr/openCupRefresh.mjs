import { get } from "node:https";
import { OPENCUP_PROJECT_BASE_URL, pnrrFetchFailureLabel } from "./lameziaPnrrCore.mjs";

// A fetch body deadline cannot extend Undici's shorter connection deadline.
// Give only a connection timeout one more chance on the same official URL.
// No redirects, proxies, authentication, TLS overrides or retries on refusals.
export function readOpenCupAfterTimeout(url, request = get) {
  const prefix = OPENCUP_PROJECT_BASE_URL + "/";
  if (!url.startsWith(prefix) || !/^[A-Z]\d{2}[A-Z]\d{11}$/.test(url.slice(prefix.length)))
    throw new Error("Invalid OpenCUP project URL");
  return new Promise((resolve, reject) => {
    const fail = error => reject(new Error(pnrrFetchFailureLabel(error)));
    const req = request(url, {
      signal: AbortSignal.timeout(25000),
      headers: {
        Accept: "text/html,application/xhtml+xml",
        "User-Agent": "Lamezia-Trasparente-Monitor pnrr-static-feed/1.0 (+https://github.com/colazeta/Lamezia-Trasparente-Monitor)",
      },
    }, response => {
      response.on("error", fail);
      if (response.statusCode !== 200 || !/^(?:text\/html|application\/xhtml\+xml)\b/i.test(response.headers["content-type"] ?? "")) {
        reject(new Error("OpenCUP: unexpected response (HTTP " + response.statusCode + ")"));
        response.destroy();
        return;
      }
      const chunks = [];
      let bytes = 0;
      response.on("data", chunk => {
        bytes += chunk.length;
        if (bytes > 4 * 1024 * 1024) {
          reject(new Error("OpenCUP: oversized project page"));
          response.destroy();
        } else chunks.push(chunk);
      });
      response.on("end", () => {
        if (!response.complete) reject(new Error("OpenCUP: incomplete project page"));
        else resolve(Buffer.concat(chunks).toString("utf8"));
      });
    });
    req.on("error", fail);
  });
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
