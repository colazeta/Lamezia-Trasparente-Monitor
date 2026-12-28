// Local, read-only companion to the scheduled report. Run from scripts with node --import tsx.
import { execFileSync } from "node:child_process";
import { feeds, report, repository } from "./scheduledSourceHealth.ts";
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
        return result.markdown;
      },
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
