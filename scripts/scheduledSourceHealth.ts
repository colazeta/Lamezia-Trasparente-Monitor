import { operations } from "./sourceOperations";
import { appendFile, readFile, readdir } from "node:fs/promises";
import { gunzipSync } from "node:zlib";

export const repository = "colazeta/Lamezia-Trasparente-Monitor";
export const tracker = `/repos/${repository}/issues/2289`;
const start = "<!-- scheduled-health:start -->";
const end = "<!-- scheduled-health:end -->";
const base = "https://github.com/" + repository + "/actions/runs/";
const hour = 3600000;

// Alert windows include scheduling delays and the overnight Albo pause.
export const feeds = [
  ["albo-ingestion", "Albo pretorio", 24],
  ["delibere-ingestion", "Delibere", 48],
  ["anac-bdncp-sync", "Contratti ANAC", 36],
  ["lamezia-opendata-series", "Open Data e ISTAT", 48],
  ["lamezia-pnrr-static-data", "PNRR", 24],
  ["lamezia-climate-data", "Clima", 48],
  ["database-source-sync", "Sincronizzazione Render", 48],
  ["albo-registro", "Registro Albo", 24],
  ["atlante-fonti", "Fonti dell’Atlante", 216],
  ["carburanti", "Prezzi carburanti", 48],
  ["contracts-albo", "Determine e contratti", 36],
  ["cronaca-lamezia", "Cronache", 12],
  ["lamezia-airport-monthly", "Aeroporto", 840],
  ["open-data-carburanti", "Archivio carburanti", 48],
  ["osservatorio-ambiente", "Ambiente", 12],
  ["public-screenshots", "Verifiche grafiche", 216],
  ["vivere-agenda", "Agenda", 96],
] as const;
type Feed = (typeof feeds)[number];
type Read = (path: string) => Promise<unknown>;
type Run = {
  id: number;
  created_at: string;
  updated_at: string;
  status: string;
  conclusion: string | null;
  event: string;
  head_branch: string;
};
type Row = {
  label: string;
  state: string;
  alert: boolean;
  latest?: Run;
  success?: Run;
  unavailable?: boolean;
  failures?: number;
  completed?: number;
};

// Keep diagnostics limited to fixed classifications and numeric HTTP statuses.
// Never include response bodies, URLs, credentials or arbitrary exception messages.
class MetadataReadFailure extends Error {
  readonly publicReason: string;
  constructor(publicReason: string) {
    super("Actions metadata unavailable");
    this.publicReason = publicReason;
  }
}

// Public metadata only. Never pass the issues token to the Actions reader.
async function readPublic(path: string) {
  let response: Response;
  try {
    response = await fetch(
      "https://api.github.com/repos/" + repository + "/actions/" + path,
      {
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      },
    );
  } catch (error) {
    throw new MetadataReadFailure(
      error instanceof Error && error.name === "TimeoutError"
        ? "scadenza richiesta"
        : "trasporto non disponibile",
    );
  }
  if (!response.ok) {
    const limit = response.status === 429 ||
      (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0");
    try { await response.body?.cancel(); } catch { /* status already observed */ }
    throw new MetadataReadFailure(
      "HTTP " + response.status + (limit ? " · limite richieste dichiarato" : ""),
    );
  }
  try {
    return await response.json();
  } catch {
    throw new MetadataReadFailure("risposta non interpretabile come JSON");
  }
}

function validTime(value: string) {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

async function failureStage(run: Run, read: Read) {
  try {
    const { jobs } = (await read(`runs/${run.id}/jobs`)) as {
      jobs: { steps: { name: string; conclusion: string }[] }[];
    };
    const failed = jobs
      .flatMap((j) => j.steps)
      .filter((s) => s.conclusion === "failure")
      .map((s) => s.name);
    if (failed.includes("Report incomplete OpenCUP acquisition"))
      return "acquisizione OpenCUP incompleta";
    if (failed.includes("Check the independent ISTAT population reference"))
      return "verifica ISTAT";
    if (
      failed.includes(
        "Report unsuccessful source checks after staging verified results",
      )
    )
      return "verifica delle fonti Open Data";
    if (failed.some((n) => n.startsWith("Propose ") || n.startsWith("Commit ")))
      return "controllo o proposta dei dati";
    if (
      failed.some((n) =>
        /^(Read current|Fetch current|Discover ANAC|Sync tracked|Build static climate|Check official sources|Detect new CUPs)/.test(
          n,
        ),
      )
    )
      return "acquisizione";
  } catch {
    /* The run result remains valid even when step metadata is absent. */
  }
  return "fase da verificare";
}

const romeHour = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Rome",
  hour: "2-digit",
  hourCycle: "h23",
});

