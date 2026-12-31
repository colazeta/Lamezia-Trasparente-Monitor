import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CYCLES_SCHEMA,
  collectActiveRuns,
  REGISTRY_BRANCH_PREFIX,
  REGISTRY_SCHEMA,
  findCollisions,
  runCycle,
  scoreDomain,
  selectDomain,
  selectRegistryProposal,
  summaryMarkdown,
  updatePriorities,
  validateRegistry,
} from "./civicOperations.mjs";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);
const NOW = "2026-12-30T00:00:00.000Z";

function makeDomain(overrides = {}) {
  return {
    id: "dominio-test",
    label: "Dominio test",
    enabled: true,
    kind: "manual",
    cadenceHours: 1,
    priority: 50,
    gapPriority: 50,
    updateLikelihood: 0.5,
    paths: ["data/public/test.json"],
    source: {
      publisher: "Comune di Lamezia Terme",
      type: "official-municipal",
      url: "https://www.comune.lamezia-terme.cz.it/",
    },
    publication: "manual-review",
    lastCheckedAt: null,
    lastAcquiredAt: null,
    lastActualUpdateAt: null,
    lastPublishedAt: null,
    lastSelectedAt: null,
    lastSourceRunAt: null,
    lastOutcome: null,
    consecutiveFailures: 0,
    gaps: [],
    technicalIssues: [],
    ...overrides,
  };
}

function makeRegistry(domains) {
  return {
    schemaVersion: REGISTRY_SCHEMA,
    policy: { coordinatorMerges: false },
    createdAt: NOW,
    updatedAt: NOW,
    domains,
    totals: { cycles: 0, byOutcome: {}, publicationsVerified: 0 },
    latestCycle: null,
    nextPriorities: [],
    technicalIssues: [],
  };
}

function makeArgs(overrides = {}) {
  return {
    registry: makeRegistry([makeDomain()]),
    cycles: [],
    now: NOW,
    cycleId: "run-1",
    openPrs: [],
    activeRuns: [],
    apply: true,
    ...overrides,
  };
}

function eligiblePr(overrides = {}) {
  return {
    number: 101,
    headRefName: `${REGISTRY_BRANCH_PREFIX}12345`,
    isDraft: true,
    author: { login: "github-actions[bot]" },
    headRepositoryOwner: { login: "colazeta" },
    labels: [{ name: "automerge:off" }],
    files: [],
    url: "https://github.com/colazeta/Lamezia-Trasparente-Monitor/pull/101",
    ...overrides,
  };
}

test("registry valido, primo ciclo e latest cycle documentati", async () => {
  const registry = JSON.parse(
    await readFile(
      path.join(ROOT, "scripts/operations/civic-cycles.json"),
      "utf8",
    ),
  );
  const initialHistory = JSON.parse(
    await readFile(
      path.join(ROOT, "scripts/operations/cycles/2026-12-29.json"),
      "utf8",
    ),
  );
  const organiSnapshot = JSON.parse(
    await readFile(
      path.join(ROOT, "data/sources/organi-istituzionali-source-snapshot.json"),
      "utf8",
    ),
  );
  const commissionsSnapshot = JSON.parse(
    await readFile(
      path.join(
        ROOT,
        "data/sources/organi-istituzionali-commissioni-2025-source-snapshot.json",
      ),
      "utf8",
    ),
  );
  assert.deepEqual(validateRegistry(registry), []);
  assert.equal(registry.policy.coordinatorMerges, false);
  assert.equal(registry.policy.registryPullRequests, "draft-only");
  assert.equal(
    registry.domains.find((domain) => domain.id === "delibere-comunali").kind,
    "monitor",
  );
  assert.equal(
    registry.domains.find((domain) => domain.id === "delibere-comunali")
      .command,
    undefined,
  );
  assert.equal(organiSnapshot.checkedAt, "2026-07-04");
  assert.equal(commissionsSnapshot.checkedAt, "2026-07-05");
  assert.ok(registry.nextPriorities.length > 0);
  assert.equal(initialHistory.schemaVersion, CYCLES_SCHEMA);
  const initialCycle = initialHistory.cycles.find(
    (item) => item.id === "manual-delibere-20261229T203456Z",
  );
  assert.equal(initialCycle.recordsExamined, 52);
  assert.equal(initialCycle.recordsAdded, 0);
  assert.equal(initialCycle.outcome, "no-change");
  assert.equal(initialCycle.acquisition.status, "completed-read-only");
  assert.equal(initialCycle.publication.status, "not-needed");
  assert.equal(initialCycle.skippedDomains[0].collisions[0].id, 2440);
  const latestHistory = JSON.parse(
    await readFile(path.join(ROOT, registry.latestCycle.file), "utf8"),
  );
  const latestCycle = latestHistory.cycles.find(
    (item) => item.id === registry.latestCycle.id,
  );
  assert.ok(latestCycle);
  assert.equal(latestCycle.finishedAt, registry.latestCycle.at);
  const scoutingHistory = JSON.parse(
    await readFile(
      path.join(ROOT, "scripts/operations/cycles/2026-12-30.json"),
      "utf8",
    ),
  );
  const organiCycle = scoutingHistory.cycles.find(
    (item) => item.id === "manual-organi-20261230T074259Z",
  );
  assert.equal(organiCycle.evidence.parserTests, 4);
  assert.equal(organiCycle.evidence.decree.number, "11");
  assert.equal(organiCycle.evidence.decree.directActAcquired, false);
});

