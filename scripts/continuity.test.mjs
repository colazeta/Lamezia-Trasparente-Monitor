import test from "node:test";
import assert from "node:assert/strict";
import {
  expandFiles,
  actionsReader,
  overlaps,
  routingSummary,
} from "./continuity.mjs";

const now = Date.parse("2026-01-03T08:00:00Z");
const pull = (number) => ({
  number,
  updatedAt: new Date(now).toISOString(),
  isDraft: number === 2,
  mergeable: "MERGEABLE",
  changedFiles: 1,
  files: { nodes: [{ path: "common.ts" }] },
});
function page(number, more, pr = pull(number)) {
  return {
    data: {
      repository: {
        pullRequests: {
          totalCount: 2,
          pageInfo: { hasNextPage: more },
          nodes: [pr],
        },
      },
    },
  };
}

test("overlaps span pages including drafts, incomplete file lists are explicit", () => {
  const result = overlaps(
    [page(1, true), page(2, false, { ...pull(2), changedFiles: 120 })],
    now,
  );
  assert.match(result, /common.ts · 2 PR · #1, #2/);
  assert.match(result, /parziale · #2/);
  assert.match(result, /1 bozze/);
});

test("missing pages, inconsistent totals, partial errors and repeated PRs fail closed", () => {
  const first = page(1, true);
  const last = page(2, false);
  assert.throws(() => overlaps([], now));
  assert.throws(() => overlaps([first], now));
  assert.throws(() => overlaps([first, page(1, false)], now));
  assert.throws(() => overlaps([first, { ...last, errors: [{}] }], now));
  last.data.repository.pullRequests.totalCount++;
  assert.throws(() => overlaps([first, last], now));
});

test("push success never masks a failed startup or pending PR event", () => {
  const result = routingSummary([
    { event: "push", conclusion: "success" },
    { event: "pull_request_target", conclusion: "startup_failure" },
    { event: "pull_request_target", status: "queued", conclusion: null },
  ]);
  assert.match(result, /push · success 1/);
  assert.match(result, /pull_request_target · startup_failure 1, queued 1/);
  assert.match(routingSummary([]), /Nessuna/);
});

test("reader accepts only known workflow lookups and numeric job paths", async () => {
  const calls = [];
  const read = actionsReader((path) => calls.push(path));
  await read("workflows/albo-registro.yml/runs?event=schedule&per_page=10");
  await read("runs/42/jobs");
  for (const bad of [
    "../../issues/2289",
    "runs/0/jobs",
    "runs/42/jobs?token=foo",
    "https://example.org",
    "workflows/other.yml",
  ])
    await assert.rejects(read(bad));
  assert.equal(calls.length, 2);
  assert.ok(
    calls.every((path) =>
      path.startsWith("repos/colazeta/Lamezia-Trasparente-Monitor/actions/"),
    ),
  );
});

test("expanded file pages are kept only for the same open revisions", () => {
  const pr = {
    ...pull(5),
    headRefOid: "head",
    baseRefOid: "base",
    changedFiles: 2,
  };
  const get = (head) => (path) =>
    path.includes("/files?")
      ? [[{ path: "common.ts" }], [{ path: "next.ts" }]]
      : { state: "open", head, base: "base" };
  assert.equal(expandFiles(pr, get("head")).files.nodes.length, 2);
  assert.equal(expandFiles(pr, get("other")), pr);
  assert.equal(
    expandFiles(pr, () => {
      throw new Error();
    }),
    pr,
  );
});
