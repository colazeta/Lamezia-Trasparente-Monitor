// Read-only check from a publication host. Never send local bytes or secrets.
import { createHash } from "node:crypto";
import { lstatSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import worker from "../artifacts/lamezia-trasparente/public/_worker.js";

const page = "https://lamezia-trasparente.pages.dev/archivio-sedute";
const api = new URL("/api/archivio-sedute", page).href;
const limit = 4 * 1024 * 1024;

function requireMatch(ok) {
  if (!ok) throw new Error("Verifica archivio fallita");
}

async function projection({ bytes, publicKey, digest }) {
  requireMatch(
    Buffer.isBuffer(bytes) &&
      bytes.length <= limit &&
      createHash("sha256").update(bytes).digest("hex") === digest,
  );
  // The actual public JSON omits the signature and the internal mode.
  // Ask the same Worker to verify and render the trusted edition locally.
  const raw = bytes.toString("utf8");
  requireMatch(Buffer.from(raw).equals(bytes));
  const local = await worker.fetch(new Request(api), {
    SEDUTE_VERIFY_KEY: publicKey,
    SEDUTE: { get: async () => raw },
  });
  requireMatch(local.status === 200);
  const body = Buffer.from(await local.arrayBuffer());
  return { body, expires: Date.parse(JSON.parse(body.toString()).expires) };
}

function protectedResponse({ headers, redirected }, type) {
  const get = (name) => headers.get(name)?.toLowerCase();
  const robots = get("x-robots-tag")
    ?.split(/\s*,\s*/)
    .sort()
    .join(",");
  requireMatch(
    !redirected &&
      get("cache-control") === "no-store" &&
      get("referrer-policy") === "no-referrer" &&
      get("x-content-type-options") === "nosniff" &&
      robots === "noarchive,nofollow,noindex,nosnippet" &&
      get("content-type")?.replaceAll(" ", "") === type + ";charset=utf-8" &&
      (!headers.has("age") || get("age") === "0") &&
      !["hit", "stale", "updating"].includes(get("cf-cache-status")),
  );
}

export async function checkSessionEdition(expected, transport = fetch) {
  const approved = expected === null ? null : await projection(expected);
  const status = approved ? 200 : 503;
  const body = approved?.body ?? Buffer.alloc(0);
  const options = {
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  };
  const shell = await transport(page, { ...options, method: "HEAD" });
  requireMatch(shell.status === 200);
  protectedResponse(shell, "text/html");

  const response = await transport(api, { ...options, method: "GET" });
  try {
    requireMatch(response.status === status);
    protectedResponse(response, "application/json");
    // Stop at the first discrepancy. No parsing or buffering remote JSON.
    let offset = 0;
    for await (const chunk of response.body ?? []) {
      requireMatch(body.subarray(offset, offset + chunk.length).equals(chunk));
      offset += chunk.length;
    }
    requireMatch(offset === body.length);
    requireMatch(!approved || Date.now() < approved.expires);
    return {
      state: approved ? "matched" : "closed",
      status,
      checkedAt: new Date().toISOString(),
    };
  } finally {
    if (!response.bodyUsed) await response.body?.cancel();
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const args = process.argv.slice(2);
    requireMatch(args.length <= 1);
    let expected = null;
    if (args.length === 1) {
      const path = args[0];
      requireMatch(path.endsWith(".ltrelease"));
      const info = lstatSync(path);
      requireMatch(info.isFile() && info.size <= limit);
      expected = {
        bytes: readFileSync(path),
        publicKey: process.env.SEDUTE_VERIFY_KEY,
        digest: process.env.SEDUTE_EXPECTED_SHA256,
      };
    }
    console.log(JSON.stringify(await checkSessionEdition(expected)));
  } catch {
    console.error(
      "Stato non confermato. Verificare edizione, rete e protezioni HTTP.",
    );
    process.exitCode = 1;
  }
}