test("validazione fail-closed su policy, comandi, workflow e path", () => {
  assert.match(validateRegistry(makeRegistry([makeDomain()])).join(";"), /^$/);
  assert.ok(
    validateRegistry({
      ...makeRegistry([makeDomain()]),
      policy: { coordinatorMerges: true },
    }).length > 0,
  );
  assert.ok(
    validateRegistry(
      makeRegistry([makeDomain({ kind: "command", command: "rm -rf" })]),
    ).length > 0,
  );
  assert.ok(
    validateRegistry(
      makeRegistry([
        makeDomain({
          kind: "monitor",
          workflow: "unknown.yml",
          workflowName: "Unknown",
        }),
      ]),
    ).length > 0,
  );
  assert.ok(
    validateRegistry(makeRegistry([makeDomain({ paths: ["../outside.json"] })]))
      .length > 0,
  );
  assert.ok(
    validateRegistry(
      makeRegistry([makeDomain({ paths: ["/tmp/outside.json"] })]),
    ).length > 0,
  );
  assert.ok(
    validateRegistry(makeRegistry([makeDomain(), makeDomain()])).length > 0,
  );
});

test("score e priorità considerano cadenza, gap e fallimenti", () => {
  const base = makeDomain({
    lastCheckedAt: "2026-12-29T20:00:00.000Z",
    lastActualUpdateAt: "2026-12-20T00:00:00.000Z",
  });
  const baseScore = scoreDomain(base, NOW);
  assert.ok(scoreDomain({ ...base, consecutiveFailures: 1 }, NOW) > baseScore);
  assert.ok(
    scoreDomain({ ...base, gapPriority: base.gapPriority + 20 }, NOW) >
      baseScore,
  );
  assert.ok(
    scoreDomain({ ...base, lastCheckedAt: "2026-12-29T12:00:00.000Z" }, NOW) >
      baseScore,
  );
  assert.throws(
    () => scoreDomain(base, "not-a-date"),
    /Timestamp now non valido/,
  );
  const registry = makeRegistry([
    base,
    makeDomain({ id: "altro-dominio", priority: 90 }),
  ]);
  const priorities = updatePriorities(registry, NOW);
  assert.equal(priorities, registry.nextPriorities);
  assert.ok(priorities.length <= 3);
  assert.deepEqual(
    priorities.map((item) => item.score),
    [...priorities.map((item) => item.score)].sort((a, b) => b - a),
  );
});

test("rotazione deterministica e rispetto della cadenza", () => {
  const first = makeDomain({ id: "a-domain" });
  const second = makeDomain({ id: "b-domain" });
  const registry = makeRegistry([second, first]);
  assert.equal(
    selectDomain(registry, NOW, [], []).selected.domain.id,
    "a-domain",
  );
  const recent = makeDomain({
    lastCheckedAt: "2026-12-29T23:30:00.000Z",
    cadenceHours: 1,
  });
  assert.equal(
    selectDomain(makeRegistry([recent]), NOW, [], []).selected,
    null,
  );
  assert.equal(
    selectDomain(makeRegistry([recent]), NOW, [], [], "dominio-test").selected
      .domain.id,
    "dominio-test",
  );
  assert.throws(
    () => selectDomain(makeRegistry([recent]), NOW, [], [], "missing-domain"),
    /non disponibile/,
  );
});

