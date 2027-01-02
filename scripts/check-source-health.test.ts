import { productionStatus, queueStatus } from "./sourceOperations";
import { alboCopyStatus, feeds, fuelSnapshot, fuelArchiveSnapshot, snapshotAlert, inspect, openCupCoverage, report, replaceReport, publishHealth } from "./scheduledSourceHealth";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  detectAnomalies,
  normalizePayload,
  parseArgs,
  readSourceHealth,
  renderIssueBody,
  shouldUpdateExistingIssue,
} from "./check-source-health";

test("normalizes source-health payload shapes and filters ok records", () => {
  const records = normalizePayload({
    sources: [
      { source: "albo", status: "ok" },
      {
        id: "determine",
        state: "stale",
        checkedAt: "2026-06-08T10:00:00.000Z",
      },
    ],
  });

  const anomalies = detectAnomalies(
    records,
    new Date("2026-06-08T11:00:00.000Z"),
  );

  assert.equal(anomalies.length, 1);
  assert.equal(anomalies[0]?.marker, "source-health:determine:stale");
  assert.equal(anomalies[0]?.lastCheckedAt, "2026-06-08T10:00:00.000Z");
});

test("requires warning persistence before creating a warning anomaly", () => {
  const records = normalizePayload({
    results: [
      { source: "warning-once", status: "warning", warningRuns: 1 },
      {
        source: "warning-persistent",
        status: "warning",
        consecutiveWarningRuns: 3,
      },
      { source: "warning-flag", status: "warning", persistent: true },
    ],
  });

  const anomalies = detectAnomalies(
    records,
    new Date("2026-06-08T11:00:00.000Z"),
    2,
  );

  assert.deepEqual(
    anomalies.map((anomaly) => anomaly.marker),
    [
      "source-health:warning-persistent:warning",
      "source-health:warning-flag:warning",
    ],
  );
});

test("renders cautious technical issue body with stable dedupe key", () => {
  const anomaly = detectAnomalies(
    [
      {
        source: "atti",
        status: "error",
        label: "Atti amministrativi",
        lastCheckedAt: "2026-06-08T12:00:00.000Z",
        reason: "HTTP 503 durante il controllo tecnico.",
      },
    ],
    new Date("2026-06-08T12:30:00.000Z"),
  )[0];

  assert.ok(anomaly);
  const body = renderIssueBody(anomaly);

  assert.match(body, /<!-- source-health:atti:error -->/);
  assert.match(
    body,
    /problema tecnico o operativo del monitoraggio automatico/,
  );
  assert.match(body, /Non indica una mancanza sostantiva degli atti pubblici/);
  assert.doesNotMatch(body, /corruzione|mafia|colpevole/i);
});

test("skips source-health reads when URL and audit path are not configured", async () => {
  const originalUrl = process.env.SOURCE_HEALTH_URL;
  const originalAuditPath = process.env.SOURCE_HEALTH_AUDIT_PATH;
  const originalSkip = process.env.SOURCE_HEALTH_SKIP_UNCONFIGURED;
  const originalFetch = globalThis.fetch;
  const fetchedUrls: string[] = [];

  process.env.SOURCE_HEALTH_URL = "   ";
  delete process.env.SOURCE_HEALTH_AUDIT_PATH;
  delete process.env.SOURCE_HEALTH_SKIP_UNCONFIGURED;
  globalThis.fetch = (async (input: string | URL | Request) => {
    fetchedUrls.push(input.toString());
    return new Response(JSON.stringify({ sources: [] }), {
      headers: { "content-type": "application/json" },
      status: 200,
    });
  }) as typeof fetch;

  try {
    const envRecords = await readSourceHealth(parseArgs([]));
    const explicitBlankRecords = await readSourceHealth(
      parseArgs(["--url", "\t  "]),
    );

    assert.deepEqual(envRecords, []);
    assert.deepEqual(explicitBlankRecords, []);
    assert.deepEqual(
      detectAnomalies(envRecords, new Date("2026-06-09T08:00:00.000Z")),
      [],
    );
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) {
      delete process.env.SOURCE_HEALTH_URL;
    } else {
      process.env.SOURCE_HEALTH_URL = originalUrl;
    }
    if (originalAuditPath === undefined) {
      delete process.env.SOURCE_HEALTH_AUDIT_PATH;
    } else {
      process.env.SOURCE_HEALTH_AUDIT_PATH = originalAuditPath;
    }
    if (originalSkip === undefined) {
      delete process.env.SOURCE_HEALTH_SKIP_UNCONFIGURED;
    } else {
      process.env.SOURCE_HEALTH_SKIP_UNCONFIGURED = originalSkip;
    }
  }

  assert.deepEqual(fetchedUrls, []);
});

