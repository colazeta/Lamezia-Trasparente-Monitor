import { execFileSync } from "node:child_process";
import { isDeepStrictEqual } from "node:util";
import { fileURLToPath } from "node:url";
import { validateAnacBdncpSyncSnapshot } from "../../artifacts/lamezia-trasparente/src/lib/anacBdncpSync";
import { validateAnacAuthorityDiscoverySnapshot } from "../../artifacts/lamezia-trasparente/src/lib/anacAuthorityDiscovery";
import { cigDetailsSchema } from "../../artifacts/lamezia-trasparente/src/lib/anacCigDetails";
import { mergeDetails, planDetails } from "./anacCigDetailsSync";

// Only the point API is independent of the monthly archive scan. Rebuild
// from the published snapshots, never from unverified archive metadata.
export function detailsOnly(
  previous: unknown,
  candidate: unknown,
  census: unknown,
  attempt: unknown,
  now = Date.now(),
) {
  const base = validateAnacBdncpSyncSnapshot(previous);
  const next = validateAnacBdncpSyncSnapshot(candidate);
  const known = validateAnacAuthorityDiscoverySnapshot(census);
  const scan = validateAnacAuthorityDiscoverySnapshot(attempt);
  const start = Date.parse(next.generatedAt);
  if (
    scan.status !== "stale" ||
    scan.failureCategory !== "source-unavailable" ||
    known.targetAuthority.taxId !== "00301390795" ||
    scan.targetAuthority.taxId !== known.targetAuthority.taxId ||
    !known.lastSuccessAt ||
    scan.lastSuccessAt !== known.lastSuccessAt ||
    scan.lastAttemptAt !== scan.generatedAt ||
    scan.generatedAt <= known.generatedAt ||
    next.lastAttemptAt !== next.generatedAt ||
    next.generatedAt <= base.generatedAt ||
    !Number.isFinite(start) ||
    now - start > 3600000 ||
    start > Date.parse(scan.generatedAt) ||
    Date.parse(scan.generatedAt) > now ||
    !isDeepStrictEqual(known.records, scan.records)
  )
    throw new Error("Unverified ANAC archive attempt");

  const before = cigDetailsSchema.parse(base.cigDetails);
  const after = cigDetailsSchema.parse(next.cigDetails);
  const old = new Map(before.records.map((r) => [r.cig, r]));
  const planned = new Set(
    planDetails(
      [...next.trackedCigs, ...known.records.map((r) => r.cig)],
      before,
      next.generatedAt,
    ),
  );
  const allowed = new Set([
    ...base.trackedCigs,
    ...known.records.map((r) => r.cig),
  ]);
  const changed = after.records.filter(
    (r) => !isDeepStrictEqual(old.get(r.cig), r),
  );
  for (const row of changed) {
    const prior = old.get(row.cig);
    if (
      !planned.has(row.cig) ||
      !allowed.has(row.cig) ||
      Date.parse(row.acquiredAt) < start ||
      row.acquiredAt > scan.generatedAt ||
      (prior &&
        (prior.acquiredAt >= row.acquiredAt ||
          (!row.cancelled &&
            ((prior.tender && !row.tender) ||
              (prior.lotCount && !row.lotCount)))))
    )
      throw new Error("Unexpected CIG change");
  }
  if (!isDeepStrictEqual(mergeDetails(before, changed), after))
    throw new Error("Missing or incomplete CIG details");
  if (!changed.length) return null;
  const result = { ...base, cigDetails: after };
  validateAnacBdncpSyncSnapshot(result);
  return result;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const read = (ref: string, dataset: string) =>
    JSON.parse(
      execFileSync(
        "git",
        ["show", ref + ":data/public/contracts/" + dataset + "/latest.json"],
        { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
      ),
    );
  try {
    const result = detailsOnly(
      read("HEAD", "anac-bdncp"),
      read("", "anac-bdncp"),
      read("HEAD", "anac-authority"),
      read("", "anac-authority"),
    );
    if (result) process.stdout.write(JSON.stringify(result, null, 2) + "\n");
    else process.exitCode = 2;
  } catch {
    console.error("ANAC details could not be verified. No delivery.");
    process.exitCode = 1;
  }
}
