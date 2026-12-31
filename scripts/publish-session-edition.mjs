// Run only on a separate publication host. No private archive dependency.
//   publish-session-edition.mjs FILE.ltrelease [--publish]
//   publish-session-edition.mjs --withdraw SEDUTA
// The same envelope carries the daily edition or the text of one sitting.
import { createHash } from "node:crypto";
import { readFileSync, lstatSync } from "node:fs";
import { pathToFileURL } from "node:url";
import worker from "../artifacts/lamezia-trasparente/public/_worker.js";

function ensure(value) {
  if (!value) throw new Error("Edizione non ammessa");
}

const values = ({ account, namespace, token }) => {
  ensure(
    [account, namespace].every(
      (v) => typeof v === "string" && /^[a-f0-9]{32}$/.test(v),
    ) && token,
  );
  return (
    "https://api.cloudflare.com/client/v4/accounts/" +
    account +
    "/storage/kv/namespaces/" +
    namespace +
    "/values/"
  );
};
const SITTING = /^(?:albo|editorial)-[a-z0-9-]{1,135}$/;

/** Takes the text of one sitting off the site and checks that it is gone. */
export async function withdraw(session, settings, transport = fetch) {
  ensure(SITTING.test(session));
  const endpoint = values(settings) + encodeURIComponent("seduta:" + session);
  const options = {
    redirect: "error",
    headers: { Authorization: "Bearer " + settings.token },
  };
  const result = await transport(endpoint, {
    ...options,
    method: "DELETE",
    signal: AbortSignal.timeout(20000),
  });
  ensure(result.ok && (await result.json()).success === true);
  const check = await transport(endpoint, {
    ...options,
    method: "GET",
    signal: AbortSignal.timeout(20000),
  });
  ensure(check.status === 404);
  return { session, withdrawn: true };
}

export async function publish(raw, settings, transport = fetch) {
  const { publicKey, digest, token, send } = settings;
  ensure(typeof raw === "string" && Buffer.byteLength(raw) <= 4194304);
  const actual = createHash("sha256").update(raw).digest("hex");
  ensure(actual === digest);
  const { format, session } = JSON.parse(JSON.parse(raw).payload);
  const sitting = format === "lt-seduta-1" ? session : null;
  ensure(sitting === null || SITTING.test(sitting));
  const response = await worker.fetch(
    new Request(
      "https://example.invalid/api/archivio-sedute" +
        (sitting ? "/" + sitting : ""),
    ),
    {
      SEDUTE_VERIFY_KEY: publicKey,
      SEDUTE: { get: async () => raw },
    },
  );
  ensure(response.status === 200);
  const body = await response.json();
  const expires = sitting ? body.until : body.expires;
  const count = sitting
    ? body.days.flatMap((d) => d.chapters.flatMap((c) => c.turns)).length
    : body.items.length;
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
    const endpoint =
      values(settings) +
      (sitting ? encodeURIComponent("seduta:" + sitting) : "current");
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
  return {
    digest: actual,
    count,
    expires,
    sent: send === true,
    ...(sitting && { session: sitting }),
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const [path, flag] = process.argv.slice(2);
    ensure(process.argv.length <= 4);
    const settings = {
      account: process.env.CLOUDFLARE_ACCOUNT_ID,
      namespace: process.env.SEDUTE_NAMESPACE_ID,
      token: process.env.CLOUDFLARE_API_TOKEN,
    };
    if (path === "--withdraw") {
      console.log(JSON.stringify(await withdraw(flag ?? "", settings)));
    } else {
      ensure(!flag || flag === "--publish");
      const info = lstatSync(path);
      ensure(
        info.isFile() && info.size <= 4194304 && path.endsWith(".ltrelease"),
      );
      const result = await publish(readFileSync(path, "utf8"), {
        ...settings,
        publicKey: process.env.SEDUTE_VERIFY_KEY,
        digest: process.env.SEDUTE_EXPECTED_SHA256,
        send: flag === "--publish",
      });
      console.log(JSON.stringify(result));
    }
  } catch {
    console.error(
      "Edizione non confermata. Controllare il servizio prima di riprovare.",
    );
    process.exitCode = 1;
  }
}
