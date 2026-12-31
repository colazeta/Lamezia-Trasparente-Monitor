import { execFileSync, spawnSync } from "node:child_process";
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const REGISTRY_SCHEMA = "lt-civic-operations-registry.v1";
export const CYCLES_SCHEMA = "lt-civic-operation-cycles.v1";
export const REGISTRY_PATH = "scripts/operations/civic-cycles.json";
export const CYCLES_DIRECTORY = "scripts/operations/cycles";
export const REGISTRY_BRANCH_PREFIX = "data/civic-operations-registry-";

const ROOT = process.env.CIVIC_OPERATIONS_ROOT
  ? path.resolve(process.env.CIVIC_OPERATIONS_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const KINDS = new Set(["command", "monitor", "manual"]);
const PUBLICATION_POLICIES = new Set([
  "existing-policy",
  "read-only",
  "manual-review",
]);
const ALLOWED_WORKFLOWS = new Set([
  "albo-ingestion.yml",
  "albo-registro.yml",
  "delibere-ingestion.yml",
]);
const COMMANDS = {
  "delibere-check": {
    command: process.execPath,
    args: ["scripts/delibere-jcitygov.mjs", "--check"],
    timeout: 120_000,
    acquisition: "live-read-only",
  },
  "organi-live-check": {
    command: "pnpm",
    args: ["--dir", "scripts", "run", "check:organi:live"],
    timeout: 600_000,
    acquisition: "live-read-only",
  },
  "commissions-snapshot-check": {
    command: "pnpm",
    args: ["--dir", "scripts", "run", "check:organi:commissions"],
    timeout: 120_000,
    acquisition: "offline-validation",
  },
};

function iso(value) {
  return new Date(value).toISOString();
}

function time(value) {
  return value ? Date.parse(value) : null;
}

function validDate(value) {
  return (
    value === null ||
    (typeof value === "string" && Number.isFinite(Date.parse(value)))
  );
}

function round(value) {
  return Math.round(value * 100) / 100;
}

function clone(value) {
  return structuredClone(value);
}

export function validateRegistry(registry) {
  const errors = [];
  if (registry?.schemaVersion !== REGISTRY_SCHEMA)
    errors.push("schemaVersion non valido");
  if (registry?.policy?.coordinatorMerges !== false)
    errors.push("Il coordinator deve avere coordinatorMerges=false");
  if (!Array.isArray(registry?.domains) || registry.domains.length === 0)
    errors.push("domains mancante");
  const ids = new Set();
  for (const domain of registry?.domains ?? []) {
    const label = domain?.id ?? "[missing-id]";
    if (!/^[a-z0-9][a-z0-9-]{1,80}$/.test(label))
      errors.push(`ID dominio non valido: ${label}`);
    if (ids.has(label)) errors.push(`Dominio duplicato: ${label}`);
    ids.add(label);
    if (!KINDS.has(domain?.kind)) errors.push(`${label}: kind non valido`);
    if (!Number.isFinite(domain?.cadenceHours) || domain.cadenceHours <= 0)
      errors.push(`${label}: cadenceHours non valida`);
    if (!Number.isFinite(domain?.priority))
      errors.push(`${label}: priority non valida`);
    if (!Number.isFinite(domain?.gapPriority) || domain.gapPriority < 0)
      errors.push(`${label}: gapPriority non valida`);
    if (
      !Number.isFinite(domain?.updateLikelihood) ||
      domain.updateLikelihood < 0 ||
      domain.updateLikelihood > 1
    )
      errors.push(`${label}: updateLikelihood non valida`);
    if (
      !Number.isInteger(domain?.consecutiveFailures) ||
      domain.consecutiveFailures < 0
    )
      errors.push(`${label}: consecutiveFailures non valida`);
    if (!PUBLICATION_POLICIES.has(domain?.publication))
      errors.push(`${label}: publication non valida`);
    if (!Array.isArray(domain?.paths) || domain.paths.length === 0)
      errors.push(`${label}: paths mancanti`);
    for (const candidate of domain?.paths ?? []) {
      if (path.isAbsolute(candidate) || candidate.split("/").includes(".."))
        errors.push(`${label}: path non sicuro ${candidate}`);
    }
    for (const field of [
      "lastCheckedAt",
      "lastAcquiredAt",
      "lastActualUpdateAt",
      "lastPublishedAt",
      "lastSelectedAt",
      "lastSourceRunAt",
    ])
      if (!validDate(domain?.[field] ?? null))
        errors.push(`${label}: ${field} non valida`);
    if (!domain?.source || !/^https:\/\//.test(domain.source.url ?? ""))
      errors.push(`${label}: source HTTPS mancante`);
    if (!Array.isArray(domain?.gaps) || !Array.isArray(domain?.technicalIssues))
      errors.push(`${label}: gaps/technicalIssues mancanti`);
    if (domain?.kind === "command" && !COMMANDS[domain.command])
      errors.push(`${label}: comando non allowlistato`);
    if (
      domain?.kind === "monitor" &&
      (!ALLOWED_WORKFLOWS.has(domain.workflow) || !domain.workflowName)
    )
      errors.push(`${label}: workflow non allowlistato`);
    if (domain?.kind === "manual" && domain.publication !== "manual-review")
      errors.push(`${label}: dominio manuale senza manual-review`);
  }
  return errors;
}

export function assertValidRegistry(registry) {
  const errors = validateRegistry(registry);
  if (errors.length)
    throw new Error(`Registro non valido: ${errors.join("; ")}`);
}

export function scoreDomain(domain, now) {
  const current = time(now);
  if (!Number.isFinite(current))
    throw new Error(`Timestamp now non valido: ${now}`);
  const cadence = domain.cadenceHours * HOUR;
  const lastChecked = time(domain.lastCheckedAt);
  const elapsed =
    lastChecked === null ? cadence * 2 : Math.max(0, current - lastChecked);
  const dueRatio = elapsed / cadence;
  const actualUpdate =
    time(domain.lastActualUpdateAt) ?? time(domain.lastAcquiredAt);
  const stalenessDays =
    actualUpdate === null
      ? 30
      : Math.min(30, Math.max(0, (current - actualUpdate) / DAY));
  return round(
    dueRatio * 100 +
      domain.priority +
      domain.gapPriority +
      domain.consecutiveFailures * 25 +
      domain.updateLikelihood * 20 +
      stalenessDays,
  );
}

function isDue(domain, now, override) {
  if (override) return true;
  if (!domain.lastCheckedAt) return true;
  const last = time(domain.lastCheckedAt);
  if (last > time(now) + 60_000)
    throw new Error(`${domain.id}: lastCheckedAt nel futuro`);
  return time(now) - last >= domain.cadenceHours * HOUR;
}

function filePath(file) {
  return typeof file === "string" ? file : file?.path;
}

export function findCollisions(domain, openPrs, activeRuns) {
  const collisions = [];
  const paths = new Set(domain.paths);
  const workflowBase = domain.workflow?.replace(/\.yml$/, "");
  for (const pr of openPrs) {
    const files = (pr.files ?? []).map(filePath).filter(Boolean);
    const pathMatch = files.some((candidate) => paths.has(candidate));
    const branchMatch = [domain.id, workflowBase]
      .filter(Boolean)
      .some((value) => pr.headRefName?.includes(value));
    if (pathMatch || branchMatch)
      collisions.push({
        type: "pr",
        id: pr.number,
        url: pr.url,
        reason: pathMatch ? "path.condiviso" : "branch.equivalente",
      });
  }
  if (domain.kind === "monitor") {
    for (const run of activeRuns) {
      const runPath = run.path?.split("@")[0];
      const matches =
        runPath === `.github/workflows/${domain.workflow}` ||
        run.name === domain.workflowName ||
        run.workflowName === domain.workflowName;
      if (matches)
        collisions.push({
          type: "run",
          id: run.id ?? run.databaseId,
          url: run.html_url ?? run.url,
          reason: "workflow.attivo",
        });
    }
  }
  return collisions;
}

export function selectDomain(
  registry,
  now,
  openPrs,
  activeRuns,
  domainOverride = null,
) {
  assertValidRegistry(registry);
  const candidates = [];
  const skippedDomains = [];
  for (const domain of registry.domains) {
    if (!domain.enabled) continue;
    if (domainOverride && domain.id !== domainOverride) continue;
    if (!domainOverride && !isDue(domain, now, false)) continue;
    const collisions = findCollisions(domain, openPrs, activeRuns);
    if (collisions.length) {
      skippedDomains.push({ domainId: domain.id, collisions });
      continue;
    }
    candidates.push({
      domain,
      score: scoreDomain(domain, now),
      collisions: [],
    });
  }
  candidates.sort(
    (a, b) =>
      b.score - a.score ||
      (time(a.domain.lastSelectedAt) ?? time(a.domain.lastCheckedAt) ?? 0) -
        (time(b.domain.lastSelectedAt) ?? time(b.domain.lastCheckedAt) ?? 0) ||
      a.domain.id.localeCompare(b.domain.id),
  );
  if (domainOverride && !candidates.length && !skippedDomains.length)
    throw new Error(`Dominio richiesto non disponibile: ${domainOverride}`);
  return { selected: candidates[0] ?? null, candidates, skippedDomains };
}

function issue(domain, code, at, cycleId, action) {
  domain.technicalIssues.push({ at: iso(at), cycleId, code, action });
}

function baseCycle(cycleId, startedAt, skippedDomains) {
  return {
    id: cycleId,
    startedAt: iso(startedAt),
    finishedAt: null,
    domainId: null,
    outcome: "no-eligible-domain",
    acquisition: { status: "not-run" },
    publication: { status: "not-published", verified: false },
    recordsAdded: null,
    runUrl: null,
    skippedDomains,
    notes: [],
  };
}

export function updatePriorities(registry, now) {
  registry.nextPriorities = registry.domains
    .filter((domain) => domain.enabled)
    .map((domain) => ({
      domainId: domain.id,
      score: scoreDomain(domain, now),
      reasons: [
        `cadence=${domain.cadenceHours}h`,
        `priority=${domain.priority}`,
        `gapPriority=${domain.gapPriority}`,
        `failures=${domain.consecutiveFailures}`,
      ],
    }))
    .sort((a, b) => b.score - a.score || a.domainId.localeCompare(b.domainId))
    .slice(0, 3);
  return registry.nextPriorities;
}

function completeCycle(registry, cycle, domain, now) {
  cycle.finishedAt = iso(now);
  cycle.domainId = domain?.id ?? null;
  if (domain) {
    domain.lastCheckedAt = iso(now);
    domain.lastSelectedAt = iso(now);
    domain.lastOutcome = cycle.outcome;
  }
  registry.updatedAt = iso(now);
  registry.latestCycle = {
    id: cycle.id,
    at: cycle.finishedAt,
    domainId: cycle.domainId,
    outcome: cycle.outcome,
    file: null,
  };
  registry.totals.cycles = (registry.totals.cycles ?? 0) + 1;
  registry.totals.byOutcome[cycle.outcome] =
    (registry.totals.byOutcome[cycle.outcome] ?? 0) + 1;
  updatePriorities(registry, now);
}

export async function runCycle({
  registry: inputRegistry,
  cycles: inputCycles,
  now,
  cycleId,
  domainOverride = null,
  openPrs,
  activeRuns,
  github = null,
  executeCommand = null,
  apply = true,
}) {
  const registry = clone(inputRegistry);
  const cycles = clone(inputCycles);
  assertValidRegistry(registry);
  if (!Number.isFinite(time(now)))
    throw new Error(`Timestamp now non valido: ${now}`);
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/.test(cycleId))
    throw new Error("cycleId non valido");
  const existing = cycles.find((cycle) => cycle.id === cycleId);
  if (existing)
    return {
      duplicate: true,
      registry: inputRegistry,
      cycles: inputCycles,
      cycle: existing,
      changed: false,
    };
  const selection = selectDomain(
    registry,
    now,
    openPrs,
    activeRuns,
    domainOverride,
  );
  if (!apply) {
    return {
      duplicate: false,
      registry: inputRegistry,
      cycles: inputCycles,
      cycle: null,
      changed: false,
      plan: {
        at: iso(now),
        domainId: selection.selected?.domain.id ?? null,
        score: selection.selected?.score ?? null,
        candidates: selection.candidates.map(({ domain, score }) => ({
          domainId: domain.id,
          score,
        })),
        skippedDomains: selection.skippedDomains,
      },
    };
  }
  const cycle = baseCycle(cycleId, now, selection.skippedDomains);
  const selected = selection.selected?.domain;
  if (!selected) {
    cycle.notes.push(
      "Nessun dominio eleggibile: cadenza non matura o collisioni attive.",
    );
    completeCycle(registry, cycle, null, now);
    cycles.push(cycle);
    return { duplicate: false, registry, cycles, cycle, changed: true };
  }

  if (selected.kind === "manual") {
    cycle.outcome = "review-required";
    cycle.acquisition = { status: "not-run" };
    cycle.publication = { status: "manual-review", verified: false };
    cycle.notes.push(...selected.gaps);
    completeCycle(registry, cycle, selected, now);
    cycles.push(cycle);
    return { duplicate: false, registry, cycles, cycle, changed: true };
  }

  if (selected.kind === "monitor") {
    if (!github) throw new Error("Reader GitHub mancante");
    const runs = await github.workflowRuns(selected.workflow);
    const latest = [...runs].sort(
      (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
    )[0];
    if (latest) {
      selected.lastSourceRunAt = latest.created_at;
      selected.lastSourceRunUrl = latest.html_url ?? null;
      cycle.runUrl = latest.html_url ?? null;
    }
    cycle.acquisition = {
      status: "existing-workflow",
      workflow: selected.workflow,
    };
    cycle.publication = { status: "unverified", verified: false };
    cycle.notes.push(
      "L'esito del workflow non certifica freschezza del dato né pubblicazione.",
    );
    if (!latest) {
      cycle.outcome = "unobserved";
      selected.consecutiveFailures += 1;
      issue(
        selected,
        "workflow-unobserved",
        now,
        cycleId,
        "Verificare lo scheduler esistente; nessun dispatch duplicato.",
      );
    } else if (latest.status !== "completed") {
      cycle.outcome = "existing-running";
      cycle.notes.push(
        "Workflow ancora in esecuzione: nessun esito o fallimento dedotto.",
      );
    } else if (latest.conclusion === "success") {
      cycle.outcome = "existing-success";
      selected.consecutiveFailures = 0;
    } else {
      cycle.outcome = "existing-failure";
      selected.consecutiveFailures += 1;
      issue(
        selected,
        "workflow-failed",
        now,
        cycleId,
        "Conservare l'ultima versione valida e verificare il run.",
      );
    }
    completeCycle(registry, cycle, selected, now);
    cycles.push(cycle);
    return { duplicate: false, registry, cycles, cycle, changed: true };
  }

  if (!executeCommand) throw new Error("Executor comandi mancante");
  try {
    const result = (await executeCommand(selected.command, selected.id)) ?? {};
    const acquisition = COMMANDS[selected.command].acquisition;
    cycle.acquisition = {
      status:
        acquisition === "live-read-only"
          ? "completed-read-only"
          : "validated-offline",
      command: selected.command,
    };
    cycle.publication = {
      status:
        selected.publication === "read-only"
          ? "not-published"
          : "manual-review",
      verified: false,
    };
    if (Number.isInteger(result.recordsExamined))
      cycle.recordsExamined = result.recordsExamined;
    if (Number.isInteger(result.recordsAdded))
      cycle.recordsAdded = result.recordsAdded;
    cycle.outcome = result.recordsAdded === 0 ? "no-change" : "command-success";
    if (acquisition === "live-read-only") selected.lastAcquiredAt = iso(now);
    selected.consecutiveFailures = 0;
    cycle.notes.push(
      acquisition === "live-read-only"
        ? "Acquisizione read-only completata; nessun aggiornamento integrale o pubblicazione dedotta."
        : "Validazione offline completata; nessuna nuova acquisizione o pubblicazione dedotta.",
    );
  } catch {
    cycle.outcome = "command-failure";
    cycle.acquisition = { status: "failed", command: selected.command };
    cycle.publication = { status: "not-published", verified: false };
    selected.consecutiveFailures += 1;
    issue(
      selected,
      "command-failed",
      now,
      cycleId,
      "Conservare i dati precedenti e ispezionare il log del run.",
    );
    cycle.notes.push(
      "Comando non riuscito; dettagli nel log del run, non copiati nel registro.",
    );
  }
  completeCycle(registry, cycle, selected, now);
  cycles.push(cycle);
  return { duplicate: false, registry, cycles, cycle, changed: true };
}

export function selectRegistryProposal(prs, owner) {
  const matching = prs.filter((pr) =>
    pr.headRefName?.startsWith(REGISTRY_BRANCH_PREFIX),
  );
  const eligible = matching.filter(
    (pr) =>
      pr.isDraft === true &&
      pr.author?.login === "github-actions[bot]" &&
      pr.headRepositoryOwner?.login === owner &&
      pr.labels?.some((label) => label.name === "automerge:off"),
  );
  if (eligible.length !== matching.length)
    throw new Error(
      "Una PR del registry non è draft, non ha automerge:off, non è del bot o proviene da un altro owner: stop fail-closed.",
    );
  if (eligible.length > 1)
    throw new Error(
      "Più PR del registry aperte: risoluzione manuale richiesta.",
    );
  return eligible[0] ?? null;
}

export function summaryMarkdown(result, runUrl = null) {
  if (result.plan) {
    const lines = ["## Civic operations · piano", ""];
    lines.push(
      `Dominio selezionato: **${result.plan.domainId ?? "nessuno"}** · score ${result.plan.score ?? "—"}.`,
    );
    for (const candidate of result.plan.candidates)
      lines.push(`- ${candidate.domainId}: ${candidate.score}`);
    for (const skipped of result.plan.skippedDomains)
      lines.push(
        `- Saltato ${skipped.domainId}: ${skipped.collisions.map((item) => `${item.type}:${item.id}`).join(", ")}`,
      );
    lines.push(
      "",
      "Dry-run: nessun comando eseguito e nessun file modificato.",
    );
    return lines.join("\n");
  }
  const cycle = result.cycle;
  const lines = ["## Civic operations · ciclo", ""];
  lines.push(`- Cycle ID: \`${cycle.id}\``);
  lines.push(`- Dominio: **${cycle.domainId ?? "nessuno"}**`);
  lines.push(`- Esito: **${cycle.outcome}**`);
  lines.push(`- Acquisizione: ${cycle.acquisition.status}`);
  lines.push(
    `- Pubblicazione: ${cycle.publication.status} (verificata: ${cycle.publication.verified})`,
  );
  if (Number.isInteger(cycle.recordsExamined))
    lines.push(`- Record esaminati: ${cycle.recordsExamined}`);
  if (Number.isInteger(cycle.recordsAdded))
    lines.push(`- Record aggiunti: ${cycle.recordsAdded}`);
  if (cycle.runUrl) lines.push(`- Run fonte: ${cycle.runUrl}`);
  if (runUrl) lines.push(`- Run coordinator: ${runUrl}`);
  if (result.prUrl) lines.push(`- PR registro: ${result.prUrl}`);
  for (const skipped of cycle.skippedDomains)
    lines.push(
      `- Saltato ${skipped.domainId}: ${skipped.collisions.map((item) => `${item.type}:${item.id}`).join(", ")}`,
    );
  for (const note of cycle.notes) lines.push(`- ${note}`);
  if (result.duplicate)
    lines.push(
      "- Cycle ID già registrato: esecuzione idempotente, nessun duplicato.",
    );
  return lines.join("\n");
}

async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

async function writeJson(file, value) {
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

async function readCycleFiles(directory) {
  const result = [];
  let entries = [];
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return result;
    throw error;
  }
  for (const entry of entries
    .filter((item) => item.isFile() && item.name.endsWith(".json"))
    .sort((a, b) => a.name.localeCompare(b.name))) {
    const file = path.join(directory, entry.name);
    const payload = await readJson(file);
    if (
      payload.schemaVersion !== CYCLES_SCHEMA ||
      !Array.isArray(payload.cycles)
    )
      throw new Error(`File cicli non valido: ${file}`);
    for (const cycle of payload.cycles) result.push({ cycle, file });
  }
  return result;
}

export async function collectActiveRuns(readPage) {
  const runs = [];
  for (const status of ["in_progress", "queued"]) {
    const ids = new Set();
    let page = 1;
    let expected = null;
    while (true) {
      const payload = await readPage(status, page);
      if (
        !Number.isSafeInteger(payload.total_count) ||
        payload.total_count < 0 ||
        !Array.isArray(payload.workflow_runs)
      )
        throw new Error("Inventario run attivi non valido");
      if (expected === null) expected = payload.total_count;
      if (payload.total_count !== expected)
        throw new Error("Inventario run attivi modificato durante la lettura");
      for (const run of payload.workflow_runs) {
        if (!Number.isSafeInteger(run.id) || ids.has(run.id))
          throw new Error("Inventario run attivi incompleto o duplicato");
        ids.add(run.id);
        runs.push(run);
      }
      if (ids.size === expected) break;
      if (ids.size > expected || payload.workflow_runs.length === 0)
        throw new Error("Inventario run attivi incompleto");
      page += 1;
    }
  }
  return runs;
}

function productionGithub(repository) {
  const call = (args) =>
    execFileSync("gh", args, {
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
      env: {
        ...process.env,
        GH_TOKEN: process.env.GH_TOKEN ?? process.env.GITHUB_TOKEN,
      },
    });
  const api = (endpoint) => JSON.parse(call(["api", endpoint]));
  return {
    async openPrs() {
      const prs = JSON.parse(
        call([
          "pr",
          "list",
          "--repo",
          repository,
          "--state",
          "open",
          "--limit",
          "1000",
          "--json",
          "number,headRefName,url,files,isDraft,author,headRepositoryOwner,labels,title",
        ]),
      );
      if (prs.length >= 1000)
        throw new Error("Inventario PR potencialmente incompleto");
      if (prs.some((pr) => !Array.isArray(pr.files)))
        throw new Error("Inventario file PR incompleto");
      return prs;
    },
    async activeRuns() {
      return collectActiveRuns((status, page) =>
        api(
          `repos/${repository}/actions/runs?status=${status}&per_page=100&page=${page}`,
        ),
      );
    },
    async workflowRuns(workflow) {
      if (!ALLOWED_WORKFLOWS.has(workflow))
        throw new Error("Workflow non allowlistato");
      return api(
        `repos/${repository}/actions/workflows/${workflow}/runs?per_page=5`,
      ).workflow_runs;
    },
  };
}

async function productionExecute(commandName) {
  const allowed = COMMANDS[commandName];
  if (!allowed) throw new Error("Comando non allowlistato");
  try {
    const output = execFileSync(allowed.command, allowed.args, {
      cwd: ROOT,
      encoding: "utf8",
      timeout: allowed.timeout,
      maxBuffer: 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
      env: process.env,
    });
    if (commandName === "delibere-check") {
      const parsed = JSON.parse(output.trim().split(/\r?\n/).at(-1));
      return { recordsExamined: parsed.total, recordsAdded: parsed.added };
    }
    return {};
  } catch (error) {
    const message = `Comando ${commandName} non riuscito (exit ${error.status ?? "unknown"})`;
    console.error(
      `[civic-operations] ${message}; output non copiato nel registro.`,
    );
    throw new Error(message);
  }
}

function git(args, allowFailure = false) {
  const result = spawnSync("git", args, {
    cwd: ROOT,
    encoding: "utf8",
    env: process.env,
  });
  if (result.status !== 0 && !allowFailure)
    throw new Error(`git ${args[0]} non riuscito`);
  return result;
}

function gh(args) {
  return execFileSync("gh", args, {
    cwd: ROOT,
    encoding: "utf8",
    env: {
      ...process.env,
      GH_TOKEN: process.env.GH_TOKEN ?? process.env.GITHUB_TOKEN,
    },
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

function resumeBranch(proposal, cycleId, owner) {
  const currentBranch =
    proposal?.headRefName ?? `${REGISTRY_BRANCH_PREFIX}${cycleId}`;
  if (proposal) {
    git(["fetch", "origin", currentBranch]);
    git(["checkout", "-B", currentBranch, `origin/${currentBranch}`]);
  } else {
    const remote = git([
      "ls-remote",
      "--heads",
      "origin",
      `refs/heads/${currentBranch}`,
    ]).stdout.trim();
    git(["fetch", "origin", "main"]);
    if (remote) {
      git(["fetch", "origin", currentBranch]);
      git(["checkout", "-B", currentBranch, `origin/${currentBranch}`]);
    } else {
      git(["checkout", "-B", currentBranch, "origin/main"]);
    }
  }
  git(["merge", "--no-edit", "origin/main"]);
  return { branch: currentBranch, prNumber: proposal?.number ?? null, owner };
}

function registryPrBody(result, branch, runUrl) {
  const cycle = result.cycle;
  return `## Issue linkage

Refs #2590

## Summary

- Registro persistente dei cicli civici e rotazione dei domini comunali approvati.
- Ultimo esito: **${cycle?.outcome ?? "dry-run"}** · dominio: **${cycle?.domainId ?? "nessuno"}**.
- Il coordinator non esegue merge e non modifica le policy dei workflow esistenti.

## Scope and files touched

- \`${REGISTRY_PATH}\`
- \`${CYCLES_DIRECTORY}/\`
- Branch automation: \`${branch}\`

## Validation

- [x] \`node --test scripts/operations/civicOperations.test.mjs scripts/operations/civicOperations.cli.test.mjs\`
- [x] Esito ed evidence registrati nel cycle JSON
- [ ] \`pnpm run typecheck\` (richiesto sulla PR del coordinator)
- [ ] \`pnpm run build\` (richiesto sulla PR del coordinator)
- [ ] \`pnpm -r --if-present run test\` (richiesto sulla PR del coordinator)

## Source/limitations check

- [x] Civic source/content/data/methodology changed and the PR documents:
  - fonti e URL nel registro dei domini;
  - timestamp di acquisizione nel cycle JSON;
  - esito e grado di verifica distinti;
  - lacune e limiti nel registro;
  - revisione umana richiesta dove la policy esistente la prevede.

## Civic and legal-copy safeguard

- [x] The PR does not present indicators as proof of wrongdoing, corruption, favouritism, mafia infiltration or individual responsibility.
- [x] Public-facing copy remains factual, cautious, non-accusatory and non-partisan.
- [x] Red-flag or scouting material distinguishes facts, allegations, missing data, interpretations and human-gated decisions.

## Zero-cost automation check

- [x] No paid runners, larger runners, GPU runners, self-hosted runners, Codespaces prebuilds or paid external services were introduced.
- [x] Any executable GitHub Actions workflow uses \`runs-on: ubuntu-latest\`.
- [x] No high-frequency scheduled workflow was introduced in this registry-only PR: nessun file di workflow modificato; lo schedule orario resta quello revisionato separatamente.

## Human Decision Ledger

- **Decision proposed:** ATTENDI
- **Reason:** PR sempre draft; nessun merge automatico del registro o dei contenuti.
- **Risk:** medium
- **Impact on v0:** quality-enabler
- **What Giovanni must do:** revisionare il cycle e decidere separatamente ogni merge.
- **Next automated step:** riprendere la stessa PR draft e appendere il ciclo successivo.

## Residual limitations or follow-up

- L'esito di un workflow non prova freschezza o pubblicazione del dato.
- I comandi read-only non integrano modifiche civiche.
- Run coordinator: ${runUrl ?? "non disponibile"}
`;
}

function publishResult({ result, branch, cycleFile }) {
  const relativeRegistry = REGISTRY_PATH;
  const relativeCycle = path
    .relative(ROOT, cycleFile)
    .split(path.sep)
    .join("/");
  git(["config", "user.name", "github-actions[bot]"]);
  git([
    "config",
    "user.email",
    "41898282+github-actions[bot]@users.noreply.github.com",
  ]);
  git(["add", "--", relativeRegistry, relativeCycle]);
  const staged = git(["diff", "--cached", "--name-only"])
    .stdout.trim()
    .split(/\r?\n/)
    .filter(Boolean);
  if (staged.some((file) => ![relativeRegistry, relativeCycle].includes(file)))
    throw new Error("Path inatteso nello staging del registry");
  const hasStagedChanges =
    git(["diff", "--cached", "--quiet"], true).status !== 0;
  if (hasStagedChanges && !result.changed)
    throw new Error(
      "Modifiche inattese durante un retry idempotente: stop fail-closed.",
    );
  if (hasStagedChanges)
    git(["commit", "-m", "Update civic operations registry (#2590)"]);
  const difference = git(
    ["diff", "--quiet", "origin/main...HEAD"],
    true,
  ).status;
  if (difference === 0) return { changed: false };
  if (difference !== 1)
    throw new Error("Confronto con origin/main non riuscito");
  git(["push", "-u", "origin", branch]);
  return {
    changed: true,
    bodyFile: path.join(ROOT, ".git", "civic-operations-pr.md"),
    titleFile: path.join(ROOT, ".git", "civic-operations-pr-title.txt"),
  };
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun =
    args.includes("--dry-run") ||
    !(
      process.env.CIVIC_OPERATIONS_APPLY === "true" &&
      process.env.CIVIC_OPERATIONS_ALLOW_PUBLISH === "true"
    );
  const apply = !dryRun;
  const domainOverride =
    args
      .find((arg) => arg.startsWith("--domain="))
      ?.slice("--domain=".length) ||
    process.env.CIVIC_OPERATIONS_DOMAIN ||
    null;
  const now =
    args.find((arg) => arg.startsWith("--now="))?.slice("--now=".length) ??
    new Date().toISOString();
  if (!Number.isFinite(time(now)))
    throw new Error(`Timestamp now non valido: ${now}`);
  const repository = process.env.GITHUB_REPOSITORY;
  if (!repository) throw new Error("GITHUB_REPOSITORY mancante");
  const cycleId =
    process.env.CIVIC_CYCLE_ID ??
    process.env.GITHUB_RUN_ID ??
    `manual-${Date.parse(now)}`;
  const owner = repository.split("/")[0];
  const github = productionGithub(repository);
  const openPrs = await github.openPrs();
  let proposal = null;
  let publication = null;
  if (apply) {
    proposal = selectRegistryProposal(openPrs, owner);
    publication = resumeBranch(proposal, cycleId, owner);
  }
  const registryFile = path.join(ROOT, REGISTRY_PATH);
  const registry = await readJson(registryFile);
  const cycleEntries = await readCycleFiles(path.join(ROOT, CYCLES_DIRECTORY));
  const duplicate = cycleEntries.find(({ cycle }) => cycle.id === cycleId);
  let result;
  let cycleFile = null;
  if (duplicate) {
    result = {
      duplicate: true,
      registry,
      cycles: [],
      cycle: duplicate.cycle,
      changed: false,
      publicationChanged: false,
    };
    cycleFile = duplicate.file;
  } else {
    const date = iso(now).slice(0, 10);
    cycleFile = path.join(ROOT, CYCLES_DIRECTORY, `${date}.json`);
    const todays = cycleEntries
      .filter(({ file }) => file === cycleFile)
      .map(({ cycle }) => cycle);
    const activeRuns = await github.activeRuns();
    result = await runCycle({
      registry,
      cycles: todays,
      now,
      cycleId,
      domainOverride,
      openPrs,
      activeRuns,
      github,
      executeCommand: productionExecute,
      apply,
    });
    if (result.changed) {
      result.registry.latestCycle.file = path
        .relative(ROOT, cycleFile)
        .split(path.sep)
        .join("/");
      await writeJson(cycleFile, {
        schemaVersion: CYCLES_SCHEMA,
        date,
        cycles: result.cycles,
      });
      await writeJson(registryFile, result.registry);
    }
  }
  result.publicationChanged = false;
  if (apply && publication) {
    const published = publishResult({
      result,
      branch: publication.branch,
      cycleFile,
    });
    result.publicationChanged = published.changed;
    if (published.changed) {
      const body = registryPrBody(
        result,
        publication.branch,
        process.env.GITHUB_RUN_ID
          ? `https://github.com/${repository}/actions/runs/${process.env.GITHUB_RUN_ID}`
          : null,
      );
      await writeFile(published.bodyFile, body, "utf8");
      await writeFile(
        published.titleFile,
        "Operations · registro cicli civici #2590\n",
        "utf8",
      );
      const prUrl = publication.prNumber
        ? (gh([
            "pr",
            "edit",
            String(publication.prNumber),
            "--repo",
            repository,
            "--body-file",
            published.bodyFile,
          ]),
          null)
        : gh([
            "pr",
            "create",
            "--repo",
            repository,
            "--draft",
            "--base",
            "main",
            "--head",
            publication.branch,
            "--title",
            (await readFile(published.titleFile, "utf8")).trim(),
            "--body-file",
            published.bodyFile,
            "--label",
            "automerge:off",
          ]);
      result.prUrl =
        prUrl ??
        `https://github.com/${repository}/pull/${publication.prNumber}`;
    }
  }
  const runUrl = process.env.GITHUB_RUN_ID
    ? `https://github.com/${repository}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : null;
  const summary = summaryMarkdown(result, runUrl);
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY)
    await writeFile(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`, {
      flag: "a",
    });
  if (process.env.GITHUB_OUTPUT) {
    const outputs = [
      `changed=${result.changed || result.publicationChanged}`,
      `publication_changed=${result.publicationChanged}`,
      `outcome=${result.cycle?.outcome ?? "planned"}`,
      `domain_id=${result.cycle?.domainId ?? result.plan?.domainId ?? ""}`,
      `cycle_file=${cycleFile && (result.changed || result.duplicate) ? path.relative(ROOT, cycleFile).split(path.sep).join("/") : ""}`,
      `pr_url=${result.prUrl ?? ""}`,
    ];
    await writeFile(process.env.GITHUB_OUTPUT, `${outputs.join("\n")}\n`, {
      flag: "a",
    });
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
