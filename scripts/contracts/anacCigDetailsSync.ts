import { isDeepStrictEqual } from "node:util";
import { setTimeout as wait } from "node:timers/promises";
import {
  cigEndpoint,
  cigDetailsSchema,
  readCigDetail,
  type CigDetails,
  type CigDetail,
} from "../../artifacts/lamezia-trasparente/src/lib/anacCigDetails";

// Use two independent rotating queues. A CIG not yet reported by the API
// cannot permanently block the refresh of previously verified records.
export function planDetails(
  cigs: string[],
  previous: CigDetails | undefined,
  at: string,
) {
  const found = new Set(previous?.records.map((r) => r.cig));
  const all = [...new Set(cigs)].filter((x) => /^[A-Z\d]{10}$/.test(x)).sort();
  const cycle = Math.floor(Date.parse(at) / 43200000);
  function rotate(group: string[], n: number) {
    if (!group.length) return [];
    // Rotate even when a prior run stopped early due to rate limiting.
    const start =
      (cycle * Math.max(1, Math.min(n, Math.ceil(group.length / 3)))) %
      group.length;
    return [...group.slice(start), ...group.slice(0, start)];
  }
  const missing = rotate(
    all.filter((cig) => !found.has(cig)),
    15,
  );
  const known = rotate(
    all.filter((cig) => found.has(cig)),
    33,
  );
  return [...missing.slice(0, 15), ...known, ...missing.slice(15)].slice(0, 48);
}

export function mergeDetails(
  previous: CigDetails | undefined,
  incoming: CigDetail[],
) {
  const rows = new Map(previous?.records.map((r) => [r.cig, r]));
  for (const r of incoming) {
    const old = rows.get(r.cig);
    if (old) {
      if (old.acquiredAt > r.acquiredAt) continue;
      // Keep the last complete observation on truncated replies. Never splice
      // facts from different acquisitions into what looks like one response.
      if (
        !r.cancelled &&
        ((old.primary && !r.primary) ||
          (old.contractType && !r.contractType) ||
          (old.creation && !r.creation) ||
          (old.tender && !r.tender) ||
          (old.lotCount && !r.lotCount) ||
          (old.tenderTotal && !r.tenderTotal) ||
          (old.ordinaryProcurement != null && r.ordinaryProcurement == null) ||
          (old.tenderId && !r.tenderId) ||
          (old.publication && !r.publication) ||
          (old.outcome && !r.outcome) ||
          (old.invitation && !r.invitation) ||
          (old.procedure && !r.procedure))
      )
        continue;
      // Unchanged replies must not trigger a new PR for a timestamp alone.
      if (
        isDeepStrictEqual(
          JSON.parse(JSON.stringify({ ...r, acquiredAt: old.acquiredAt })),
          JSON.parse(JSON.stringify(old)),
        )
      )
        continue;
    }
    rows.set(r.cig, r);
  }
  return cigDetailsSchema.parse({
    source: cigEndpoint,
    records: [...rows.values()].sort((a, b) =>
      a.cig.localeCompare(b.cig, "en"),
    ),
  });
}

async function smallJson(response: Response): Promise<unknown> {
  const max = 1024 * 1024;
  if (!response.body || Number(response.headers.get("content-length")) > max)
    throw new Error("dimensioni risposta CIG non valide");
  const reader = response.body.getReader();
  const parts: Uint8Array[] = [];
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > max) throw new Error("risposta CIG troppo grande");
      parts.push(value);
    }
  } finally {
    await reader.cancel();
  }
  return JSON.parse(Buffer.concat(parts).toString("utf8"));
}

/** Error class and network code only, never response content. */
function failureReason(error: unknown) {
  if (!(error instanceof Error)) return "errore sconosciuto";
  const code = (error.cause as { code?: unknown } | undefined)?.code;
  return typeof code === "string" ? `${error.name} ${code}` : error.name;
}

export async function collectDetails(
  cigs: string[],
  previous: CigDetails | undefined,
  at: string,
  request: typeof fetch = fetch,
) {
  const incoming: CigDetail[] = [];
  const deadline = Date.now() + 4 * 60000;
  const planned = planDetails(cigs, previous, at);
  let failures = 0;
  let empty = 0;
  let retryAvailable = true;
  let lastFailure = "";
  // Say why a cycle ended early: a refusal and a slow network look the same
  // when only the number of verified records is logged.
  let stopped = "";
  for (const cig of planned) {
    if (Date.now() > deadline) stopped = "tempo massimo raggiunto";
    if (failures >= 5) stopped = `cinque errori di fila, ultimo ${lastFailure}`;
    if (stopped) break;
    try {
      const read = () => request(cigEndpoint + cig, {
        headers: {
          Accept: "application/json",
          "User-Agent":
            "Lamezia-Trasparente-Monitor/1.0 (+https://lamezia-trasparente.pages.dev/metodologia)",
        },
        redirect: "error",
        signal: AbortSignal.timeout(12000),
      });
      let response = await read();
      // One additional GET across the entire batch, never on a refusal.
      if (retryAvailable && [500, 502, 503, 504].includes(response.status)
          && !response.headers.has("retry-after") && Date.now() + 14000 < deadline) {
        retryAvailable = false;
        await response.body?.cancel();
        await wait(1500);
        response = await read();
      }
      if (!response.ok) {
        await response.body?.cancel();
        if ([401, 403, 429].includes(response.status)) {
          stopped = `accesso rifiutato dalla fonte (HTTP ${response.status})`;
          break;
        }
        lastFailure = `HTTP ${response.status}`;
        failures++;
      } else {
        const row = readCigDetail(
          cig,
          await smallJson(response),
          new Date().toISOString(),
        );
        if (row) incoming.push(row);
        else empty++;
        failures = 0;
      }
    } catch (error) {
      lastFailure = failureReason(error);
      failures++;
    }
    await wait(350);
  }
  console.log(
    `Schede CIG verificate in questo ciclo ${incoming.length} su ${planned.length}; risposte senza scheda ${empty}.`,
  );
  if (stopped)
    console.log(`::warning::Schede CIG ANAC, lettura interrotta: ${stopped}.`);
  return mergeDetails(previous, incoming);
}
