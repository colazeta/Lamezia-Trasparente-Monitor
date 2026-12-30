import { readFile } from "node:fs/promises";
import path from "node:path";
import { applyLtcedsReviewedPlan } from "./ltcedsReviewedPlanApply";
import { assertAttestedReviewedPlan } from "./ltcedsReviewedPlanApplyCore";

// CLI only. A bundled library shares import.meta.url with its entry point.
async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.length !== 1) {
    throw new Error("usage: apply:ltceds-reviewed-plan <attested-plan.json>");
  }
  const planPath = path.resolve(args[0]!);
  const rawPlan = JSON.parse(await readFile(planPath, "utf8")) as unknown;
  assertAttestedReviewedPlan(rawPlan);

  const { db, pool } = await import("./client");
  try {
    const report = await applyLtcedsReviewedPlan(rawPlan, db);
    process.stdout.write(`${JSON.stringify({ ok: true, ...report }, null, 2)}\n`);
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  process.stderr.write(
    `${JSON.stringify({
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    })}\n`,
  );
  process.exitCode = 1;
});
