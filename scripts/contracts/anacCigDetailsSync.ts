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

export async function collectDetails(
  cigs: string[],
  previous: CigDetails | undefined,
  at: string,
  request: typeof fetch = fetch,
) {
  const incoming: CigDetail[] = [];
  const deadline = Date.now() + 4 * 60000;
  let failures = 0;
  for (const cig of planDetails(cigs, previous, at)) {
    if (Date.now() > deadline || failures >= 5) break;
    try {
      const response = await request(cigEndpoint + cig, {
        headers: {
          Accept: "application/json",
          "User-Agent":
            "Lamezia-Trasparente-Monitor/1.0 (+https://lamezia-trasparente.pages.dev/metodologia)",
        },
        redirect: "error",
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) {
        await response.body?.cancel();
        if ([401, 403, 429].includes(response.status)) break;
        failures++;
      } else {
        const row = readCigDetail(
          cig,
          await smallJson(response),
          new Date().toISOString(),
        );
        if (row) incoming.push(row);
        failures = 0;
      }
    } catch {
      failures++;
    }
    await wait(350);
  }
  console.log("Schede CIG verificate in questo ciclo", incoming.length);
  return mergeDetails(previous, incoming);
}
