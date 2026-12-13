// Run only on a separate publication host. No private archive dependency.
import { createHash } from "node:crypto";
import { readFileSync, lstatSync } from "node:fs";
import { pathToFileURL } from "node:url";
import worker from "../artifacts/lamezia-trasparente/public/_worker.js";

function ensure(value) {
  if (!value) throw new Error("Edizione non ammessa");
}

export async function publish(raw, settings, transport = fetch) {
  const { publicKey, digest, account, namespace, token, send } = settings;
  ensure(typeof raw === "string" && Buffer.byteLength(raw) <= 4194304);
  const actual = createHash("sha256").update(raw).digest("hex");
  ensure(actual === digest);
  const response = await worker.fetch(
    new Request("https://example.invalid/api/archivio-sedute"),
    {
      SEDUTE_VERIFY_KEY: publicKey,
      SEDUTE: { get: async () => raw },
    },
  );
  ensure(response.status === 200);
  const { expires, items } = await response.json();
  const seconds = Date.parse(expires) / 1000;
  ensure(seconds > Date.now() / 1000 + 65);
  // Only transmit canonical bytes verified by the same reader as production.
  const envelope = JSON.parse(raw);
  ensure(
    raw ===
      JSON.stringify({
        payload: envelope.payload,
        signature: envelope.signature,
      }),
  );
  if (send === true) {
    ensure(
      [account, namespace].every(
        (v) => typeof v === "string" && /^[a-f0-9]{32}$/.test(v),
      ) && token,
    );
    const endpoint =
      "https://api.cloudflare.com/client/v4/accounts/" +
      account +
      "/storage/kv/namespaces/" +
      namespace +
      "/values/current";
    const result = await transport(endpoint + "?expiration=" + seconds, {
      method: "PUT",
      body: raw,
      redirect: "error",
      signal: AbortSignal.timeout(20000),
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/octet-stream",
      },
    });
    ensure(result.ok && (await result.json()).success === true);
    const check = await transport(endpoint, {
      method: "GET",
      redirect: "error",
      signal: AbortSignal.timeout(20000),
      headers: { Authorization: "Bearer " + token },
    });
    ensure(check.ok && (await check.text()) === raw);
  }
  return { digest: actual, count: items.length, expires, sent: send === true };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const [path, flag] = process.argv.slice(2);
    ensure(process.argv.length <= 4 && (!flag || flag === "--publish"));
    const info = lstatSync(path);
    ensure(
      info.isFile() && info.size <= 4194304 && path.endsWith(".ltrelease"),
    );
    const result = await publish(readFileSync(path, "utf8"), {
      publicKey: process.env.SEDUTE_VERIFY_KEY,
      digest: process.env.SEDUTE_EXPECTED_SHA256,
      account: process.env.CLOUDFLARE_ACCOUNT_ID,
      namespace: process.env.SEDUTE_NAMESPACE_ID,
      token: process.env.CLOUDFLARE_API_TOKEN,
      send: flag === "--publish",
    });
    console.log(JSON.stringify(result));
  } catch {
    console.error(
      "Edizione non confermata. Controllare il servizio prima di riprovare.",
    );
    process.exitCode = 1;
  }
}