test("collisioni PR e run attivi escludono il lavoro duplicato", () => {
  const colliding = makeDomain({
    id: "first-domain",
    priority: 100,
    paths: ["data/public/shared.json"],
  });
  const available = makeDomain({
    id: "second-domain",
    priority: 90,
    paths: ["data/public/other.json"],
  });
  const openPrs = [
    {
      number: 42,
      headRefName: "data/refresh",
      files: [{ path: "data/public/shared.json" }],
      url: "https://example.test/pr/42",
    },
  ];
  const selection = selectDomain(
    makeRegistry([colliding, available]),
    NOW,
    openPrs,
    [],
  );
  assert.equal(selection.selected.domain.id, "second-domain");
  assert.equal(selection.skippedDomains[0].domainId, "first-domain");
  assert.equal(selection.skippedDomains[0].collisions[0].type, "pr");
  const monitor = makeDomain({
    kind: "monitor",
    workflow: "delibere-ingestion.yml",
    workflowName: "Delibere del Comune",
  });
  const runs = [
    {
      databaseId: 99,
      path: ".github/workflows/delibere-ingestion.yml@main",
      html_url: "https://example.test/run/99",
    },
  ];
  assert.equal(findCollisions(monitor, [], runs)[0].type, "run");
  const overridden = selectDomain(
    makeRegistry([colliding]),
    NOW,
    openPrs,
    [],
    "first-domain",
  );
  assert.equal(overridden.selected, null);
  assert.equal(overridden.skippedDomains.length, 1);
});

test("lettura run attivi pagina senza ignorare o duplicare evidence", async () => {
  const pages = [];
  const runs = await collectActiveRuns(async (status, page) => {
    pages.push([status, page]);
    const items =
      status === "in_progress"
        ? Array.from({ length: 101 }, (_, index) => ({ id: index + 1 }))
        : [{ id: 102 }];
    const start = (page - 1) * 100;
    return {
      total_count: items.length,
      workflow_runs: items.slice(start, start + 100),
    };
  });
  assert.equal(runs.length, 102);
  assert.deepEqual(pages, [
    ["in_progress", 1],
    ["in_progress", 2],
    ["queued", 1],
  ]);
  await assert.rejects(
    collectActiveRuns(async (status) => ({
      total_count: status === "in_progress" ? 2 : 0,
      workflow_runs: status === "in_progress" ? [{ id: 1 }, { id: 1 }] : [],
    })),
    /duplicato/,
  );
  await assert.rejects(
    collectActiveRuns(async (status, page) => ({
      total_count: status === "in_progress" ? (page === 1 ? 2 : 3) : 0,
      workflow_runs: status === "in_progress" ? [{ id: page }] : [],
    })),
    /modificato durante la lettura/,
  );
});

test("dry-run non muta il registro e non esegue comandi", async () => {
  const registry = makeRegistry([
    makeDomain({ kind: "command", command: "delibere-check" }),
  ]);
  const snapshot = structuredClone(registry);
  let calls = 0;
  const result = await runCycle(
    makeArgs({
      registry,
      apply: false,
      executeCommand: async () => {
        calls += 1;
        return { recordsAdded: 1 };
      },
    }),
  );
  assert.equal(calls, 0);
  assert.equal(result.changed, false);
  assert.equal(result.plan.domainId, "dominio-test");
  assert.deepEqual(registry, snapshot);
  assert.match(summaryMarkdown(result), /Dry-run: nessun comando eseguito/);
});

test("acquisizione live aggiorna solo evidence di lettura", async () => {
  const registry = makeRegistry([
    makeDomain({ kind: "command", command: "delibere-check" }),
  ]);
  const result = await runCycle(
    makeArgs({
      registry,
      executeCommand: async (command, domainId) => {
        assert.equal(command, "delibere-check");
        assert.equal(domainId, "dominio-test");
        return { recordsExamined: 52, recordsAdded: 0 };
      },
    }),
  );
  const domain = result.registry.domains[0];
  assert.equal(result.cycle.outcome, "no-change");
  assert.equal(result.cycle.acquisition.status, "completed-read-only");
  assert.equal(result.cycle.recordsExamined, 52);
  assert.equal(result.cycle.recordsAdded, 0);
  assert.equal(result.cycle.publication.status, "manual-review");
  assert.equal(domain.lastAcquiredAt, NOW);
  assert.equal(domain.lastActualUpdateAt, null);
  assert.equal(registry.domains[0].lastAcquiredAt, null);
  assert.equal(result.registry.totals.cycles, 1);
});

