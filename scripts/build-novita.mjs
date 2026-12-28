import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

// Testi approvati per le iniziative già aperte prima dell'etichetta novita.
export const tracked = [
  { ref: 2600, branch: "sito", kind: "section", title: "Notifiche sul telefono", href: "/aggiornamenti" },
  { ref: 2611, branch: "sito", title: "Riprendere la lettura dal punto lasciato" },
  { ref: 2614, branch: "tradizioni", title: "Indice illustrato delle memorie di Lamezia" },
  { ref: 2615, branch: "chi-governa", title: "Presenze e interventi dei consiglieri" },
  { ref: 2587, branch: "legalita", title: "Mappa delle cronache per mese", href: "/cronaca" },
  { ref: 2609, branch: "mappe", title: "Plastico navigabile di Lamezia" },
  { ref: 2606, issue: true, branch: "mappe", title: "Piazza Mazzini in dettaglio", task: "5. Dettaglio di piazze" },
];
const day = date => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(new Date(date));

export async function collect(entries, get, sha, known) {
  const result = { pending: [], published: [] };
  const seen = new Set(known);
  for (const entry of entries) {
    const { ref, issue, task, href, ...copy } = entry;
    if (!Number.isSafeInteger(ref) || seen.has(ref)) continue;
    seen.add(ref);
    const item = await get((issue ? "issues/" : "pulls/") + ref);
    if (issue && (item.pull_request || item.state !== "open" ||
      (task && !item.body?.includes("- [ ] " + task)))) continue;
    if (!issue && item.base?.ref !== "main") continue;
    const row = { kind: "addition", branch: "sito", ...copy, ref };
    if (item.state === "open") {
      result.pending.push({ ...row, on: day(item.updated_at), phase: issue ? "planned" : "working",
        text: issue ? "Proposta ancora aperta, senza una data di uscita." : "La funzione è in prova e può ancora cambiare." });
    } else if (item.merged_at && item.merge_commit_sha) {
      // Un merge successivo o su un altro ramo non appartiene a questo rilascio.
      const id = item.merge_commit_sha;
      if (id !== sha && !["ahead", "identical"].includes(
        (await get("compare/" + id + "..." + sha + "?per_page=1")).status)) continue;
      result.published.push({ ...row, on: day(item.merged_at), ...(href ? { href } : {}),
        text: "Consulta su GitHub i dettagli della modifica pubblicata." });
    }
  }
  return result;
}

// Le normali PR del sito includono già una riga redazionale.
// Leggiamo solo righe aggiunte, senza importare né eseguire il codice del ramo.
export function preview(pr, files) {
  const patch = files.find(file => file.filename === "artifacts/lamezia-trasparente/src/data/novita.ts")?.patch;
  const added = patch?.split("\n").filter(line => line.startsWith("+")).map(line => line.slice(1)).join("\n");
  for (const match of added?.matchAll(/\{([^{}]*)\}/g) ?? []) {
    const block = match[1];
    if (Number(block.match(/\bref:\s*(\d+)\s*,/)?.[1]) !== pr.number) continue;
    const title = block.match(/\btitle:\s*"([^"\n]{1,120})"/)?.[1];
    if (!title || title.trim().split(/\s+/).length > 20) continue;
    const branch = block.match(/\bbranch:\s*"(sito|oggi|mappe|dati|osservatorio|decisioni|spesa|chi-governa|tradizioni|legalita|partecipa)"/)?.[1];
    const kind = block.match(/\bkind:\s*"(addition|revision|section)"/)?.[1];
    return { ref: pr.number, title, branch: branch ?? "sito", kind: kind ?? "addition" };
  }
}

export function buildTarget(env, native) {
  if (native) {
    if (env.CF_PAGES !== "1" || env.CF_PAGES_BRANCH !== "main") return;
    if (!/^[0-9a-f]{40}$/i.test(env.CF_PAGES_COMMIT_SHA ?? "")) return;
    return { sha: env.CF_PAGES_COMMIT_SHA, headers: {} };
  }
  if (env.GITHUB_SHA && env.GITHUB_TOKEN)
    return { sha: env.GITHUB_SHA, headers: { Authorization: "Bearer " + env.GITHUB_TOKEN } };
}

async function generate() {
  const target = buildTarget(process.env, process.argv.includes("--pages"));
  if (!target) return;
  const signal = AbortSignal.timeout(25000);
  async function get(path) {
    const response = await fetch("https://api.github.com/repos/colazeta/Lamezia-Trasparente-Monitor/" + path, {
      signal, headers: target.headers,
    });
    if (!response.ok) throw new Error("GitHub " + response.status);
    return response.json();
  }
  const entries = [...tracked];
  // Solo titoli selezionati dai manutentori. Nessun testo libero dai commenti.
  for (let page = 1; ; page++) {
    const rows = await get("issues?labels=novita&state=all&per_page=100&page=" + page);
    for (const row of rows) {
      if (row.state === "closed" && !row.pull_request?.merged_at) continue;
      if (!["OWNER", "MEMBER", "COLLABORATOR"].includes(row.author_association)) continue;
      if (!row.title || row.title.length > 120 || row.title.trim().split(/\s+/).length > 20) continue;
      entries.push({ ref: row.number, title: row.title, issue: !row.pull_request });
    }
    if (rows.length < 100) break;
  }
  // Solo PR interne di manutentori. I fork non partecipano alla pubblicazione.
  const open = await get("pulls?state=open&base=main&sort=updated&direction=desc&per_page=100");
  const cache = new Map(open.map(pr => ["pulls/" + pr.number, pr]));
  const candidates = open.filter(pr =>
    pr.head?.repo?.full_name === "colazeta/Lamezia-Trasparente-Monitor" &&
    ["OWNER", "MEMBER", "COLLABORATOR"].includes(pr.author_association) &&
    !entries.some(entry => entry.ref === pr.number)
  ).slice(0, process.argv.includes("--pages") ? 5 : 20);
  for (let i = 0; i < candidates.length; i += 4) {
    const previews = await Promise.allSettled(candidates.slice(i, i + 4).map(async pr =>
      preview(pr, await get("pulls/" + pr.number + "/files?per_page=100"))));
    for (const result of previews) {
      if (result.status === "rejected") console.warn("::warning::Anteprima non disponibile");
      else if (result.value) entries.push(result.value);
    }
  }
  const data = new URL("../artifacts/lamezia-trasparente/src/data/", import.meta.url);
  const source = (await readFile(new URL("novita.ts", data), "utf8")).split("export const RELEASES")[1];
  const known = Array.from(source.matchAll(/\bref:\s*(\d+)/g), m => Number(m[1]));
  const snapshot = await collect(entries, path => cache.get(path) ?? get(path), target.sha, known);
  await writeFile(new URL("novita-build.json", data), JSON.stringify(snapshot) + "\n");
  console.log("Novità GitHub", snapshot.pending.length, snapshot.published.length);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await generate().catch(error => console.warn("::warning::Novità editoriali soltanto. " + error.message));
