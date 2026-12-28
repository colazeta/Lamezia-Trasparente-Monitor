// Local, read-only companion to the scheduled report. Run from scripts with node --import tsx.
import { execFileSync } from "node:child_process";
import { feeds, report, repository, tracker } from "./scheduledSourceHealth.ts";
import { productionStatus, queueStatus } from "./sourceOperations.ts";
import { fetchSite, origin } from "./production-site.mjs";

const api = "repos/" + repository;
const routing = "actions/workflows/trusted-auto-merge.yml/runs?per_page=30";
const paths = new Set(
  feeds.flatMap(([id]) => [
    "workflows/" + id + ".yml",
    "workflows/" + id + ".yml/runs?event=schedule&per_page=10",
  ]),
);

function gh(...args) {
  const raw = execFileSync("gh", ["api", "--hostname", "github.com", ...args], {
    encoding: "utf8",
    timeout: 90000,
    maxBuffer: 8 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
  return args.includes("--paginate")
    ? raw.split("\n").map((line) => JSON.parse(line))
    : JSON.parse(raw);
}

export function actionsReader(get = gh) {
  // One request at a time even though the shared report calls Promise.all.
  return async (path) => {
    if (!paths.has(path) && !/^runs\/[1-9]\d*\/jobs$/.test(path))
      throw new Error("Unexpected Actions path");
    return get(api + "/actions/" + path);
  };
}

export function routingSummary(runs) {
  const events = new Map();
  for (const run of runs) {
    const event = run.event;
    const outcome = run.conclusion ?? run.status;
    if (!/^[a-z_]+$/.test(event ?? "") || !/^[a-z_]+$/.test(outcome ?? ""))
      throw new Error("Unexpected event");
    if (!events.has(event)) events.set(event, new Map());
    const counts = events.get(event);
    counts.set(outcome, (counts.get(outcome) ?? 0) + 1);
  }
  if (!events.size) return "Nessuna esecuzione osservata.";
  return [...events]
    .map(
      ([event, counts]) =>
        "- " +
        event +
        " · " +
        [...counts].map(([state, count]) => state + " " + count).join(", "),
    )
    .join("\n");
}

// Compare only the "Ultimo avvio" cell. The next cell and the issue comments
// may refer to a different attempt, or even to another workflow.
function latestId(markdown, label) {
  const rows = markdown
    .split(/\r?\n/)
    .filter((line) => line.startsWith("| " + label + " |"));
  if (rows.length !== 1) return;
  const cell = rows[0].split("|")[3]?.trim();
  const link = cell?.match(/^\[[^\]]+\]\(([^)]+)\/([1-9]\d*)\)$/);
  if (link && link[1] === "https://github.com/" + repository + "/actions/runs")
    return link[2];
}

export function trackerSummary(body, current) {
  const pieces = body.split(/<!-- scheduled-health:(start|end) -->/);
  if (pieces.length !== 5 || pieces[1] !== "start" || pieces[3] !== "end")
    throw new Error("Invalid tracker delimiters");
  const different = [],
    missing = [];
  let matches = 0;
  for (const [, label] of feeds) {
    const observed = latestId(current, label);
    const recorded = latestId(pieces[2], label);
    if (!observed || !recorded) missing.push(label);
    else if (observed !== recorded) different.push(label);
    else matches++;
  }
  if (!matches && !different.length) throw new Error("No comparable runs");
  return [
    "Ultimi avvii coincidenti · " +
      matches +
      "/" +
      (matches + different.length) +
      " confrontabili.",
    different.length &&
      "Avvii diversi · " + different.length + " · " + different.join(", "),
    missing.length &&
      "Non confrontabili · " + missing.length + " · " + missing.join(", "),
  ]
    .filter(Boolean)
    .join("\n");
}

export function monitorSummary(runs, now) {
  const scheduled = runs
    .filter((r) => r.event === "schedule" && r.head_branch === "main")
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  const last = scheduled[0];
  if (!last) return "Nessun avvio programmato del monitor osservato.";
  for (const r of scheduled) {
    if (
      !Number.isSafeInteger(r.id) ||
      r.id <= 0 ||
      !Number.isFinite(Date.parse(r.created_at)) ||
      Date.parse(r.created_at) > now + 60000 ||
      !/^[a-z_]+$/.test(
        (r.status === "completed" ? r.conclusion : r.status) ?? "",
      )
    )
      throw new Error("Invalid monitor run");
  }
  const ok = scheduled.find(
    (r) => r.status === "completed" && r.conclusion === "success",
  );
  const describe = (r) =>
    "[" +
    new Date(r.created_at).toISOString() +
    "](https://github.com/" +
    repository +
    "/actions/runs/" +
    r.id +
    ")";
  return [
    "Monitor su main · " +
      (last.status === "completed" ? last.conclusion : last.status) +
      " · " +
      describe(last),
    "Ultimo successo · " + (ok ? describe(ok) : "non osservato nel campione"),
    now - Date.parse(last.created_at) > 3 * 3600000 &&
      "È trascorso più di un intervallo nominale di tre ore dall’ultimo avvio. Verificare la coda.",
  ]
    .filter(Boolean)
    .join("\n");
}