function outsideRomeWindow(value: string) {
  const localHour = Number(romeHour.format(Date.parse(value)));
  return localHour < 8 || localHour > 20;
}

async function alboReading(run: Run, read: Read): Promise<"read" | "planned-pause" | "unknown"> {
  try {
    const { jobs } = (await read(`runs/${run.id}/jobs`)) as {
      jobs: { steps: {
        name: string;
        conclusion: string;
        started_at: string;
        completed_at: string;
      }[] }[];
    };
    let plannedPause = false;
    for (const { steps } of jobs) {
      const reading = steps.find((step) =>
        step.name === "Fetch current aggregate counts from the official Albo",
      );
      if (reading?.conclusion === "success") return "read";
      const guard = steps.find((step) => step.name === "Check Rome monitoring window");
      if (
        reading?.conclusion === "skipped" && guard?.conclusion === "success" &&
        validTime(guard.started_at) && validTime(guard.completed_at) &&
        Date.parse(guard.completed_at) >= Date.parse(guard.started_at) &&
        Date.parse(guard.completed_at) - Date.parse(guard.started_at) < 60_000 &&
        outsideRomeWindow(guard.started_at) && outsideRomeWindow(guard.completed_at)
      ) plannedPause = true;
    }
    return plannedPause ? "planned-pause" : "unknown";
  } catch {
    return "unknown";
  }
}

export async function inspect(
  [id, label, limit]: Feed,
  now: number,
  read: Read,
): Promise<Row> {
  const workflow = "workflows/" + id + ".yml";
  try {
    const payload = (await read(
      workflow + "/runs?event=schedule&per_page=10",
    )) as { workflow_runs: Run[] };
    if (!payload || !Array.isArray(payload.workflow_runs))
      throw new MetadataReadFailure("struttura metadati non valida");
    const runs = payload.workflow_runs
      .filter((r) => r.event === "schedule" && r.head_branch === "main")
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
    if (
      runs.some(
        (r) =>
          !Number.isSafeInteger(r.id) ||
          r.id <= 0 ||
          !validTime(r.created_at) ||
          !validTime(r.updated_at) ||
          Date.parse(r.created_at) > now + 60000 ||
          typeof r.status !== "string",
      )
    )
      throw new Error();
    const latest = runs[0];
    if (!latest || now - Date.parse(latest.created_at) > limit * hour) {
      const meta = (await read(workflow)) as {
        state: string;
        created_at: string;
      };
      if (!validTime(meta.created_at) || !meta.state) throw new Error();
      if (meta.state !== "active")
        return { label, state: "Flusso non attivo", alert: true, latest };
      if (!latest && now - Date.parse(meta.created_at) < limit * hour)
        return { label, state: "In attesa del primo ciclo", alert: false };
    }
    const completed = runs.filter((r) => r.status === "completed");
    const successful = completed.filter((r) => r.conclusion === "success");
    let success: Run | undefined = successful[0];
    const plannedPauses = new Set<number>();
    if (id === "albo-ingestion") {
      success = undefined;
      for (const candidate of successful) {
        const reading = await alboReading(candidate, read);
        if (reading === "planned-pause") plannedPauses.add(candidate.id);
        if (reading === "read") {
          success = candidate;
          break;
        }
      }
    }
    const row = { label, latest, success,
      completed: completed.length,
      failures: completed.filter(r => r.conclusion === "failure").length,
    };
    if (!latest || now - Date.parse(latest.created_at) > limit * hour)
      return {
        ...row,
        state: "Nessun avvio nelle ultime " + limit + " ore",
        alert: true,
      };
    const last = completed.find((run) => !plannedPauses.has(run.id));
    if (
      latest.status !== "completed" &&
      now - Date.parse(latest.created_at) > 2 * hour
    )
      return { ...row, state: "Ciclo aperto da oltre 2 ore", alert: true };
    if (last && last.conclusion !== "success") {
      const state =
        last.conclusion === "failure"
          ? "Errore · " + (await failureStage(last, read))
          : "Ciclo non riuscito";
      return {
        ...row,
        state:
          state +
          (last.id === latest.id
            ? ""
            : ` · [precedente](${base}${last.id}), nuovo ciclo aperto`),
        alert: true,
      };
    }
    if (latest.status !== "completed")
      return { ...row, state: "In corso", alert: false };
    if (id === "albo-ingestion" && success?.id !== latest.id) {
      if (
        plannedPauses.has(latest.id) && success && last?.id === success.id &&
        now - Date.parse(success.created_at) <= limit * hour
      ) return { ...row, state: "Pausa prevista · nessuna lettura", alert: false };
      return { ...row, state: "Lettura Albo non confermata", alert: true };
    }
    return { ...row, state: "Ciclo riuscito", alert: false };
  } catch (error) {
    return {
      label,
      state: "Verifica non disponibile" + (error instanceof MetadataReadFailure
        ? " · " + error.publicReason
        : ""),
      alert: true,
      unavailable: true,
    };
  }
}