test("validazione offline non simula una nuova acquisizione", async () => {
  const registry = makeRegistry([
    makeDomain({
      kind: "command",
      command: "commissions-snapshot-check",
      publication: "read-only",
    }),
  ]);
  const result = await runCycle(
    makeArgs({ registry, executeCommand: async () => ({}) }),
  );
  assert.equal(result.cycle.acquisition.status, "validated-offline");
  assert.equal(result.cycle.publication.status, "not-published");
  assert.equal(result.registry.domains[0].lastAcquiredAt, null);
  assert.match(result.cycle.notes[0], /nessuna nuova acquisizione/);
});

test("fallimento comando resta sanitizzato e incrementa i fallimenti", async () => {
  const registry = makeRegistry([
    makeDomain({ kind: "command", command: "delibere-check" }),
  ]);
  const result = await runCycle(
    makeArgs({
      registry,
      executeCommand: async () => {
        throw new Error("token-segreto-non-registrare");
      },
    }),
  );
  assert.equal(result.cycle.outcome, "command-failure");
  assert.equal(result.registry.domains[0].consecutiveFailures, 1);
  assert.equal(
    result.registry.domains[0].technicalIssues[0].code,
    "command-failed",
  );
  assert.equal(result.registry.domains[0].lastAcquiredAt, null);
  assert.doesNotMatch(JSON.stringify(result), /token-segreto/);
  assert.doesNotMatch(summaryMarkdown(result), /token-segreto/);
});

test("monitor distingue successo, esecuzione, failure e assenza di run", async (t) => {
  const monitor = () =>
    makeDomain({
      kind: "monitor",
      workflow: "delibere-ingestion.yml",
      workflowName: "Delibere del Comune",
      lastSourceRunAt: "2026-12-29T00:46:45Z",
      lastAcquiredAt: "2026-12-29T20:34:56.505Z",
      lastActualUpdateAt: "2026-12-28T09:58:26Z",
    });
  await t.test("successo non certifica pubblicazione", async () => {
    const result = await runCycle(
      makeArgs({
        registry: makeRegistry([monitor()]),
        github: {
          workflowRuns: async () => [
            {
              created_at: NOW,
              status: "completed",
              conclusion: "success",
              html_url: "https://example.test/run/1",
            },
          ],
        },
      }),
    );
    assert.equal(result.cycle.outcome, "existing-success");
    assert.equal(result.cycle.publication.status, "unverified");
    assert.equal(result.cycle.publication.verified, false);
    assert.equal(
      result.registry.domains[0].lastAcquiredAt,
      "2026-12-29T20:34:56.505Z",
    );
    assert.equal(
      result.registry.domains[0].lastActualUpdateAt,
      "2026-12-28T09:58:26Z",
    );
    assert.equal(result.registry.domains[0].lastSourceRunAt, NOW);
  });
  await t.test("run in corso non è un failure", async () => {
    const result = await runCycle(
      makeArgs({
        registry: makeRegistry([monitor()]),
        github: {
          workflowRuns: async () => [
            { created_at: NOW, status: "in_progress", conclusion: null },
          ],
        },
      }),
    );
    assert.equal(result.cycle.outcome, "existing-running");
    assert.equal(result.registry.domains[0].consecutiveFailures, 0);
  });
  await t.test("failure esistente registrata senza dispatch", async () => {
    const result = await runCycle(
      makeArgs({
        registry: makeRegistry([monitor()]),
        github: {
          workflowRuns: async () => [
            { created_at: NOW, status: "completed", conclusion: "failure" },
          ],
        },
      }),
    );
    assert.equal(result.cycle.outcome, "existing-failure");
    assert.equal(result.registry.domains[0].consecutiveFailures, 1);
    assert.equal(
      result.registry.domains[0].technicalIssues[0].code,
      "workflow-failed",
    );
  });
  await t.test("nessun run non cancella evidence precedente", async () => {
    const result = await runCycle(
      makeArgs({
        registry: makeRegistry([monitor()]),
        github: { workflowRuns: async () => [] },
      }),
    );
    assert.equal(result.cycle.outcome, "unobserved");
    assert.equal(
      result.registry.domains[0].lastSourceRunAt,
      "2026-12-29T00:46:45Z",
    );
    assert.equal(result.registry.domains[0].consecutiveFailures, 1);
  });
});

