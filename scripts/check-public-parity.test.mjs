import test from "node:test";
import assert from "node:assert/strict";
import { audit, targets } from "./check-public-parity.mjs";
import { origin } from "./production-site.mjs";

const sha = "a".repeat(40);
const civic = { pnrr: { projects: [1, 2], total: 2 } };
const files = new Map(targets.map(({ source, path }) =>
  [sha + ":" + source, path.endsWith(".json") ? JSON.stringify(civic) : "source\n"]));

function run(override = () => undefined) {
  let markers = 0;
  return audit(url => {
    const path = url.pathname.slice(1);
    if (path === "deploy-provenance.json") {
      return Response.json({ repository: "colazeta/Lamezia-Trasparente-Monitor",
        publicUrl: origin, commitSha: override(path, ++markers) ?? sha });
    }
    const custom = override(path);
    if (custom) return custom;
    if (path.endsWith("pnrr.json") || path.endsWith("projects.json"))
      return Response.json({ total: 2, projects: [1, 2] });
    if (path.endsWith(".json")) return Response.json(civic);
    return new Response("source", { headers: {
      "Content-Type": path.endsWith(".xml") ? "application/xml" : "text/plain" } });
  }, (command, arg) => command === "rev-parse" ? sha : files.get(arg));
}

test("both projections, reordered keys and optional final newline", async () => {
  const result = await run();
  assert.equal(result.status, "match");
  assert.equal(result.checks.length, 8);
});

test("SPA fallback, invalid JSON and unavailable files are not successful comparisons", async () => {
  const result = await run(path => ({
    "robots.txt": new Response("source", { headers: { "content-type": "text/html" } }),
    "sitemap.xml": new Response(null, { status: 503 }),
    "data/home/mappe.json": new Response("{", { headers: { "content-type": "application/json" } }),
  })[path]);
  assert.equal(result.status, "review");
  assert.deepEqual(result.checks.filter(c => c.status === "unverified").map(c => c.reason),
    ["unexpected media type", "HTTP 503", "invalid JSON"]);
});

test("lost records on one alias are visible even if the total is unchanged", async () => {
  const result = await run(path => path.endsWith("projects.json")
    ? Response.json({ total: 2, projects: [1] }) : undefined);
  assert.equal(result.status, "review");
  assert.equal(result.checks.filter(c => c.status === "different").length, 1);
});

test("discards mixed revisions and rejects invalid markers", async () => {
  const result = await run((_, count) => count === 2 ? "b".repeat(40) : undefined);
  assert.equal(result.status, "deployment changed");
  assert.deepEqual(result.checks, []);
  await assert.rejects(run(() => "main"), /invalid deployment marker/);
});
