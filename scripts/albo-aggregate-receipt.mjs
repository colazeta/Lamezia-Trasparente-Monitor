import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { requireSafeSnapshot } from "./albo-jcitygov-current.mjs";

// The acquisition emits one aggregate-only JSON record. Preserve the actual
// observation, not the previously staged/published snapshot. Reject any extra
// fields with the native public schema; never capture source rows or attachments.
export function observationReceipt(logged) {
  if (!logged || typeof logged !== "object" || Array.isArray(logged)) throw Error("invalid-observation");
  const { candidateChanged, localWrite, ...snapshot } = logged;
  if (typeof candidateChanged !== "boolean" || typeof localWrite !== "boolean" ||
      candidateChanged !== localWrite) throw Error("invalid-observation-flags");
  requireSafeSnapshot(snapshot);
  return snapshot;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    if (process.argv.length !== 4) throw Error("unexpected-arguments");
    const result = observationReceipt(JSON.parse(await readFile(process.argv[2], "utf8")));
    await writeFile(process.argv[3], JSON.stringify(result, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  } catch {
    console.error("Albo aggregate observation receipt not written");
    process.exitCode = 1;
  }
}
