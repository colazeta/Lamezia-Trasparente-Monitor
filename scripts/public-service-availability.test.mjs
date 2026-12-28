import assert from "node:assert/strict";
import test from "node:test";
import { origin } from "./production-site.mjs";
import worker from "../artifacts/lamezia-trasparente/public/_worker.js";

// Synthetic paths keep the test valid when a real service becomes available.
const query = "?q=private-search-term";
const paths = [
  "/api/unconfigured",
  "/feeds/unconfigured.xml",
  "/api/feeds/unconfigured.xml",
];

for (const path of paths) {
  test(`Static service fallback for ${path}`, async () => {
    const feed = path.endsWith(".xml");
    const mime = feed ? "application/xml" : "application/json";
    for (const method of ["GET", "HEAD"]) {
      const request = new Request(origin + path + query, { method });
      const response = await worker.fetch(request, {});
      assert.equal(response.status, 503);
      assert.equal(response.headers.get("content-type")?.split(";")[0], mime);
      assert.equal(response.headers.get("cache-control"), "no-store");
      assert.match(response.headers.get("retry-after") ?? "", /^[1-9]\d*$/);
      assert.equal(response.headers.get("x-content-type-options"), "nosniff");
      if (method === "HEAD") {
        assert.equal(response.body, null);
        continue;
      }

      const text = await response.text();
      assert.doesNotMatch(text, /private-search-term/);
      if (feed) {
        assert.match(text, /<status>source-unavailable<\/status>/);
      } else {
        const payload = JSON.parse(text);
        assert.equal(payload.status, "source-unavailable");
        assert.equal(payload.scope, "static-frontend");
        assert.equal(payload.path, path);
      }
    }
  });
}

test("An unconfigured council archive returns no generic error body", async () => {
  for (const method of ["GET", "HEAD"]) {
    const request = new Request(origin + "/api/archivio-sedute", { method });
    const response = await worker.fetch(request, {});
    assert.equal(response.status, 503);
    assert.equal(response.body, null);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.match(response.headers.get("x-robots-tag") ?? "", /\bnoindex\b/);
  }
});