test("dominio manuale richiede review senza acquisition automatica", async () => {
  const result = await runCycle(
    makeArgs({
      executeCommand: async () => {
        throw new Error("non deve essere chiamato");
      },
      github: {
        workflowRuns: async () => {
          throw new Error("non deve essere chiamato");
        },
      },
    }),
  );
  assert.equal(result.cycle.outcome, "review-required");
  assert.equal(result.cycle.acquisition.status, "not-run");
  assert.equal(result.cycle.publication.status, "manual-review");
});

test("nessun dominio eleggibile produce un ciclo esplicito", async () => {
  const recent = makeDomain({ lastCheckedAt: NOW, cadenceHours: 24 });
  const result = await runCycle(makeArgs({ registry: makeRegistry([recent]) }));
  assert.equal(result.cycle.outcome, "no-eligible-domain");
  assert.equal(result.cycle.domainId, null);
  assert.equal(result.cycle.acquisition.status, "not-run");
  assert.equal(result.registry.totals.byOutcome["no-eligible-domain"], 1);
  assert.equal(result.registry.domains[0].lastCheckedAt, NOW);
});

test("cycle ID duplicato è idempotente", async () => {
  const first = await runCycle(makeArgs());
  const snapshot = structuredClone(first.registry);
  const second = await runCycle(
    makeArgs({ registry: first.registry, cycles: first.cycles }),
  );
  assert.equal(second.duplicate, true);
  assert.equal(second.changed, false);
  assert.equal(second.cycles.length, 1);
  assert.deepEqual(second.registry, snapshot);
  assert.equal(second.registry.totals.cycles, 1);
  assert.match(summaryMarkdown(second), /nessun duplicato/);
  await assert.rejects(
    runCycle(makeArgs({ now: "invalid" })),
    /Timestamp now non valido/,
  );
});

test("proposal registry accettata solo se draft, bot, owner e automerge off", () => {
  const pr = eligiblePr();
  assert.equal(selectRegistryProposal([pr], "colazeta"), pr);
  assert.equal(
    selectRegistryProposal(
      [{ ...pr, headRefName: "codex/other", isDraft: false }],
      "colazeta",
    ),
    null,
  );
  for (const candidate of [
    eligiblePr({ isDraft: false }),
    eligiblePr({ labels: [] }),
    eligiblePr({ author: { login: "another-bot" } }),
    eligiblePr({ headRepositoryOwner: { login: "another-owner" } }),
  ]) {
    assert.throws(
      () => selectRegistryProposal([candidate], "colazeta"),
      /stop fail-closed/,
    );
  }
  assert.throws(
    () =>
      selectRegistryProposal(
        [
          pr,
          eligiblePr({
            number: 102,
            headRefName: `${REGISTRY_BRANCH_PREFIX}999`,
          }),
        ],
        "colazeta",
      ),
    /Più PR/,
  );
});

test("summary separa acquisizione, pubblicazione e PR registro", async () => {
  const result = await runCycle(makeArgs());
  result.prUrl = "https://example.test/pr/101";
  const summary = summaryMarkdown(result, "https://example.test/run/12345");
  assert.match(summary, /Acquisizione: not-run/);
  assert.match(summary, /Pubblicazione: manual-review \(verificata: false\)/);
  assert.match(summary, /Run coordinator: https:\/\/example.test\/run\/12345/);
  assert.match(summary, /PR registro: https:\/\/example.test\/pr\/101/);
});

test("workflow orario senza merge o force-push e con test isolati", async () => {
  const workflow = await readFile(
    path.join(ROOT, ".github/workflows/civic-operations.yml"),
    "utf8",
  );
  assert.match(workflow, /cron: ['"]52 \* \* \* \*['"]/);
  assert.match(workflow, /runs-on: ubuntu-latest/);
  assert.match(workflow, /issues: write/);
  assert.match(workflow, /CIVIC_OPERATIONS_ALLOW_PUBLISH/);
  assert.match(workflow, /civicOperations\.test\.mjs/);
  assert.match(workflow, /civicOperations\.cli\.test\.mjs/);
  assert.doesNotMatch(
    workflow,
    /gh\s+pr\s+merge|--auto|force-with-lease|git\s+push[^\n]*--force/,
  );
});
