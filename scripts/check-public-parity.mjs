import { execFileSync } from "node:child_process";
import { isDeepStrictEqual } from "node:util";
import { fetchSite, origin } from "./production-site.mjs";

const snapshot = "data/public/canonical/civic-snapshot.json";
const web = "artifacts/lamezia-trasparente/public/";
const repository = "colazeta/Lamezia-Trasparente-Monitor";

// Only declared public files. Vite projects both PNRR aliases from the same snapshot.
export const targets = [
  ...["robots.txt", "sitemap.xml", "data/home/mappe.json", "data/mobilita/orari.json",
    "data/elezioni/2025/v01/manifesto.json"].map(path => ({ path, source: web + path })),
  { path: snapshot, source: snapshot },
  ...["data/public/canonical/pnrr.json", "data/curated/pnrr/lamezia-pnrr-projects.json"]
    .map(path => ({ path, source: snapshot, field: "pnrr" })),
];

function normalized(text) {
  return text.replace(/\r\n/g, "\n").replace(/\n$/, "");
}

async function read(path, request) {
  const response = await fetchSite(new URL("/" + path, origin), {
    signal: AbortSignal.timeout(20000), headers: { "Cache-Control": "no-cache" },
  }, request);
  if (response.status !== 200) throw new Error("HTTP " + response.status);
  const type = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const allowed = path.endsWith(".json") ? ["application/json"]
    : path.endsWith(".xml") ? ["application/xml", "text/xml"] : ["text/plain"];
  if (!allowed.includes(type)) throw new Error("unexpected media type");
  const body = await response.text();
  if (!path.endsWith(".json")) return normalized(body);
  try { return JSON.parse(body); } catch { throw new Error("invalid JSON"); }
}

async function revision(request) {
  const marker = await read("deploy-provenance.json", request);
  if (marker?.repository !== repository || marker.publicUrl !== origin ||
      !/^[0-9a-f]{40}$/.test(marker.commitSha)) throw new Error("invalid deployment marker");
  return marker.commitSha;
}

export async function audit(request = fetch, git = (...args) =>
  execFileSync("git", args, { cwd: new URL("../", import.meta.url), encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] })) {
  const sha = await revision(request);
  if (git("rev-parse", "--verify", sha + "^{commit}").trim() !== sha)
    throw new Error("missing deployed commit");
  const checks = [];
  for (const { path, source, field } of targets) {
    try {
      const file = git("show", sha + ":" + source);
      const value = source.endsWith(".json") ? JSON.parse(file) : normalized(file);
      const expected = field ? value[field] : value;
      if (expected == null) throw new Error("missing projection");
      const actual = await read(path, request);
      checks.push({ path, status: isDeepStrictEqual(actual, expected) ? "match" : "different" });
    } catch (error) {
      checks.push({ path, status: "unverified", reason: error instanceof SyntaxError
        ? "invalid local JSON" : error.message.split("\n")[0] });
    }
  }
  const end = await revision(request);
  if (sha !== end) return { sha, end, status: "deployment changed", checks: [] };
  return { sha, status: checks.every(c => c.status === "match") ? "match" : "review", checks };
}

if (import.meta.main) {
  try {
    const report = await audit();
    console.log(JSON.stringify(report, null, 2));
    if (report.status !== "match") process.exitCode = 1;
  } catch (error) {
    console.error("Parity unverified:", error.message.split("\n")[0]);
    process.exitCode = 1;
  }
}
