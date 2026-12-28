import test from "node:test";
import assert from "node:assert/strict";
import {
  expandFiles,
  actionsReader,
  overlaps,
  routingSummary,
  monitorSummary,
  trackerSummary,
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

test("monitor distinguishes failures, pending runs and last success on main", () => {
  const run = {
    id: 1,
    event: "schedule",
    head_branch: "main",
    status: "completed",
    conclusion: "success",
    created_at: "2026-01-03T02:00:00Z",
  };
  const failed = {
    ...run,
    id: 2,
    conclusion: "failure",
    created_at: "2026-01-03T04:00:00Z",
  };
  const result = monitorSummary(
    [
      run,
      failed,
      { ...failed, head_branch: "topic", conclusion: "success" },
      { ...failed, event: "push", conclusion: "success" },
    ],
    now,
  );
  assert.match(result, /failure .*runs\/2\)/);
  assert.match(result, /Ultimo successo .*runs\/1\)/);
  assert.match(result, /Verificare la coda/);
  const pending = monitorSummary(
    [{ ...failed, status: "queued", conclusion: null }],
    now,
  );
  assert.match(pending, /queued/);
  assert.match(pending, /non osservato/);
  assert.match(monitorSummary([], now), /Nessun avvio/);
  assert.throws(() => monitorSummary([{ ...run, created_at: "bad" }], now));
  assert.throws(() => monitorSummary([{ ...run, conclusion: null }], now));
});

test("tracker checks only latest run IDs by feed within the automated section", () => {
  const row = (label, id) =>
    "| " +
    label +
    " | Stato | [ora](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/" +
    id +
    ") | [ora](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/2) | — |";
  const current = [
    row("Albo pretorio", 2),
    row("PNRR", 3),
    row("Clima", 4),
  ].join("\n");
  const body =
    current +
    "\n<!-- scheduled-health:start -->\n" +
    [
      row("PNRR", 3),
      row("Albo pretorio", 1),
      row("Clima", 4).replace("github.com", "example.org"),
    ].join("\n") +
    "\n<!-- scheduled-health:end -->";
  const result = trackerSummary(body, current);
  assert.match(result, /1\/2 confrontabili/);
  assert.match(result, /Avvii diversi · 1 · Albo pretorio/);
  assert.match(result, /Non confrontabili .*Clima/);
  assert.doesNotMatch(result, /example.org/);
  assert.throws(() => trackerSummary(body + body, current));
  assert.throws(() => trackerSummary(current, current));
  assert.throws(() => trackerSummary(body, ""));
});

test("the tracker accepts the shared report format and excludes absent cycles", async () => {
  const { report, replaceReport, feeds } =
    await import("./scheduledSourceHealth.ts");
  const { markdown } = await report(
    now,
    async (path) => {
      const index = feeds.findIndex(([id]) =>
        path.startsWith("workflows/" + id + ".yml/"),
      );
      if (index < 0) throw new Error("No other metadata");
      const time = new Date(now).toISOString();
      return {
        workflow_runs:
          index === 0
            ? []
            : [
                {
                  id: index + 1,
                  created_at: time,
                  updated_at: time,
                  event: "schedule",
                  head_branch: "main",
                  status: "completed",
                  conclusion: "success",
                },
              ],
      };
    },
    async () => "—",
  );
  const body = replaceReport(
    "<!-- scheduled-health:start --><!-- scheduled-health:end -->",
    markdown,
  );
  const result = trackerSummary(body, markdown);
  const comparable = feeds.length - 1;
  assert.ok(result.includes(comparable + "/" + comparable + " confrontabili"));
  assert.match(result, /Non confrontabili · 1 · Albo pretorio/);
});