function link(run?: Run) {
  if (!run) return "—";
  return `[${new Date(run.created_at).toISOString().slice(0, 16).replace("T", " ")}](${base}${run.id})`;
}

// Dates belong to different publication contracts. A stable dataset may be
// rechecked without rewriting it, so do not equate its age with a failed job.
export function openCupCoverage(coverage: unknown): string {
  if (!coverage || typeof coverage !== "object") return "OpenCUP: copertura non verificabile";
  const c = coverage as Record<string, unknown>;
  const parsed = [
    c.projects_with_cup,
    c.projects_with_opencup_fresh,
    c.projects_with_opencup_stale,
    c.projects_pending_opencup,
  ];
  if (!parsed.every((n) => typeof n === "number" && Number.isSafeInteger(n) && n >= 0))
    return "OpenCUP: copertura non verificabile";
  const [total, fresh, stale, pending] = parsed as number[];
  if (!total || fresh + stale + pending !== total) return "OpenCUP: copertura non verificabile";
  return `OpenCUP nella copia: ${fresh}/${total} aggiornate, ${stale} non aggiornate, ${pending} in attesa`;
}

// Only a newer, comparable register observation with a changed active count
// establishes a lag; the age of a stable snapshot is not by itself a failure.
const alboOfficial = "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/igrid/4531/3713";
const romeDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" });
const asRecord = (x: unknown): Record<string, unknown> | undefined => x && typeof x === "object" && !Array.isArray(x) ? x as Record<string, unknown> : undefined;
function strictDay(x: unknown): x is string {
  return typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x) && validTime(x) && new Date(x).toISOString().slice(0, 10) === x;
}
function strictObservation(x: unknown): number {
  return typeof x === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(x) && strictDay(x.slice(0,10)) ? Date.parse(x) : NaN;
}
export function alboCopyStatus(aggregate: unknown, register: unknown, now = Date.now()): string {
  const a = asRecord(aggregate), r = asRecord(register);
  const invalid = "Albo: confronto non verificabile";
  if (!a || !r || a.officialUrl !== alboOfficial || r.officialUrl !== alboOfficial || a.schemaVersion !== 1 || a.provider !== "jcitygov" || r.schemaVersion !== "albo-registro.v1") return invalid;
  const ad = strictObservation(a.observedAt), rd = strictObservation(r.observedAt), total = a.total;
  if (!Number.isFinite(now) || !Number.isFinite(ad) || !Number.isFinite(rd) || ad > now + 60_000 || rd > now + 60_000 || typeof total !== "number" || !Number.isSafeInteger(total) || total < 0 || !Array.isArray(r.records) || !r.records.length || !Array.isArray(a.categoryCounts) || !a.categoryCounts.length) return invalid;
  let sum = 0;
  const categories = new Set<string>();
  for (const raw of a.categoryCounts) {
    const c = asRecord(raw);
    if (!c || typeof c.category !== "string" || categories.has(c.category) || typeof c.count !== "number" || !Number.isSafeInteger(c.count) || c.count < 0) return invalid;
    categories.add(c.category); sum += c.count;
  }
  if (sum !== total) return invalid;
  let active = 0;
  const ids = new Set<string>(), day = romeDay.format(rd);
  for (const raw of r.records) {
    const row = asRecord(raw);
    if (!row || (row.source !== "jcitygov" && row.source !== "tinnvision") || typeof row.number !== "string" || !/^20\d\d\/[1-9]\d*$/.test(row.number) || ids.has(row.number) || !strictDay(row.start) || !strictDay(row.end) || row.start > row.end || row.start > day) return invalid;
    ids.add(row.number);
    if (row.start <= day && day <= row.end) { if (row.source !== "jcitygov") return invalid; active++; }
  }
  const date = "Rilevazione · " + new Date(ad).toISOString().slice(0,10);
  if (rd > ad && rd - ad >= 2 * hour && active !== total)
    return date + ` · Albo: copia aggregata da riallineare (${total} contro ${active} nel registro del ${day})`;
  return date;
}