test("skips source-health endpoint reads when the workflow endpoint is not configured", async () => {
  const originalUrl = process.env.SOURCE_HEALTH_URL;
  const originalAuditPath = process.env.SOURCE_HEALTH_AUDIT_PATH;
  const originalSkip = process.env.SOURCE_HEALTH_SKIP_UNCONFIGURED;
  const originalFetch = globalThis.fetch;
  let fetchCalls = 0;

  process.env.SOURCE_HEALTH_URL = "   ";
  delete process.env.SOURCE_HEALTH_AUDIT_PATH;
  process.env.SOURCE_HEALTH_SKIP_UNCONFIGURED = "true";
  globalThis.fetch = (async () => {
    fetchCalls += 1;
    throw new Error("fetch should not be called");
  }) as typeof fetch;

  try {
    const records = await readSourceHealth(parseArgs([]));
    const anomalies = detectAnomalies(
      records,
      new Date("2026-06-09T08:00:00.000Z"),
    );

    assert.deepEqual(records, []);
    assert.deepEqual(anomalies, []);
    assert.equal(fetchCalls, 0);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) {
      delete process.env.SOURCE_HEALTH_URL;
    } else {
      process.env.SOURCE_HEALTH_URL = originalUrl;
    }
    if (originalAuditPath === undefined) {
      delete process.env.SOURCE_HEALTH_AUDIT_PATH;
    } else {
      process.env.SOURCE_HEALTH_AUDIT_PATH = originalAuditPath;
    }
    if (originalSkip === undefined) {
      delete process.env.SOURCE_HEALTH_SKIP_UNCONFIGURED;
    } else {
      process.env.SOURCE_HEALTH_SKIP_UNCONFIGURED = originalSkip;
    }
  }
});

test("normalizes blank audit paths before choosing the source-health reader", async () => {
  const originalAuditPath = process.env.SOURCE_HEALTH_AUDIT_PATH;
  const originalUrl = process.env.SOURCE_HEALTH_URL;
  const originalFetch = globalThis.fetch;
  const fetchedUrls: string[] = [];

  process.env.SOURCE_HEALTH_AUDIT_PATH = "  \n  ";
  process.env.SOURCE_HEALTH_URL = "https://monitor.example.test/sources";
  globalThis.fetch = (async (input: string | URL | Request) => {
    fetchedUrls.push(input.toString());
    return new Response(JSON.stringify({ sources: [] }), { status: 200 });
  }) as typeof fetch;

  try {
    const recordsFromEnv = await readSourceHealth(parseArgs([]));
    const recordsFromBlankAudit = await readSourceHealth(
      parseArgs(["--audit-file", "   "]),
    );

    assert.deepEqual(recordsFromEnv, []);
    assert.deepEqual(recordsFromBlankAudit, []);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalAuditPath === undefined) {
      delete process.env.SOURCE_HEALTH_AUDIT_PATH;
    } else {
      process.env.SOURCE_HEALTH_AUDIT_PATH = originalAuditPath;
    }
    if (originalUrl === undefined) {
      delete process.env.SOURCE_HEALTH_URL;
    } else {
      process.env.SOURCE_HEALTH_URL = originalUrl;
    }
  }

  assert.deepEqual(fetchedUrls, ["https://monitor.example.test/sources"]);
});

test("explicit URL arguments override configured audit paths", async () => {
  const originalAuditPath = process.env.SOURCE_HEALTH_AUDIT_PATH;
  const originalUrl = process.env.SOURCE_HEALTH_URL;
  const originalFetch = globalThis.fetch;
  const dir = await mkdtemp(join(tmpdir(), "source-health-"));
  const auditFile = join(dir, "audit.json");
  const fetchedUrls: string[] = [];

  await writeFile(
    auditFile,
    JSON.stringify({
      sources: [{ source: "audit-file", status: "error" }],
    }),
    "utf8",
  );

  process.env.SOURCE_HEALTH_AUDIT_PATH = auditFile;
  process.env.SOURCE_HEALTH_URL = "https://monitor.example.test/default";
  globalThis.fetch = (async (input: string | URL | Request) => {
    fetchedUrls.push(input.toString());
    return new Response(
      JSON.stringify({
        sources: [{ source: "manual-url", status: "ok" }],
      }),
      { status: 200 },
    );
  }) as typeof fetch;

  try {
    const options = parseArgs([
      "--url",
      "https://override.example.test/healthz/sources",
    ]);

    assert.equal(options.auditFile, undefined);
    assert.equal(options.url, "https://override.example.test/healthz/sources");
    const records = await readSourceHealth(options);

    assert.equal(records.length, 1);
    assert.equal(records[0]?.source, "manual-url");
    assert.equal(records[0]?.status, "ok");
  } finally {
    globalThis.fetch = originalFetch;
    if (originalAuditPath === undefined) {
      delete process.env.SOURCE_HEALTH_AUDIT_PATH;
    } else {
      process.env.SOURCE_HEALTH_AUDIT_PATH = originalAuditPath;
    }
    if (originalUrl === undefined) {
      delete process.env.SOURCE_HEALTH_URL;
    } else {
      process.env.SOURCE_HEALTH_URL = originalUrl;
    }
  }

  assert.deepEqual(fetchedUrls, [
    "https://override.example.test/healthz/sources",
  ]);
});

