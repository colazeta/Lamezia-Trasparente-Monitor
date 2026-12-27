import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { origin, project } from "./production-site.mjs";

const publicDir = "artifacts/lamezia-trasparente/public/";
const read = path => readFileSync(path, "utf8");
const urls = [...read(publicDir + "sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/gs)];
assert.ok(urls.length);
for (const [, url] of urls) assert.equal(new URL(url).origin, origin);
assert.deepEqual(read(publicDir + "robots.txt").match(/^Sitemap:.*$/gmi), ["Sitemap: " + origin + "/sitemap.xml"]);

const result = spawnSync("git", ["grep", "-ilF", "-e", "lameziatrasparente" + ".it",
  "--", "*.ts", "*.tsx", "*.js", "*.jsx", "*.mts", "*.mjs", "*.cjs", "*.py", "*.sh",
  "*.json", "*.jsonl", "*.html", "*.xml", "*.txt", "*.csv", "*.toml", "*.yml", "*.yaml",
  "*.webmanifest", "*.css", "*.sql", "*.geojson", "*.rdf", "*.ttl", "*.mdx", "*.env*", "**/_redirects",
], { encoding: "utf8" });
if (result.status !== 1) throw result.error ?? new Error("Check obsolete domain in:\n" + result.stdout + result.stderr);

if (process.argv.includes("--env")) {
  console.log("PUBLIC_SITE_URL=" + origin);
  console.log("CLOUDFLARE_PROJECT_NAME=" + project);
}
