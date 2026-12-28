import assert from "node:assert/strict";
import test from "node:test";
import { origin, fetchSite } from "./production-site.mjs";

test("production accepts a local redirect and preserves HEAD", async () => {
  const calls = [];
  await fetchSite(origin, { method: "HEAD" }, async (url, opts) => {
    assert.equal(opts.redirect, "manual");
    assert.equal(opts.method, "HEAD");
    calls.push(url.pathname);
    return calls.length === 1 ? new Response(null, {status: 301, headers: {location: "/ok/"}}) : new Response();
  });
  assert.deepEqual(calls, ["/", "/ok/"]);
});

test("rejects a foreign hop before sending a request", async () => {
  let calls = 0;
  await assert.rejects(fetchSite(origin, {}, async () => {
    calls++;
    return Response.redirect("https://example.org/");
  }), /blocked/);
  assert.equal(calls, 1);
});