test("classifies unreachable endpoints separately from invalid JSON", async () => {
  const originalFetch = globalThis.fetch;

  try {
    globalThis.fetch = (async () => {
      throw new Error("network down");
    }) as typeof fetch;

    const unreachableRecords = await readSourceHealth({
      url: "https://monitor.example.test/sources",
      dryRun: true,
      warningRunsThreshold: 2,
    });
    assert.match(
      unreachableRecords[0]?.reason ?? "",
      /configurato ma non raggiungibile/,
    );

    globalThis.fetch = (async () =>
      new Response("{ not json", { status: 200 })) as typeof fetch;

    const invalidJsonRecords = await readSourceHealth({
      url: "https://monitor.example.test/sources",
      dryRun: true,
      warningRunsThreshold: 2,
    });
    assert.match(
      invalidJsonRecords[0]?.reason ?? "",
      /raggiunto ma risposta JSON non valida/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("turns predictable audit read failures into monitor anomalies", async () => {
  const dir = await mkdtemp(join(tmpdir(), "source-health-"));
  const auditFile = join(dir, "broken.json");
  await writeFile(auditFile, "{ not-json", "utf8");

  const records = await readSourceHealth({
    auditFile,
    dryRun: true,
    warningRunsThreshold: 2,
  });
  const anomalies = detectAnomalies(
    records,
    new Date("2026-06-08T13:00:00.000Z"),
  );

  assert.equal(anomalies.length, 1);
  assert.equal(
    anomalies[0]?.marker,
    "source-health:source-health-monitor:error",
  );
  assert.match(anomalies[0]?.reason ?? "", /JSON non valido/);
});

test("does not update an existing issue only for volatile timestamps", () => {
  const original = detectAnomalies(
    [
      {
        source: "albo",
        status: "stale",
        label: "Albo pretorio",
        lastCheckedAt: "2026-06-08T10:00:00.000Z",
        lastSuccessAt: "2026-06-08T08:00:00.000Z",
      },
    ],
    new Date("2026-06-08T11:00:00.000Z"),
  )[0];
  const next = detectAnomalies(
    [
      {
        source: "albo",
        status: "stale",
        label: "Albo pretorio",
        lastCheckedAt: "2026-06-08T13:00:00.000Z",
        lastSuccessAt: "2026-06-08T12:00:00.000Z",
      },
    ],
    new Date("2026-06-08T14:00:00.000Z"),
  )[0];

  assert.ok(original);
  assert.ok(next);
  assert.equal(
    shouldUpdateExistingIssue(
      { title: original.title, body: renderIssueBody(original) },
      next,
    ),
    false,
  );
});

test("updates an existing issue when a substantive detail changes", () => {
  const original = detectAnomalies(
    [
      {
        source: "albo",
        status: "stale",
        label: "Albo pretorio",
        reason: "Prima soglia tecnica superata.",
      },
    ],
    new Date("2026-06-08T11:00:00.000Z"),
  )[0];
  const next = detectAnomalies(
    [
      {
        source: "albo",
        status: "stale",
        label: "Albo pretorio",
        reason: "Seconda soglia tecnica superata.",
      },
    ],
    new Date("2026-06-08T14:00:00.000Z"),
  )[0];

  assert.ok(original);
  assert.ok(next);
  assert.equal(
    shouldUpdateExistingIssue(
      { title: original.title, body: renderIssueBody(original) },
      next,
    ),
    true,
  );
});

function runDryMonitor(...args: string[]) {
  const script = fileURLToPath(new URL("./check-source-health.ts", import.meta.url));
  return spawnSync(process.execPath, [script, "--dry-run", ...args], {
    encoding: "utf8",
    env: {
      ...process.env,
      SOURCE_HEALTH_AUDIT_PATH: "",
      SOURCE_HEALTH_URL: "",
      SOURCE_HEALTH_SKIP_UNCONFIGURED: "",
    },
  });
}

test("unconfigured monitor makes no healthy claim", () => {
  const result = runDryMonitor();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stderr, /Source health not checked: no endpoint or audit file configured/);
  assert.doesNotMatch(result.stdout, /No source-health anomalies/);
});

test("configured inputs distinguish no observations from checked sources", async () => {
  const dir = await mkdtemp(join(tmpdir(), "source-health-status-"));
  try {
    const audit = join(dir, "audit.json");
    for (const emptyPayload of [{ sources: [] }, { sources: [{ source: "albo", status: "unrecognized" }] }]) {
      await writeFile(audit, JSON.stringify(emptyPayload));
      const empty = runDryMonitor("--audit-file", audit);
      assert.equal(empty.status, 0, empty.stderr);
      assert.match(empty.stderr, /Source health not verified: input contains no usable source observations/);
      assert.doesNotMatch(empty.stdout, /No source-health anomalies/);
    }

    await writeFile(audit, JSON.stringify({ sources: [{ source: "albo", status: "ok" }] }));
    const checked = runDryMonitor("--audit-file", audit);
    assert.equal(checked.status, 0, checked.stderr);
    assert.match(checked.stdout, /Source health evaluated: 1 valid observation/);
    assert.match(checked.stdout, /No source-health anomalies requiring issue updates/);
    assert.doesNotMatch(checked.stderr, /not checked|not verified/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

const moment = Date.parse("2026-12-16T18:00:00Z");
const at = (hours: number) => new Date(moment - hours * 3600000).toISOString();
const success = {
  id: 21,
  event: "schedule",
  head_branch: "main",
  status: "completed",
  conclusion: "success",
  created_at: at(8),
  updated_at: at(7),
};
const failed = {
  ...success,
  id: 22,
  created_at: at(4),
  updated_at: at(3),
  conclusion: "failure",
};

test("scheduled monitor ignores PR successes and keeps the last failure during a retry", async () => {
  const read = async (path: string) =>
    path.endsWith("/jobs")
      ? {
          jobs: [
            {
              steps: [
                {
                  name: "Propose changed public series",
                  conclusion: "failure",
                },
              ],
            },
          ],
        }
      : {
          workflow_runs: [
            success,
            failed,
            { ...success, id: 23, event: "pull_request", created_at: at(2) },
            {
              ...success,
              id: 24,
              created_at: at(1),
              status: "in_progress",
              conclusion: null,
            },
          ],
        };
  const row = await inspect(feeds[2], moment, read);
  assert.equal(row.latest?.id, 24);
  assert.equal(row.success?.id, 21);
  assert.equal(row.alert, true);
  assert.match(row.state, /proposta.*runs\/22/);
});

test("first scheduled cycle has a grace period, disabled and overdue flows alert", async () => {
  const check = (age: number, state = "active") =>
    inspect(feeds[1], moment, async (path) =>
      path.endsWith(".yml")
        ? { state, created_at: at(age) }
        : { workflow_runs: [] },
    );
  assert.equal((await check(2)).alert, false);
  assert.equal((await check(49)).alert, true);
  assert.equal((await check(1, "disabled_manually")).alert, true);
  const old = await inspect(feeds[2], moment, async (path) =>
    path.endsWith(".yml")
      ? { state: "active", created_at: at(100) }
      : { workflow_runs: [{ ...success, created_at: at(40) }] },
  );
  assert.equal(old.alert, true);
});

test("a skipped reading is not a successful Albo observation", async () => {
  const row = await inspect(feeds[0], moment, async (path) =>
    path.endsWith("/jobs")
      ? {
          jobs: [
            {
              steps: [
                {
                  name: "Fetch current aggregate counts from the official Albo",
                  conclusion: "skipped",
                },
              ],
            },
          ],
        }
      : { workflow_runs: [success] },
  );
  assert.equal(row.alert, true);
  assert.match(row.state, /non confermata/);
  assert.equal(row.success, undefined);
});

test("Albo keeps the last confirmed reading behind a skipped run", async () => {
  const prior = { ...success, id: success.id + 1, created_at: at(8) };
  const row = await inspect(feeds[0], moment, async (path) =>
    path.endsWith("/jobs")
      ? {
          jobs: [
            {
              steps: [
                {
                  name: "Fetch current aggregate counts from the official Albo",
                  conclusion: path.includes(`/${prior.id}/`) ? "success" : "skipped",
                },
              ],
            },
          ],
        }
      : { workflow_runs: [success, prior] },
  );
  assert.equal(row.latest?.id, success.id);
  assert.equal(row.success?.id, prior.id);
  assert.equal(row.alert, true);
});

test("Rome guard skips are neutral only behind a fresh confirmed Albo reading", async () => {
  const now = Date.parse("2026-12-21T00:29:00Z");
  const latest = { ...success, id: 33, created_at: "2026-12-20T22:19:04Z", updated_at: "2026-12-20T22:19:24Z" };
  const earlier = { ...success, id: 32, created_at: "2026-12-20T18:18:00Z", updated_at: "2026-12-20T18:19:00Z" };
  const get = (guardAt: string, runs = [latest, earlier], guardEnd = guardAt) =>
    inspect(feeds[0], now, async (path) => {
      if (path === "runs/33/jobs") return { jobs: [{ steps: [
        { name: "Check Rome monitoring window", conclusion: "success",
          started_at: guardAt, completed_at: guardEnd },
        { name: "Fetch current aggregate counts from the official Albo", conclusion: "skipped" },
      ] }] };
      if (path === "runs/32/jobs") return { jobs: [{ steps: [
        { name: "Fetch current aggregate counts from the official Albo", conclusion: "success" },
      ] }] };
      if (path.endsWith("/jobs")) return { jobs: [] };
      return { workflow_runs: runs };
    });
  const night = "2026-12-20T22:19:20Z";
  const expected = await get(night);
  assert.equal(expected.alert, false);
  assert.match(expected.state, /Pausa prevista/);
  assert.equal(expected.success?.id, earlier.id);
  assert.equal((await get("2026-12-20T19:19:20Z")).alert, true);
  assert.equal((await get("2026-12-20T19:59:59Z", [latest, earlier], "2026-12-20T20:00:00Z")).alert, true);
  assert.equal((await get(night, [latest])).alert, true);
  assert.equal((await get(night, [latest, { ...earlier, created_at: "2026-12-19T18:18:00Z" }])).alert, true);
  const recentFailure = { ...failed, id: 34, created_at: "2026-12-20T19:18:00Z" };
  assert.match((await get(night, [latest, recentFailure, earlier])).state, /Errore/);
});

test("metadata failures are isolated, private error text never reaches the register", async () => {
  const result = await report(moment, async (path) => {
    if (path.includes("anac-bdncp")) throw new Error("sensitive content");
    if (path.endsWith("/jobs"))
      return {
        jobs: [
          {
            steps: [
              {
                name: "Fetch current aggregate counts from the official Albo",
                conclusion: "success",
              },
            ],
          },
        ],
      };
    return { workflow_runs: [success] };
  }, async () => "—");
  assert.equal(result.alerts.length, 1);
  assert.doesNotMatch(result.markdown, /sensitive content/);
  assert.match(result.markdown, /1 su 17/);
  assert.equal(result.unavailable, false);
});

test("Actions metadata failure diagnostics retain only safe observed reasons", async () => {
  const prior = globalThis.fetch;
  const calls: string[] = [];
  globalThis.fetch = (async (input, init) => {
    const url = String(input);
    calls.push(url);
    assert.equal(new Headers(init?.headers).get("authorization"), null);
    if (url.includes("albo-ingestion")) return new Response("do not expose body", {
      status: 403, headers: { "x-ratelimit-remaining": "0" },
    });
    if (url.includes("delibere-ingestion")) return new Response("private response", { status: 403 });
    if (url.includes("anac-bdncp-sync")) return new Response("do not expose body", { status: 429 });
    if (url.includes("pnrr-static")) return new Response("not JSON private");
    if (url.includes("climate-data")) return Response.json({ unexpected: "private" });
    if (url.includes("open-data-carburanti")) throw new DOMException("private timeout", "TimeoutError");
    throw new Error("sensitive exception");
  }) as typeof fetch;
  try {
    const result = await report(moment, undefined, async () => "—");
    assert.equal(result.unavailable, true);
    assert.equal(calls.length, feeds.length);
    assert.equal(result.alerts.length, feeds.length);
    const line = (label: string) => result.markdown.split("\n").find(l => l.startsWith("| " + label + " |")) ?? "";
    assert.match(line("Albo pretorio"), /HTTP 403 · limite richieste dichiarato/);
    assert.match(line("Delibere"), /HTTP 403/);
    assert.doesNotMatch(line("Delibere"), /limite richieste/);
    assert.match(line("Contratti ANAC"), /HTTP 429 · limite richieste dichiarato/);
    assert.match(line("PNRR"), /risposta non interpretabile come JSON/);
    assert.match(line("Clima"), /struttura metadati non valida/);
    assert.match(line("Archivio carburanti"), /scadenza richiesta/);
    assert.match(line("Ambiente"), /trasporto non disponibile/);
    assert.doesNotMatch(result.markdown, /private|sensitive|do not expose/);
    let writes = 0;
    await assert.rejects(publishHealth(false, async () => { writes++; return {}; }, async () => result),
      /registro precedente conservato/);
    assert.equal(writes, 0);
    assert.equal(calls.length, feeds.length);
  } finally { globalThis.fetch = prior; }
});

test("the tracker preserves manual text and refuses missing or repeated markers", async () => {
  const body =
    "Manual\n<!-- scheduled-health:start -->\nold\n<!-- scheduled-health:end -->\nFooter";
  const expected = body.replace("old", "new");
  assert.equal(replaceReport(body, "new"), expected);
  assert.throws(() => replaceReport(body + body, "new"));
  assert.throws(() => replaceReport("manual", "new"));
  const writes: string[] = [];
  const request = async (_path: string, init?: RequestInit) => {
    if (init) writes.push(JSON.parse(String(init.body)).body);
    return { body };
  };
  const build = async () => ({
    markdown: "new",
    alerts: [],
    unavailable: false,
  });
  await publishHealth(true, request, build);
  await publishHealth(false, request, async () => ({
    ...(await build()),
    markdown: "old",
  }));
  assert.deepEqual(writes, []);
  await publishHealth(false, request, build);
  assert.deepEqual(writes, [expected]);
  await assert.rejects(
    publishHealth(false, request, async () => ({
      ...(await build()),
      unavailable: true,
    })),
  );
  assert.equal(writes.length, 1);
});

test("manual reports never sync issues and an all-source outage is visible", async () => {
  assert.equal(parseArgs(["--scheduled-report"]).dryRun, true);
  const result = await report(moment, async () => {
    throw new Error("offline");
  });
  assert.equal(result.unavailable, true);
  assert.equal(result.alerts.length, feeds.length);
});

test("OpenCUP coverage distinguishes stale copies from successful jobs", () => {
  const valid = {
    projects_with_cup: 30,
    projects_with_opencup_fresh: 0,
    projects_with_opencup_stale: 30,
    projects_pending_opencup: 0,
  };
  assert.match(openCupCoverage(valid), /0\/30 aggiornate, 30 non aggiornate/);
  assert.match(openCupCoverage({ ...valid, projects_with_opencup_stale: 29, projects_pending_opencup: 1 }), /29 non aggiornate, 1 in attesa/);
  assert.match(openCupCoverage({ ...valid, projects_with_opencup_fresh: 1 }), /non verificabile/);
  assert.match(openCupCoverage({ ...valid, projects_with_cup: "30" }), /non verificabile/);
  assert.match(openCupCoverage(null), /non verificabile/);
});

test("control register flags partial or absent OpenCUP evidence even after a successful run", async () => {
  const snapshot = (fresh: number) => openCupCoverage({
    projects_with_cup: 30, projects_with_opencup_fresh: fresh,
    projects_with_opencup_stale: 30 - fresh, projects_pending_opencup: 0,
  });
  assert.equal(snapshotAlert(snapshot(30)), false);
  assert.equal(snapshotAlert(snapshot(29)), true);
  assert.equal(snapshotAlert(openCupCoverage(null)), true);
  const state = await report(moment, async () => ({ workflow_runs: [success] }),
    async id => id === "lamezia-pnrr-static-data" ? snapshot(0) : "—");
  assert.ok(state.alerts.some(row => row.label === "PNRR" && row.state.includes("copia da verificare")));
});

test("recurring failures remain visible behind the latest success", async () => {
  const state = await report(moment, async () => ({ workflow_runs: [success,
    { ...failed, created_at: at(10) }, { ...failed, id: 25, created_at: at(11) }] }),
    async () => "—");
  assert.match(state.markdown, /errori ricorrenti 2\/3/);
});

test("draft inactivity, unresolved conflicts and unknown mergeability remain distinct", () => {
  const first = { number: 10, isDraft: true, updatedAt: at(100), mergeable: "CONFLICTING" };
  const msg = queueStatus([first, { ...first, number: 11, isDraft: false, mergeable: "UNKNOWN" }], moment);
  assert.match(msg, /Conflitti 1 \(#10\)/);
  assert.match(msg, /incerto 1 \(#11\)/);
  assert.match(msg, /72 ore 1 \(#11\)/);
  assert.throws(() => queueStatus([first, first], moment));
});

test("deployment identity checks the repository, origin and full revision", () => {
  const url = "https://lamezia-trasparente.pages.dev";
  const sample = { publicUrl: url, repository: "colazeta/Lamezia-Trasparente-Monitor",
    commitSha: "a".repeat(40), createdAt: at(1) };
  assert.match(productionStatus(sample, sample.commitSha, url), /Allineata/);
  assert.match(productionStatus(sample, "b".repeat(40), url), /Divergenza/);
  assert.throws(() => productionStatus({ ...sample, publicUrl: "https://example.org" }, sample.commitSha, url));
  assert.throws(() => productionStatus({ ...sample, repository: "wrong" }, sample.commitSha, url));
});

test("MIMIT snapshot reports extraction day and flags stale or future copies in Rome", () => {
  const localMidnight = Date.parse("2026-12-29T23:10:00Z");
  assert.equal(fuelSnapshot("2026-12-29", localMidnight), "Prezzi delle 8 · 2026-12-29");
  assert.equal(fuelSnapshot("2026-12-28", localMidnight), "Prezzi delle 8 · 2026-12-28 · estrazione non recente");
  assert.equal(fuelSnapshot("2026-12-31", localMidnight), "Prezzi delle 8 · 2026-12-31 · data futura da verificare");
  assert.equal(fuelSnapshot("2026-02-31", localMidnight), "Data assente");
  assert.equal(fuelSnapshot(null, localMidnight), "Data assente");
  assert.equal(snapshotAlert(fuelSnapshot("2026-12-29", localMidnight)), false);
  assert.equal(snapshotAlert(fuelSnapshot("2026-12-28", localMidnight)), true);
  assert.equal(snapshotAlert(fuelSnapshot("2026-12-31", localMidnight)), true);
});

test("MIMIT archive reads the actual newest year and flags stale, future or unreadable independent evidence", async () => {
  const moment=Date.parse("2027-01-02T10:00:00Z");
  const names=["2026_0","2026_daily","2027_daily"];
  const groups=(day:string)=>({"Benzina self":[1.9,1.9,[["1","Test","Via",null,null,1.9,day+"T07:30:00"]]]});
  const calls:string[]=[];
  const read=async(name:string)=>{calls.push(name);return {"2027-01-01":groups("2027-01-01")};};
  const current=await fuelArchiveSnapshot(names,names,read,moment);
  assert.equal(current,"Archivio MIMIT · 2027-01-01");
  assert.equal(snapshotAlert(current),false);
  assert.deepEqual(calls,["2027_daily"]);
  const stale=await fuelArchiveSnapshot(names.slice(0,2),names.slice(0,2),async n=>n==="2026_0"?{"2026-12-25":groups("2026-12-25")}:{"2026-12-30":groups("2026-12-30")},moment);
  assert.equal(stale,"Archivio MIMIT · 2026-12-30 · estrazione non recente");
  assert.equal(snapshotAlert(stale),true);
  const future=await fuelArchiveSnapshot(names,names,async()=>({"2027-01-03":groups("2027-01-03")}),moment);
  assert.equal(future,"Archivio MIMIT · 2027-01-03 · data futura da verificare");
  assert.equal(snapshotAlert(future),true);
  for (const invalid of [
    await fuelArchiveSnapshot(names, names.slice(0,2),read,moment),
    await fuelArchiveSnapshot([...names,"../outside"],[...names,"../outside"],read,moment),
    await fuelArchiveSnapshot(names,names,async()=>({"2026-12-31":groups("2026-12-31")}),moment),
    await fuelArchiveSnapshot(names,names,async()=>({"2027-01-01":{}}),moment),
    await fuelArchiveSnapshot(names,names,async()=>({"2027-01-01":groups("2026-12-20")}),moment),
    await fuelArchiveSnapshot(names,names,async()=>{throw Error("unavailable");},moment),
  ]) { assert.equal(invalid,"Copia non leggibile"); assert.equal(snapshotAlert(invalid),true); }
});

test("scheduled monitor checks archive evidence independently of the daily workflow result", async () => {
  const state = await report(moment, async()=>({workflow_runs:[success]}), async id =>
    id==="open-data-carburanti" ? "Archivio MIMIT · 2026-12-30 · estrazione non recente" :
    id==="carburanti" ? "Prezzi delle 8 · 2027-01-01" : "—");
  assert.ok(state.alerts.some(row=>row.label==="Archivio carburanti" && row.state.includes("copia da verificare")));
  assert.ok(!state.alerts.some(row=>row.label==="Prezzi carburanti"));
  assert.match(state.markdown,/\| Archivio carburanti \| Ciclo riuscito · copia da verificare \|[^\n]*Archivio MIMIT · 2026-12-30/);
});

test("scheduled inventory includes every other cron workflow and real snapshot evidence", async () => {
  const { readdir, readFile } = await import("node:fs/promises");
  const workflows = new URL("../.github/workflows/", import.meta.url);
  const items = [];
  for (const name of await readdir(workflows)) {
    if (!/\.ya?ml$/.test(name) || name === "source-health.yml") continue;
    if (/^  schedule:/m.test(await readFile(new URL(name, workflows), "utf8")))
      items.push(name.replace(/\.ya?ml$/, ""));
  }
  assert.deepEqual([...feeds.map(([id]) => id)].sort(), items.sort());
  const state = await report(moment, async () => ({ workflow_runs: [success] }));
  assert.match(state.markdown, /OpenCUP nella copia: \d+\/\d+ aggiornate/);
  assert.match(state.markdown, /Ultimo mese · \d{4}-\d{2}/);
  assert.match(state.markdown,/\| Archivio carburanti \|[^\n]*Archivio MIMIT · \d{4}-\d{2}-\d{2}/);
  assert.doesNotMatch(state.markdown, /Copia non leggibile|Data assente/);
});

test("acquisition, observation and release dates remain independent", async () => {
  const { evidenceTimes, chronology } = await import("./sourceChronology");
  const derived = evidenceTimes("municipal", { metadata: {
    resource_last_modified: "2026-12-21T18:17:23+01:00", generated_at: "2026-12-22",
  } });
  assert.equal(derived.modified, "2026-12-21 17:17");
  assert.equal(derived.acquired, undefined);
  assert.equal(derived.read, undefined);
  assert.equal(derived.generated, "2026-12-22");
  assert.equal(evidenceTimes("observedAt", {observedAt:"2026-02-31"}).read, undefined);
  assert.equal(evidenceTimes("lastSuccessAt", {lastAttemptAt:"2026-12-27"}).acquired, undefined);
  const stale = evidenceTimes("acquired_at", { projects: [
    { opencup_acquisition: { acquired_at: "2026-12-17", status_observed_at: "2026-12-27" } },
    { opencup_acquisition: { acquired_at: "2026-09-01" } },
  ] });
  assert.equal(stale.acquired, "2026-12-17");
  const view = await chronology();
  assert.match(view, /OpenCUP/);
  assert.doesNotMatch(view, /Copia illeggibile/);
  assert.equal(view.split("\n").filter(x => x.startsWith("| ") && x.endsWith("— |")).length, 14);
});

test("publish confirmation requires live SHA, successful Pages and complete comparison", async () => {
  const { verifiedRelease, chronology } = await import("./sourceChronology");
  const live = "a".repeat(40), local = "b".repeat(40);
  const run = { head_sha: live, conclusion: "success", updated_at: "2026-12-26T21:40:00Z",
    head_branch: "main", path: ".github/workflows/cloudflare-pages-deploy.yml" };
  const diff = { status: "ahead", behind_by: 0, base_commit: {sha:live},
    files: [{filename:"new", previous_filename:"data/public/albo/registro.json"}] };
  assert.equal(verifiedRelease(live, local, {...run, conclusion:"cancelled"}, diff), undefined);
  assert.equal(verifiedRelease(live, local, {...run, head_sha:local}, diff), undefined);
  assert.equal(verifiedRelease(live, local, run, {...diff, behind_by:1}), undefined);
  assert.equal(verifiedRelease(live, local, run, {...diff, files:Array(300).fill(diff.files[0])}), undefined);
  const proof = verifiedRelease(live, local, run, diff);
  assert.ok(proof);
  const view = await chronology(proof);
  assert.match(view, /Registro Albo .*Copia diversa/);
  assert.match(view, /Aeroporto .*2026-12-26 21:40/);
  assert.equal(verifiedRelease(live, live, run, undefined)?.changed.size, 0);
});

test("Albo copy lag requires comparable changed active count, not age alone", () => {
  const officialUrl = "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/igrid/4531/3713";
  const now = Date.parse("2026-12-29T18:00:00Z");
  const aggregate = { schemaVersion: 1, provider: "jcitygov", officialUrl, observedAt: "2026-12-21T16:50:20.135Z", total: 2, categoryCounts: [{category: "Atti amministrativi", count: 2}] };
  const registry = { schemaVersion: "albo-registro.v1", officialUrl, observedAt: "2026-12-29T08:39:24.212Z", records: [
    { number: "2026/1", source: "jcitygov", start: "2026-12-10", end: "2026-12-29" },
    { number: "2026/2", source: "tinnvision", start: "2026-09-10", end: "2026-09-22" },
  ] };
  const alert = (a: unknown, r: unknown) => snapshotAlert(alboCopyStatus(a, r, now));
  assert.match(alboCopyStatus(aggregate, registry, now), /2 contro 1 nel registro del 2026-12-29/);
  assert.equal(alert(aggregate, registry), true);
  assert.equal(alert({...aggregate, total: 1, categoryCounts: [{category: "Atti amministrativi", count: 1}]}, registry), false);
  assert.equal(alert({...aggregate, observedAt: "2026-12-29T07:30:00Z"}, registry), false);
  assert.equal(alert({...aggregate, observedAt: "2026-12-29T17:00:00Z"}, registry), false);
  assert.equal(alboCopyStatus(aggregate, {...registry, records: [...registry.records, registry.records[0]]}, now), "Albo: confronto non verificabile");
  assert.equal(alboCopyStatus(aggregate, {...registry, records: [registry.records[0], {...registry.records[1], end: "2026-12-29"}]}, now), "Albo: confronto non verificabile");
});