const query = `query($endCursor:String) {
  repository(owner:"colazeta",name:"Lamezia-Trasparente-Monitor") {
    pullRequests(states:OPEN,first:20,after:$endCursor) {
      totalCount pageInfo { hasNextPage endCursor }
      nodes { number headRefOid baseRefOid isDraft updatedAt mergeable changedFiles files(first:100) { nodes { path } } }
    }
  }
}`;

// Pull requests exceeding the nested GraphQL limit need separate pagination.
// Accept their expanded list only if both revisions still match the sample.
export function expandFiles(pr, get = gh) {
  if (pr.files?.nodes.length === pr.changedFiles || pr.changedFiles > 3000)
    return pr;
  if (!Number.isSafeInteger(pr.number) || pr.number <= 0)
    throw new Error("Invalid PR");
  const endpoint = api + "/pulls/" + pr.number;
  try {
    const files = get(
      endpoint + "/files?per_page=100",
      "--paginate",
      "--jq",
      "map({path:.filename}) | @json",
    ).flat();
    const current = get(
      endpoint,
      "--jq",
      "{head:.head.sha,base:.base.sha,state}",
    );
    if (
      current.state === "open" &&
      current.head === pr.headRefOid &&
      current.base === pr.baseRefOid &&
      files.length === pr.changedFiles &&
      new Set(files.map((f) => f.path)).size === files.length
    )
      return { ...pr, files: { nodes: files } };
  } catch {
    /* Retain the partial list and mark it explicitly. */
  }
  return pr;
}

export function overlaps(pages, now, expand = (pr) => pr) {
  const connections = pages.map((page) => {
    if (page.errors?.length) throw new Error("Partial GraphQL response");
    return page.data.repository.pullRequests;
  });
  const pulls = connections.flatMap((c) => c.nodes);
  if (
    !connections.length ||
    connections.some(
      (c, i) =>
        c.totalCount !== pulls.length ||
        c.pageInfo.hasNextPage !== i < connections.length - 1,
    )
  )
    throw new Error("Unstable PR inventory");
  const summary = queueStatus(pulls, now);
  const owners = new Map();
  const partial = [];
  for (const item of pulls) {
    const pr = expand(item);
    const files = pr.files?.nodes ?? [];
    if (!pr.files || files.length !== pr.changedFiles)
      partial.push("#" + pr.number);
    for (const { path } of files) {
      if (!owners.has(path)) owners.set(path, new Set());
      owners.get(path).add(pr.number);
    }
  }
  const common = [...owners]
    .filter(([, ids]) => ids.size > 1)
    .sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0]));
  const lines = [
    summary,
    "",
    "Percorsi condivisi osservati · " + common.length,
  ];
  if (partial.length)
    lines.push("Elenco file parziale · " + partial.join(", "));
  for (const [path, ids] of common.slice(0, 15)) {
    const name = /^[a-zA-Z0-9._/-]+$/.test(path) ? path : "(nome omesso)";
    lines.push(
      "- " + name + " · " + ids.size + " PR · #" + [...ids].join(", #"),
    );
  }
  return lines.join("\n");
}

async function deployment() {
  const head = gh(api + "/git/ref/heads/main").object.sha;
  const response = await fetchSite(origin + "/deploy-provenance.json", {
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("No receipt");
  return productionStatus(await response.json(), head, origin);
}

if (import.meta.main) {
  if (process.env.GITHUB_ACTIONS) throw new Error("Local diagnostic only");
  const now = Date.now();
  console.log("# Continuità · " + new Date(now).toISOString());
  let current;
  for (const [title, run] of [
    ["Produzione", deployment],
    [
      "Instradamento · ultime 30 esecuzioni",
      () => routingSummary(gh(api + "/" + routing).workflow_runs),
    ],
    [
      "Concorrenza · percorsi modificati",
      () =>
        overlaps(
          gh("graphql", "--paginate", "--jq", "@json", "-f", "query=" + query),
          now,
          expandFiles,
        ),
    ],
    [
      "Fonti · copie locali e cron su main",
      async () => {
        const result = await report(now, actionsReader());
        if (result.alerts.some((row) => row.unavailable)) process.exitCode = 1;
        current = result.markdown;
        return current;
      },
    ],
    [
      "Monitor · source-health",
      () =>
        monitorSummary(
          gh(
            api +
              "/actions/workflows/source-health.yml/runs?event=schedule&branch=main&per_page=10",
          ).workflow_runs,
          Date.now(),
        ),
    ],
    [
      "Registro #2289 · confronto con le fonti",
      () => trackerSummary(gh(tracker).body, current),
    ],
  ]) {
    console.log("\n## " + title + "\n");
    try {
      console.log(await run());
    } catch {
      console.log(
        "Non verificabile. Controllare accesso, rete e completezza del campione.",
      );
      process.exitCode = 1;
    }
  }
}
