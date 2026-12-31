import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "civicOperations.mjs",
);
const NOW = "2026-12-30T00:00:00.000Z";
const BRANCH_PREFIX = "data/civic-operations-registry-";

function git(root, args) {
  const result = spawnSync("git", args, { cwd: root, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return result.stdout.trim();
}

function initialRegistry() {
  return {
    schemaVersion: "lt-civic-operations-registry.v1",
    policy: { coordinatorMerges: false },
    createdAt: NOW,
    updatedAt: NOW,
    domains: [
      {
        id: "sedute-e-lavori-commissioni",
        label: "Sedute e lavori delle commissioni",
        enabled: true,
        kind: "manual",
        cadenceHours: 24,
        priority: 85,
        gapPriority: 100,
        updateLikelihood: 0.6,
        paths: ["docs/data-sources/council-and-commission-sessions.md"],
        source: {
          publisher: "Comune di Lamezia Terme",
          type: "official-municipal",
          url: "https://www.comune.lamezia-terme.cz.it/it/unita_organizzative/consiglio-comunale",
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
        gaps: ["Revisione umana richiesta"],
        technicalIssues: [],
      },
    ],
    totals: { cycles: 0, byOutcome: {}, publicationsVerified: 0 },
    latestCycle: null,
    nextPriorities: [],
    technicalIssues: [],
  };
}

function mockGhSource() {
  return `#!/usr/bin/env node
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
const args = process.argv.slice(2);
const stateFile = process.env.MOCK_GH_STATE;
const root = process.env.MOCK_GH_ROOT;
const state = JSON.parse(readFileSync(stateFile, "utf8"));
const save = () => writeFileSync(stateFile, JSON.stringify(state, null, 2) + "\\n");
const cycleFiles = () => readdirSync(path.join(root, "scripts/operations/cycles"))
  .filter((name) => name.endsWith(".json"))
  .sort()
  .map((name) => ({ path: "scripts/operations/cycles/" + name }));
if (args[0] === "pr" && args[1] === "list") {
  process.stdout.write(JSON.stringify(state.pr ? [state.pr] : []));
} else if (args[0] === "api") {
  process.stdout.write(JSON.stringify({ total_count: 0, workflow_runs: [] }));
} else if (args[0] === "pr" && args[1] === "create") {
  const head = args[args.indexOf("--head") + 1];
  state.creates += 1;
  state.pr = {
    number: 101,
    headRefName: head,
    isDraft: args.includes("--draft"),
    author: { login: "github-actions[bot]" },
    headRepositoryOwner: { login: "test" },
    labels: args.includes("automerge:off") ? [{ name: "automerge:off" }] : [],
    files: [{ path: "scripts/operations/civic-cycles.json" }, ...cycleFiles()],
    title: args[args.indexOf("--title") + 1],
    url: "https://example.test/pr/101"
  };
  save();
  process.stdout.write(state.pr.url);
} else if (args[0] === "pr" && args[1] === "edit") {
  state.edits += 1;
  state.pr.files = [{ path: "scripts/operations/civic-cycles.json" }, ...cycleFiles()];
  save();
} else {
  console.error("Unexpected gh " + args.join(" "));
  process.exit(2);
}
`;
}

test("CLI isolato: dry-run, apply, retry, continuità e stop fail-closed", async (t) => {
  const root = mkdtempSync(path.join(tmpdir(), "civic-operations-cli-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const operations = path.join(root, "scripts/operations");
  const cycles = path.join(operations, "cycles");
  const bin = path.join(root, "bin");
  const remote = path.join(root, "remote.git");
  mkdirSync(cycles, { recursive: true });
  mkdirSync(bin, { recursive: true });
  const registryFile = path.join(operations, "civic-cycles.json");
  const dailyFile = path.join(cycles, "2026-12-30.json");
  const stateFile = path.join(root, "mock-gh-state.json");
  const outputFile = path.join(root, "github-output.txt");
  const summaryFile = path.join(root, "github-summary.md");
  writeFileSync(
    registryFile,
    `${JSON.stringify(initialRegistry(), null, 2)}\n`,
  );
  writeFileSync(
    stateFile,
    `${JSON.stringify({ pr: null, creates: 0, edits: 0 }, null, 2)}\n`,
  );
  const mockGh = path.join(bin, "gh");
  writeFileSync(mockGh, mockGhSource());
  chmodSync(mockGh, 0o755);
  spawnSync("git", ["init", "--bare", remote], { encoding: "utf8" });
  git(root, ["init", "-b", "main"]);
  git(root, ["config", "user.name", "Civic Operations Test"]);
  git(root, ["config", "user.email", "civic-operations@example.test"]);
  git(root, ["add", "--", "scripts/operations/civic-cycles.json"]);
  git(root, ["commit", "-m", "Initial registry"]);
  git(root, ["remote", "add", "origin", remote]);
  git(root, ["push", "-u", "origin", "main"]);
  const env = {
    ...process.env,
    PATH: `${bin}:${process.env.PATH}`,
    MOCK_GH_STATE: stateFile,
    MOCK_GH_ROOT: root,
    CIVIC_OPERATIONS_ROOT: root,
    CIVIC_OPERATIONS_APPLY: "true",
    CIVIC_OPERATIONS_ALLOW_PUBLISH: "true",
    CIVIC_OPERATIONS_DOMAIN: "sedute-e-lavori-commissioni",
    GITHUB_REPOSITORY: "test/project",
    GITHUB_OUTPUT: outputFile,
    GITHUB_STEP_SUMMARY: summaryFile,
  };
  const runCli = (runId, expectedStatus = 0, overrides = {}) => {
    const result = spawnSync(process.execPath, [SCRIPT, `--now=${NOW}`], {
      env: { ...env, ...overrides, GITHUB_RUN_ID: runId },
      encoding: "utf8",
      timeout: 30_000,
    });
    assert.equal(result.status, expectedStatus, result.stderr || result.stdout);
    return result;
  };
  const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
  const readState = () => readJson(stateFile);

  await t.test("dry-run non scrive registry, cicli o branch", () => {
    const before = readFileSync(registryFile, "utf8");
    const result = runCli("dry-run", 0, {
      CIVIC_OPERATIONS_APPLY: "false",
      CIVIC_OPERATIONS_ALLOW_PUBLISH: "false",
    });
    assert.match(result.stdout, /Dry-run: nessun comando eseguito/);
    assert.equal(readFileSync(registryFile, "utf8"), before);
    assert.equal(readdirSync(cycles).length, 0);
    assert.equal(readState().creates, 0);
    assert.equal(git(root, ["branch", "--list", `${BRANCH_PREFIX}*`]), "");
    assert.match(readFileSync(outputFile, "utf8"), /^cycle_file=$/m);
  });

  await t.test(
    "primo apply crea un ciclo review-required e una PR draft",
    () => {
      const result = runCli("12345");
      const registry = readJson(registryFile);
      const history = readJson(dailyFile);
      const state = readState();
      assert.match(result.stdout, /Esito: \*\*review-required\*\*/);
      assert.match(
        result.stdout,
        /PR registro: https:\/\/example.test\/pr\/101/,
      );
      assert.equal(history.cycles.length, 1);
      assert.equal(history.cycles[0].id, "12345");
      assert.equal(history.cycles[0].outcome, "review-required");
      assert.equal(history.cycles[0].publication.status, "manual-review");
      assert.equal(registry.totals.cycles, 1);
      assert.equal(registry.latestCycle.id, "12345");
      assert.equal(state.creates, 1);
      assert.equal(state.edits, 0);
      assert.equal(state.pr.isDraft, true);
      assert.deepEqual(state.pr.labels, [{ name: "automerge:off" }]);
      assert.equal(
        git(root, ["ls-remote", "--heads", "origin", `${BRANCH_PREFIX}12345`])
          .length > 0,
        true,
      );
      assert.match(
        readFileSync(outputFile, "utf8"),
        /^publication_changed=true$/m,
      );
      assert.match(
        readFileSync(outputFile, "utf8"),
        /^pr_url=https:\/\/example.test\/pr\/101$/m,
      );
    },
  );

  await t.test(
    "retry con lo stesso run ID non duplica e aggiorna la PR",
    () => {
      const result = runCli("12345");
      const registry = readJson(registryFile);
      const history = readJson(dailyFile);
      const state = readState();
      assert.match(result.stdout, /esecuzione idempotente, nessun duplicato/);
      assert.equal(history.cycles.length, 1);
      assert.equal(registry.totals.cycles, 1);
      assert.equal(state.creates, 1);
      assert.equal(state.edits, 1);
    },
  );

  await t.test(
    "nuovo run riutilizza la stessa PR draft e accoda il ciclo",
    () => {
      runCli("12346");
      const registry = readJson(registryFile);
      const history = readJson(dailyFile);
      const state = readState();
      assert.deepEqual(
        history.cycles.map((cycle) => cycle.id),
        ["12345", "12346"],
      );
      assert.equal(registry.totals.cycles, 2);
      assert.equal(registry.totals.byOutcome["review-required"], 2);
      assert.equal(registry.latestCycle.id, "12346");
      assert.equal(state.creates, 1);
      assert.equal(state.edits, 2);
      assert.equal(state.pr.headRefName, `${BRANCH_PREFIX}12345`);
      assert.equal(
        git(root, ["rev-parse", "HEAD"]),
        git(root, [
          "ls-remote",
          "origin",
          `refs/heads/${BRANCH_PREFIX}12345`,
        ]).split(/\s/)[0],
      );
    },
  );

  await t.test("PR non-draft blocca ogni nuova modifica", () => {
    const state = readState();
    state.pr.isDraft = false;
    writeFileSync(stateFile, `${JSON.stringify(state, null, 2)}\n`);
    const registryBefore = readFileSync(registryFile, "utf8");
    const historyBefore = readFileSync(dailyFile, "utf8");
    const remoteBefore = git(root, [
      "ls-remote",
      "origin",
      `refs/heads/${BRANCH_PREFIX}12345`,
    ]);
    const result = runCli("12347", 1);
    assert.match(result.stderr, /stop fail-closed/);
    assert.equal(readFileSync(registryFile, "utf8"), registryBefore);
    assert.equal(readFileSync(dailyFile, "utf8"), historyBefore);
    assert.equal(
      git(root, ["ls-remote", "origin", `refs/heads/${BRANCH_PREFIX}12345`]),
      remoteBefore,
    );
    assert.equal(readState().edits, 2);
  });
});
