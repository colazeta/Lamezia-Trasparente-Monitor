// Invoked by test_archivio_session_text.py with an ephemeral key and invented words.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import worker from "../artifacts/lamezia-trasparente/public/_worker.js";
import { publish, withdraw } from "../scripts/publish-session-edition.mjs";

const [publicKey, raw] = JSON.parse(readFileSync(0, "utf8"));
const document = JSON.parse(JSON.parse(raw).payload);
const root = "https://example.invalid/api/archivio-sedute/";
let stored = { ["seduta:" + document.session]: raw };
const env = {
  SEDUTE_VERIFY_KEY: publicKey,
  SEDUTE: { get: async (id) => stored[id] ?? null },
};
async function get(status, path = document.session, method = "GET", config = env) {
  const response = await worker.fetch(new Request(root + path, { method }), config);
  assert.equal(response.status, status, path);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.match(response.headers.get("x-robots-tag"), /noindex/);
  const text = await response.text();
  if (status !== 200 || method === "HEAD") assert.equal(text, "");
  return text;
}
assert.deepEqual(JSON.parse(await get(200)), document);
await get(200, document.session, "HEAD");
await get(405, document.session, "POST");
await get(204, "albo-2026-2-altra");
await get(503, document.session + "?q=prova");
await get(503, document.session, "GET", {});

// A text signed for one sitting never answers for another, nor as the daily edition.
stored["seduta:albo-2026-2-altra"] = raw;
await get(503, "albo-2026-2-altra");
stored.current = raw;
assert.equal((await worker.fetch(new Request(root.slice(0, -1)), env)).status, 503);
stored[`seduta:${document.session}`] = raw.replace("alberi", "arbusti");
await get(503);

// Signed again after a change: the shape alone must be enough to refuse it.
const pair = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
env.SEDUTE_VERIFY_KEY = Buffer.from(
  await crypto.subtle.exportKey("raw", pair.publicKey),
).toString("base64");
async function signed(change) {
  const body = structuredClone(document);
  change(body);
  const payload = JSON.stringify(body);
  const signature = await crypto.subtle.sign(
    "Ed25519",
    pair.privateKey,
    Buffer.from("LT-seduta-v1\x00" + payload),
  );
  return JSON.stringify({ payload, signature: Buffer.from(signature).toString("base64") });
}
const turn = (b) => b.days[0].chapters[0].turns[0];
const attempt = async (status, change) => {
  stored[`seduta:${document.session}`] = await signed(change);
  await get(status);
};
await attempt(200, () => {});
for (const change of [
  (b) => (b.until = "2020-01-01T00:00:00+00:00"),
  (b) => (b.until = "2099-01-01T00:00:00+00:00"),
  (b) => (b.updated = "2099-01-01"),
  (b) => (b.waiting = []),
  (b) => (b.days[0].video = "https://example.invalid"),
  (b) => b.days.push(b.days[0]),
  (b) => b.people.push(b.people[0]),
  (b) => (b.days[0].chapters[1].key = b.days[0].chapters[0].key),
  (b) => (turn(b).text = "prova@example.invalid"),
  (b) => (turn(b).who = "mai-vista"),
  (b) => Object.assign(turn(b), { who: b.people[0][0], by: null }),
  (b) => Object.assign(turn(b), { who: b.people[0][0], by: "voce" }),
  (b) => Object.assign(turn(b), { text: null, who: b.people[0][0], by: "presidenza" }),
  (b) => (turn(b).ms = 86400001),
])
  await attempt(503, change);

// The publisher sends these bytes to the sitting's own key and can take them back.
const calls = [];
const settings = {
  publicKey,
  digest: createHash("sha256").update(raw).digest("hex"),
  account: "a".repeat(32),
  namespace: "b".repeat(32),
  token: "prova",
  send: true,
};
let kept = null;
const transport = async (url, { method, body }) => {
  calls.push([method, String(url)]);
  if (method === "PUT") kept = body;
  if (method === "DELETE") kept = null;
  return method === "GET"
    ? new Response(kept, { status: kept === null ? 404 : 200 })
    : Response.json({ success: true });
};
const sent = await publish(raw, settings, transport);
assert.equal(sent.session, document.session);
assert.equal(sent.expires, document.until);
assert.match(calls[0][1], new RegExp(`/values/seduta%3A${document.session}\\?expiration=\\d+$`));
assert.equal(kept, raw);
assert.deepEqual(await withdraw(document.session, settings, transport), {
  session: document.session,
  withdrawn: true,
});
assert.equal(kept, null);
await assert.rejects(withdraw("current", settings, transport));
await assert.rejects(publish(raw, { ...settings, digest: "0".repeat(64) }, transport));
