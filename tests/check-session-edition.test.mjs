// Simulated production protocol, synthetic inputs, ephemeral keys, no network.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import test from "node:test";
import worker from "../artifacts/lamezia-trasparente/public/_worker.js";
import { checkSessionEdition } from "../scripts/check-session-edition.mjs";

const hidden = "LT_PRIVATE_CANARY_92751";
const { privateKey, publicKey } = generateKeyPairSync("ed25519");
const key = Buffer.from(
  publicKey.export({ format: "jwk" }).x,
  "base64url",
).toString("base64");
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const sample = {
  id: "a".repeat(32),
  session: "albo-test",
  date: "2000-01-01",
  kind: "agenda",
  organ: "council",
  origin: "editorial",
  person: null,
  page: null,
  start: null,
  end: null,
  related: [],
  source: "SINTETICO",
  topic: "Collaudo",
  text: "SINTETICO",
  context: "SINTETICO",
};

function fixture(items = [], mode = "production", ttl = 60000) {
  const expires = new Date(Date.now() + ttl)
    .toISOString()
    .replace(/\.\d{3}Z$/, "+00:00");
  const payload = JSON.stringify({ version: 1, items, mode, expires });
  const signature = sign(
    null,
    Buffer.from("LT-edition-v1\x00" + payload),
    privateKey,
  ).toString("base64");
  const bytes = Buffer.from(JSON.stringify({ payload, signature }));
  return { bytes, publicKey: key, digest: digest(bytes) };
}

function simulation(held, edit = (response) => response) {
  const routes = ["HEAD /archivio-sedute", "GET /api/archivio-sedute"];
  return async (url, options) => {
    const request = new Request(url, options);
    const target = new URL(url);
    assert.equal(target.origin, "https://lamezia-trasparente.pages.dev");
    assert.equal(target.search, "");
    assert.equal(request.method + " " + target.pathname, routes.shift());
    assert.equal(request.cache, "no-store");
    assert.equal(request.credentials, "omit");
    assert.equal(request.redirect, "error");
    assert.equal(request.body, null);
    assert.deepEqual([...request.headers], []);
    const response = await worker.fetch(request, {
      ASSETS: {
        fetch: async () =>
          new Response("", {
            headers: { "Content-Type": "text/html; charset=utf-8" },
          }),
      },
      SEDUTE: { get: async () => held?.bytes.toString() },
      SEDUTE_VERIFY_KEY: key,
    });
    return edit(response, request.method);
  };
}

test("chiusura, edizione verificata e ritiro sono stati distinti", async () => {
  const first = fixture([sample]);
  const empty = fixture();
  for (const edition of [null, first, empty]) {
    const result = await checkSessionEdition(edition, simulation(edition));
    assert.deepEqual(result, {
      state: edition ? "matched" : "closed",
      status: edition ? 200 : 503,
      checkedAt: new Date(result.checkedAt).toISOString(),
    });
  }
  await assert.rejects(checkSessionEdition(null, simulation(empty)));
  await assert.rejects(checkSessionEdition(empty, simulation(null)));
  await assert.rejects(checkSessionEdition(empty, simulation(first)));
});

test("blocca stato, corpo, cache e protezioni inattesi", async () => {
  const first = fixture([sample]);
  for (const edition of [null, first]) {
    for (const [name, value] of [
      ["Cache-Control", "public"],
      ["Age", "45"],
      ["CF-Cache-Status", "HIT"],
      ["Referrer-Policy", "origin"],
      ["X-Content-Type-Options", ""],
      ["X-Robots-Tag", "noindex, nofollow"],
      ["Content-Type", "text/plain"],
    ]) {
      for (const target of ["HEAD", "GET"]) {
        const probe = simulation(edition, (response, method) => {
          if (method === target) response.headers.set(name, value);
          return response;
        });
        await assert.rejects(checkSessionEdition(edition, probe), /Verifica/);
      }
    }
    const changed = simulation(edition, async (response, method) =>
      method === "GET"
        ? new Response((await response.text()) + hidden, response)
        : response,
    );
    await assert.rejects(checkSessionEdition(edition, changed), /Verifica/);
  }
  const short = simulation(first, (response, method) =>
    method === "GET" ? new Response(null, response) : response,
  );
  await assert.rejects(checkSessionEdition(first, short), /Verifica/);
});

test("nessun accesso di rete con prova locale incompleta o scaduta", async () => {
  const valid = fixture();
  let calls = 0;
  for (const invalid of [
    { ...valid, digest: "0".repeat(64) },
    { ...valid, publicKey: null },
    fixture([], "production", -5000),
    fixture([], "synthetic"),
    fixture([{ ...sample, text: "email@example.invalid" }]),
  ]) {
    await assert.rejects(
      checkSessionEdition(invalid, () => {
        calls++;
      }),
    );
  }
  assert.equal(calls, 0);
});

test("la CLI rifiuta flag di invio senza ristampare gli argomenti", () => {
  const result = spawnSync(
    process.execPath,
    ["scripts/check-session-edition.mjs", hidden + ".ltrelease", "--publish"],
    { encoding: "utf8" },
  );
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /Stato non confermato/);
  assert.ok(!result.stderr.includes(hidden));
});
