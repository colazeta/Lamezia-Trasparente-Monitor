// Invoked by the Python acceptance test with ephemeral keys and synthetic bytes.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "../artifacts/lamezia-trasparente/public/_worker.js";

const [publicKey, synthetic, first, withdrawn] = JSON.parse(
  readFileSync(0, "utf8"),
);
let current = first;
const env = {
  SEDUTE_VERIFY_KEY: publicKey,
  SEDUTE: {
    get: async (id) => {
      assert.equal(id, "current");
      return current;
    },
  },
};
const path = "https://example.invalid/api/archivio-sedute";
async function get(status, method = "GET", config = env, url = path) {
  const response = await worker.fetch(new Request(url, { method }), config);
  assert.equal(response.status, status);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.match(response.headers.get("x-robots-tag"), /noindex/);
  const text = await response.text();
  assert.doesNotMatch(
    text,
    /LT_PRIVATE_CANARY_92751|example\.invalid|signature|digest|sha256|\.txt|email/i,
  );
  if (status !== 200 || method === "HEAD") assert.equal(text, "");
  return text;
}
await get(503, "GET", {});
await get(503, "GET", env, path + "?q=prova");
await get(405, "POST");
await get(200, "HEAD");
assert.equal(JSON.parse(await get(200)).items.length, 1);
current = synthetic;
await get(503);
current = first.replace("SINTETICO", "alterato");
await get(503);
current = null;
await get(503);
current = withdrawn;
assert.deepEqual(JSON.parse(await get(200)).items, []);
const realNow = Date.now;
Date.now = () => realNow() + 86401_000;
await get(503);
Date.now = realNow;

// Even a signed but structurally invalid edition must be refused.
const testKey = await crypto.subtle.generateKey("Ed25519", true, [
  "sign",
  "verify",
]);
env.SEDUTE_VERIFY_KEY = Buffer.from(
  await crypto.subtle.exportKey("raw", testKey.publicKey),
).toString("base64");
const valid = JSON.parse(JSON.parse(first).payload);
for (const altered of [
  { original: "SINTETICO" },
  { related: ["unknown"] },
  { kind: "vote", person: "Test" },
  { text: "alpha@example.invalid" },
]) {
  const payload = JSON.stringify({
    ...valid,
    items: [{ ...valid.items[0], ...altered }],
  });
  const signature = await crypto.subtle.sign(
    "Ed25519",
    testKey.privateKey,
    Buffer.from("LT-edition-v1\x00" + payload),
  );
  current = JSON.stringify({
    payload,
    signature: Buffer.from(signature).toString("base64"),
  });
  await get(503);
}
const shell = await worker.fetch(
  new Request("https://example.invalid/archivio-sedute"),
  {
    ASSETS: { fetch: async (req) => new Response(new URL(req.url).pathname) },
  },
);
assert.equal(await shell.text(), "/");
assert.match(shell.headers.get("x-robots-tag"), /noindex/);
