import { operations } from "./sourceOperations";
import { appendFile, readFile } from "node:fs/promises";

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
  ["civic-operations", "Coordinamento civico", 2],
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

// Public metadata only. Never pass the issues token to the Actions reader.
async function readPublic(path: string) {
  const response = await fetch(
    "https://api.github.com/repos/" + repository + "/actions/" + path,
    {
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    },
  );
  if (!response.ok) throw new Error("Actions metadata unavailable");
  return response.json();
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
    if (!Array.isArray(payload.workflow_runs)) throw new Error();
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
  } catch {
    return {
      label,
      state: "Verifica non disponibile",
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

async function snapshot(id: Feed[0]) {
  const generated = "artifacts/lamezia-trasparente/src/data/generated/";
  const load = async (path: string) =>
    JSON.parse(await readFile(new URL("../" + path, import.meta.url), "utf8"));
  try {
    let value: unknown;
    let label: string;
    switch (id) {
      case "albo-ingestion":
        value = (await load("data/public/albo/jcitygov-current.json"))
          .observedAt;
        label = "Rilevazione";
        break;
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
      case "civic-operations":
        value = (await load("scripts/operations/civic-cycles.json")).latestCycle?.at;
        label = "Ultimo ciclo";
        break;
      case "anac-bdncp-sync":
        value = (await load("data/public/contracts/anac-authority/latest.json"))
          .lastSuccessAt;
        label = "Scansione ente";
        break;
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
  if (value === "Copia non leggibile" || value === "Data assente") return true;
  if (!value.includes("OpenCUP")) return false;
  const counts = value.match(/OpenCUP nella copia: (\d+)\/(\d+) aggiornate/);
  return !counts || counts[1] !== counts[2] || counts[2] === "0";
}

export async function report(now = Date.now(), read: Read = readPublic, readSnapshot = snapshot) {
  const rows = await Promise.all(feeds.map((feed) => inspect(feed, now, read)));
  const dates = await Promise.all(feeds.map(([id]) => readSnapshot(id)));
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
