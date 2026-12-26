import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CONFIRMED_STEP, WORKFLOW, confirmsIstat, lastConfirmedRun } from "./istat-reference-tolerance.mjs";

const now = Date.parse("2026-12-24T14:00:00Z");
const run = (id, created_at, conclusion, event = "schedule") => ({ id, created_at, conclusion, event });
const github = (runs, steps = {}) => async (path) =>
  path.includes("/workflows/")
    ? { workflow_runs: runs }
    : { jobs: [{ steps: steps[path.match(/runs\/(\d+)/)[1]] ?? [] }] };

test("a green run without the marker step counts only when it predates the marker", () => {
  const marker = (conclusion) => [{ name: CONFIRMED_STEP, conclusion }];
  assert.equal(confirmsIstat({ conclusion: "success" }, []), true);
  assert.equal(confirmsIstat({ conclusion: "failure" }, []), false);
  assert.equal(confirmsIstat({ conclusion: "success" }, marker("skipped")), false);
  assert.equal(confirmsIstat({ conclusion: "failure" }, marker("success")), true);
});

test("one unanswered check is tolerated after a recent confirmation", async () => {
  const found = await lastConfirmedRun({
    now,
    currentRunId: "9",
    request: github([
      run(9, "2026-12-24T13:40:56Z", "failure"),
      run(8, "2026-12-23T13:35:05Z", "success"),
      run(7, "2026-12-22T13:51:28Z", "failure"),
    ]),
  });
  assert.equal(found.id, 8);
});

test("tolerated green runs never renew the window by themselves", async () => {
  const skipped = [{ name: CONFIRMED_STEP, conclusion: "skipped" }];
  assert.equal(
    await lastConfirmedRun({
      now,
      currentRunId: "9",
      request: github(
        [
          run(8, "2026-12-23T13:35:05Z", "success"),
          run(7, "2026-12-22T13:51:28Z", "success"),
          run(6, "2026-12-16T12:00:00Z", "success"),
        ],
        { 8: skipped, 7: skipped },
      ),
    }),
    null,
  );
});

test("pull request runs and unreadable listings are not evidence", async () => {
  assert.equal(
    await lastConfirmedRun({
      now,
      request: github([run(5, "2026-12-23T10:00:00Z", "success", "pull_request")]),
    }),
    null,
  );
  await assert.rejects(lastConfirmedRun({ now, request: async () => ({}) }), /Unexpected run listing/);
});

test("the workflow retries ISTAT and records a confirmed check", () => {
  const workflow = readFileSync(new URL(`../.github/workflows/${WORKFLOW}`, import.meta.url), "utf8");
  assert.match(workflow, /--retry 4 /);
  assert.ok(workflow.includes(`- name: ${CONFIRMED_STEP}\n        if: steps.istat_reference.outcome == 'success'`));
  assert.ok(workflow.includes("node scripts/istat-reference-tolerance.mjs"));
  // An extract that arrives and fails validation is never tolerated.
  assert.ok(workflow.indexOf('echo "answered=true"') < workflow.indexOf('test "$status" = 200'));
  assert.match(workflow, /MUNICIPAL_CHECKS_FAILED" == "true" \|\| "\$ISTAT_EXTRACT_REFUSED" == "true"/);
});