// Day of the MIMIT evidence, not the date of the successful workflow.
function fuelEvidenceDate(value: unknown, label: string, now: number) {
  if (!strictDay(value) || !Number.isFinite(now)) return "Data assente";
  const observed = Date.parse(value + "T00:00:00Z");
  const localDay = romeDay.format(now);
  const age = (Date.parse(localDay + "T00:00:00Z") - observed) / 86400000;
  return label + " · " + value + (age < 0 ? " · data futura da verificare" : age >= 2 ? " · estrazione non recente" : "");
}

export function fuelSnapshot(value: unknown, now = Date.now()) {
  return fuelEvidenceDate(value, "Prezzi delle 8", now);
}

// Inspect the actual dated archive partitions, not the daily price JSON or
// the status of its separate workflow. Bound the read to the newest indexed
// year; older partitions cannot contain a newer date under the archive format.
export async function fuelArchiveSnapshot(
  index: unknown, files: readonly string[], loadPart: (name:string)=>Promise<unknown>, now = Date.now(),
) {
  const validPart = /^20\d{2}_(?:[1-4]|daily)$/;
  const validName = (n: unknown): n is string => typeof n === "string" &&
    (validPart.test(n) || n === "2026_0" || n === "2026_0api");
  if (!Array.isArray(index) || !index.length || !index.every(validName) ||
      new Set(index).size !== index.length || files.length !== index.length ||
      [...files].sort().join("\n") !== [...index].sort().join("\n")) return "Copia non leggibile";
  const year = [...index].sort().at(-1)!.slice(0,4);
  let latest = "";
  try {
    for (const name of index.filter(n=>n.startsWith(year+"_"))) {
      const partition = asRecord(await loadPart(name));
      if (!partition || !Object.keys(partition).length) return "Copia non leggibile";
      for (const [day, raw] of Object.entries(partition)) {
        const quarter = strictDay(day) ? Math.ceil(Number(day.slice(5,7))/3) : NaN;
        const special = name === "2026_0" || name === "2026_0api";
        if (!strictDay(day) || day.slice(0,4)!==year ||
          (special ? day < "2026-10-01" || day > "2026-12-25" :
             name!==year+"_daily" && name!==year+"_"+quarter)) return "Copia non leggibile";
        if (special && (name === "2026_0api") !==
            (day >= "2026-10-26" && day <= "2026-12-01" && day !== "2026-11-26")) return "Copia non leggibile";
        const groups = asRecord(raw);
        const price = (n:unknown): n is number => typeof n==="number"&&Number.isFinite(n)&&n>0.1&&n<5;
        if (!groups || !Object.keys(groups).length) return "Copia non leggibile";
        for (const [fuel, group] of Object.entries(groups)) {
          if (!/^(Benzina|Gasolio|GPL) (self|servito)$/.test(fuel) || !Array.isArray(group) ||
            group.length!==3 || !price(group[0]) || !price(group[1]) || !Array.isArray(group[2]) ||
            !group[2].length) return "Copia non leggibile";
          const ids = new Set<string>();
          for (const row of group[2]) {
            if (!Array.isArray(row) || row.length!==7 || typeof row[0]!=="string" ||
              !/^\d+$/.test(row[0]) || ids.has(row[0]) || !price(row[5]) ||
              typeof row[6]!=="string" || !strictDay(row[6].slice(0,10)) ||
              !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(row[6]) ||
              !Number.isFinite(Date.parse(row[6]+"Z")) ||
              new Date(row[6]+"Z").toISOString().slice(0,19)!==row[6]) return "Copia non leggibile";
            const elapsed = (Date.parse(day)-Date.parse(row[6].slice(0,10)))/86400000;
            if (elapsed < 0 || elapsed > 8) return "Copia non leggibile";
            ids.add(row[0]);
          }
        }
        if (day > latest) latest = day;
      }
    }
  } catch {
    return "Copia non leggibile";
  }
  return fuelEvidenceDate(latest, "Archivio MIMIT", now);
}

