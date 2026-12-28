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

const workflow = read(".github/workflows/cloudflare-pages-deploy.yml");
assert.match(workflow, /node scripts\/check-production-site\.mjs --env >> "\$GITHUB_ENV"/);
assert.doesNotMatch(workflow, /(?:vars|inputs)\.(?:public_site_url|public_url|cloudflare_project_name|project_name)\b/i);
assert.match(workflow, /--project-name "\$CLOUDFLARE_PROJECT_NAME"/);
assert.match(workflow, /--url "\$PUBLIC_SITE_URL"/);

// Existing XML namespaces and JSON schema IDs are stable protocol identifiers.
// Strip at most one exact declaration per file, never allow the whole file.
const retired = "lameziatrasparente" + ".it";
const schema = "https://" + retired + "/schema/ltceds/public-event/1.0-draft.1/schema.json";
const identifiers = new Map([
  ["artifacts/api-server/src/lib/feeds.ts", 'xmlns:lt="https://' + retired + '/ns/public-act/1.0"'],
  ["artifacts/api-server/src/lib/publicCrimeOpenapi.ts", 'const LTCEDS_SCHEMA_ID =\n  "' + schema + '";'],
  ["data/legalita/ltceds/monitor-event-1.0.schema.json", '"$id": "https://' + retired + '/schemas/lt-crime-monitor/1.0"'],
  ["data/legalita/ltceds/public-event-1.0-draft.1.schema.json", '"$id": "' + schema + '"'],
]);

const result = spawnSync("git", ["grep", "-zilF", "-e", retired,
  "--", "*.ts", "*.tsx", "*.js", "*.jsx", "*.mts", "*.mjs", "*.cjs", "*.py", "*.sh",
  "*.json", "*.jsonl", "*.html", "*.xml", "*.txt", "*.csv", "*.toml", "*.yml", "*.yaml",
  "*.webmanifest", "*.css", "*.sql", "*.geojson", "*.rdf", "*.ttl", "*.mdx", "*.env*", "**/_redirects",
], { encoding: "utf8" });
if (![0, 1].includes(result.status)) throw result.error ?? new Error(result.stderr);
const invalid = result.stdout.split("\0").filter(Boolean).filter(path => {
  const declaration = identifiers.get(path);
  return !declaration || read(path).replace(declaration, "").toLowerCase().includes(retired);
});
assert.deepEqual(invalid, [], "Obsolete production domain in " + invalid.join(", "));

if (process.argv.includes("--env")) {
  console.log("PUBLIC_SITE_URL=" + origin);
  console.log("CLOUDFLARE_PROJECT_NAME=" + project);
}
