import { chronology, verifiedRelease, type Confirmation } from "./sourceChronology";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

type Pull = { number: number; isDraft: boolean; updatedAt: string; mergeable: string };
type Release = { repository: string; publicUrl: string; commitSha: string; createdAt: string };
const repo = "colazeta/Lamezia-Trasparente-Monitor";
const sha = /^[a-f0-9]{40}$/;
const root = new URL("../", import.meta.url);

export function queueStatus(pulls: Pull[], now: number) {
  const count = new Set<number>();
  const stuck: number[] = [], conflicts: number[] = [], unknown: number[] = [];
  let drafts = 0;
  for (const p of pulls) {
    if (!Number.isSafeInteger(p.number) || p.number < 1 || count.has(p.number) ||
        typeof p.isDraft !== "boolean" || !Number.isFinite(Date.parse(p.updatedAt)))
      throw new Error("Invalid PR inventory");
    count.add(p.number);
    if (p.isDraft) drafts++;
    if (p.mergeable === "CONFLICTING") conflicts.push(p.number);
    else if (p.mergeable !== "MERGEABLE") unknown.push(p.number);
    if (!p.isDraft && now - Date.parse(p.updatedAt) >= 72 * 3600000) stuck.push(p.number);
  }
  const list = (ns: number[]) => ns.length + (ns.length ? " (" +
    ns.slice(0, 20).map(n => "#" + n).join(", ") + (ns.length > 20 ? ", …" : "") + ")" : "");
  return [
    "PR aperte " + count.size + ", di cui " + drafts + " bozze.",
    "Conflitti " + list(conflicts) + ". Esito Git ancora incerto " + list(unknown) + ".",
    "Fuori bozza senza attività da almeno 72 ore " + list(stuck) + ".",
  ].join(" ");
}

export function productionStatus(live: Release, expected: string, origin: string) {
  if (!sha.test(expected) || !sha.test(live.commitSha) ||
      live.repository !== repo || live.publicUrl !== origin ||
      !Number.isFinite(Date.parse(live.createdAt))) throw new Error("Invalid production receipt");
  return (expected === live.commitSha ? "Allineata" : "Divergenza da verificare") +
    " · main " + expected.slice(0, 8) + " · online " + live.commitSha.slice(0, 8) +
    " · build " + new Date(live.createdAt).toISOString().slice(0, 16).replace("T", " ") + " UTC.";
}

// Only same-repository GitHub reads inherit the workflow credential.
function github(args: string[]) {
  return execFileSync("gh", args, { encoding: "utf8", timeout: 30000, cwd: root,
    env: { HOME: process.env.HOME, PATH: process.env.PATH, GH_TOKEN: process.env.GITHUB_TOKEN, GH_HOST: "github.com" },
    stdio: ["ignore", "pipe", "pipe"] }).trim();
}

async function deployment() {
  const config = JSON.parse(await readFile(new URL("artifacts/lamezia-trasparente/public/deploy-provenance.json", root), "utf8"));
  const origin = config.publicUrl;
  const site = new URL("artifacts/lamezia-trasparente/src/config/production.json", root);
  try {
    if (JSON.parse(await readFile(site, "utf8")).origin !== origin) throw new Error("Origin mismatch");
  } catch (error) {
    // Support the checkout immediately preceding the shared origin in #2637.
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  if (origin !== "https://lamezia-trasparente.pages.dev") throw new Error("Unexpected origin");
  const response = await fetch(origin + "/deploy-provenance.json", {
    redirect: "error", cache: "no-store", signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("Unavailable");
  const live = await response.json() as Release;
  const expected = github(["api", "repos/" + repo + "/git/ref/heads/main", "--jq", ".object.sha"]);
  const description = productionStatus(live, expected, origin);
  return { live, description };
}

async function releaseProof(live: Release) {
  const local = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8", cwd: root }).trim();
  if (!sha.test(local) || !sha.test(live.commitSha)) return;
  const path = "repos/" + repo;
  const diff = local === live.commitSha ? undefined : JSON.parse(github([
    "api", path + "/compare/" + live.commitSha + "..." + local,
    "--jq", "{status,behind_by,base_commit:{sha:.base_commit.sha},files:(.files|map({filename,previous_filename}))}",
  ]));
  // Public Actions metadata only. Never send an issue token to another host.
  const result = await fetch("https://api.github.com/" + path +
    "/actions/workflows/cloudflare-pages-deploy.yml/runs?branch=main&status=success&head_sha=" +
    live.commitSha + "&per_page=1", { redirect: "error", signal: AbortSignal.timeout(15000) });
  if (!result.ok) return;
  const runs = await result.json() as { workflow_runs?: unknown[] };
  return verifiedRelease(live.commitSha, local, runs.workflow_runs?.[0], diff);
}

export async function operations(now: number) {
  let confirmation: Confirmation | undefined;
  let queue = "Inventario PR non disponibile.";
  let release = "Produzione non verificabile. Controllare origine, risposta e revisione.";
  try {
    const query = 'query($endCursor: String) { repository(owner:"colazeta",name:"Lamezia-Trasparente-Monitor") { pullRequests(first:100,states:OPEN,after:$endCursor) { nodes { number isDraft updatedAt mergeable } pageInfo { hasNextPage endCursor } } } }';
    const pages = JSON.parse(github(["api", "graphql", "--paginate", "--slurp", "-f", "query=" + query]));
    if (!Array.isArray(pages) || !pages.length || pages.at(-1)?.data?.repository?.pullRequests?.pageInfo?.hasNextPage !== false)
      throw new Error("Incomplete PR inventory");
    queue = queueStatus(pages.flatMap(page => page.data.repository.pullRequests.nodes), now);
  } catch { console.warn("::warning::Inventario PR non disponibile"); }
  try {
    const deployed = await deployment();
    release = deployed.description;
    try {
      confirmation = await releaseProof(deployed.live);
    } catch { console.warn("::warning::Conferma Pages non disponibile"); }
    if (release.startsWith("Divergenza")) console.warn("::warning::" + release);
  } catch { console.warn("::warning::Produzione non verificabile"); }
  return ["### Avanzamento · #2413 e #2590", "", queue, "", release, "", await chronology(confirmation),
    "", "[Controlli di navigazione e prestazioni](https://github.com/" + repo + "/actions/workflows/ci.yml?query=branch%3Amain) · [Pubblicazioni](https://github.com/" + repo + "/actions/workflows/cloudflare-pages-deploy.yml)"].join("\n");
}