async function snapshot(id: Feed[0], now = Date.now()) {
  const generated = "artifacts/lamezia-trasparente/src/data/generated/";
  const load = async (path: string) =>
    JSON.parse(await readFile(new URL("../" + path, import.meta.url), "utf8"));
  try {
    let value: unknown;
    let label: string;
    switch (id) {
      case "albo-ingestion":
        return alboCopyStatus(await load("data/public/albo/jcitygov-current.json"), await load("data/public/albo/registro.json"), now);
      case "albo-registro":
        value = (await load("data/public/albo/registro.json")).observedAt;
        label = "Osservazione registro";
        break;
      case "delibere-ingestion": {
        const dates: string[] = (
          await load("data/public/albo/delibere-jcitygov.json")
        ).records.map((r: { observedOn: string }) => r.observedOn);
        value = dates.sort().at(-1);
        label = "Ultima aggiunta";
        break;
      }
      case "anac-bdncp-sync":
        value = (await load("data/public/contracts/anac-authority/latest.json"))
          .lastSuccessAt;
        label = "Scansione ente";
        break;
      case "carburanti":
        return fuelSnapshot((await load("artifacts/lamezia-trasparente/src/data/carburanti/oggi.json")).date, now);
      case "open-data-carburanti": {
        const directory = new URL("../artifacts/lamezia-trasparente/public/fuel/",import.meta.url);
        const index:unknown = JSON.parse(await readFile(new URL("index.json",directory),"utf8"));
        const files = (await readdir(directory)).filter(name=>name.endsWith(".bin")).map(name=>name.slice(0,-4));
        return fuelArchiveSnapshot(index,files,async name=>JSON.parse(gunzipSync(await readFile(new URL(name+".bin",directory)),{maxOutputLength:32*1024*1024}).toString("utf8")),now);
      }
      case "lamezia-airport-monthly": {
        const month = (await load(generated + "lameziaAirTrafficMonthly.metadata.json")).latest_data_point;
        return typeof month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? "Ultimo mese · " + month : "Data assente";
      }
      case "lamezia-climate-data":
        value = (await load(generated + "lameziaClimateDaily.metadata.json"))
          .latest_data_point;
        label = "Ultimo dato";
        break;
      case "lamezia-opendata-series":
        value = (await load(generated + "lameziaIstatResidentsReference.json"))
          .retrievedAt;
        label = "Residenti ISTAT";
        break;
      case "lamezia-pnrr-static-data": {
        const pnrr = await load(generated + "lameziaPnrrProjects.json");
        value = pnrr.metadata?.materialized_at;
        label = "Copia PNRR";
        const date = typeof value === "string" && validTime(value)
          ? label + " · " + new Date(value).toISOString().slice(0, 10)
          : "Data assente";
        return date === "Data assente" ? date : date + " · " + openCupCoverage(pnrr.coverage);
      }
      default:
        return "—";
    }
    return typeof value === "string" && validTime(value)
      ? label + " · " + new Date(value).toISOString().slice(0, 10)
      : "Data assente";
  } catch {
    return "Copia non leggibile";
  }
}

export function snapshotAlert(value: string) {
  if (value === "Copia non leggibile" || value === "Data assente" || value.includes("Albo: copia aggregata da riallineare") || value === "Albo: confronto non verificabile") return true;
  if ((value.startsWith("Prezzi delle 8 · ") || value.startsWith("Archivio MIMIT · ")) &&
      / · (estrazione non recente|data futura da verificare)$/.test(value)) return true;
  if (!value.includes("OpenCUP")) return false;
  const counts = value.match(/OpenCUP nella copia: (\d+)\/(\d+) aggiornate/);
  return !counts || counts[1] !== counts[2] || counts[2] === "0";
}

export async function report(now = Date.now(), read: Read = readPublic, readSnapshot = snapshot) {
  const rows = await Promise.all(feeds.map((feed) => inspect(feed, now, read)));
  const dates = await Promise.all(feeds.map(([id]) => readSnapshot(id, now)));
  rows.forEach((row, i) => {
    if (snapshotAlert(dates[i])) {
      row.alert = true;
      row.state += " · copia da verificare";
    }
    if ((row.failures ?? 0) >= 2) {
      row.alert = true;
      row.state += " · errori ricorrenti " + row.failures + "/" + row.completed;
    }
  });
  const alerts = rows.filter((r) => r.alert);
  const markdown = [
    "## Controlli programmati",
    "",
    "**" + alerts.length + " su " + rows.length + " flussi da verificare**",
    "",
    "| Flusso | Esito | Ultimo avvio UTC | Ultimo ciclo riuscito UTC | Dato nel repository |",
    "|---|---|---|---|---|",
    ...rows.map(
      (r, i) =>
        `| ${r.label} | ${r.state} | ${link(r.latest)} | ${link(r.success)} | ${dates[i]} |`,
    ),
    "",
    "Le date indicano l’avvio delle esecuzioni su main. Il controllo considera gli ultimi dieci cicli programmati per flusso. Il trattino indica un dato non osservato nella finestra. Un ciclo riuscito può lasciare invariata la versione pubblicata.",
  ].join("\n");
  return { markdown, alerts, unavailable: rows.every((r) => r.unavailable) };
}

export function replaceReport(body: string, markdown: string) {
  const a = body.indexOf(start),
    b = body.indexOf(end);
  if (
    a < 0 ||
    b < a ||
    a !== body.lastIndexOf(start) ||
    b !== body.lastIndexOf(end)
  )
    throw new Error("Delimitatori del registro #2289 non validi");
  return (
    body.slice(0, a + start.length) + "\n" + markdown + "\n" + body.slice(b)
  );
}

export async function publishHealth(
  dry: boolean,
  request: (
    path: string,
    init?: RequestInit,
  ) => Promise<{ body?: string | null }>,
  build = report,
) {
  const result = await build();
  if (build === report && !result.unavailable && !dry)
    result.markdown += "\n\n" + await operations(Date.now());
  console.log(result.markdown);
  if (dry) return;
  if (process.env.GITHUB_STEP_SUMMARY)
    await appendFile(process.env.GITHUB_STEP_SUMMARY, result.markdown + "\n");
  if (result.unavailable)
    throw new Error(
      "Metadati Actions non disponibili, registro precedente conservato",
    );
  for (const row of result.alerts)
    console.warn("::warning::" + row.label + " · " + row.state);
  const issue = await request(tracker);
  const body = replaceReport(issue.body ?? "", result.markdown);
  if (body !== issue.body)
    await request(tracker, { method: "PATCH", body: JSON.stringify({ body }) });
}
