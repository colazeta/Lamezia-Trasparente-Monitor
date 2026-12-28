import { readFile } from "node:fs/promises";

const data = "artifacts/lamezia-trasparente/src/data/";
const generated = data + "generated/lamezia";
const contracts = "data/public/contracts/";
const files = [
  ["Albo attivo", "data/public/albo/jcitygov-current.json", "observedAt"],
  ["Registro Albo", "data/public/albo/registro.json", "observedAt"],
  ["Delibere", "data/public/albo/delibere-jcitygov.json", "observedOn"],
  ["Determine", contracts + "albo-current/latest.json", "observedAt"],
  ["ANAC ente", contracts + "anac-authority/latest.json", "lastSuccessAt"],
  ["ANAC archivi CIG", contracts + "anac-bdncp/latest.json", "lastSuccessAt"],
  ["ANAC schede CIG", contracts + "anac-bdncp/latest.json", "acquiredAt"],
  ["OpenCUP", generated + "PnrrProjects.json", "acquired_at"],
  ["Residenti ISTAT", generated + "IstatResidentsReference.json", "retrievedAt"],
  ["Serie comunale", generated + "DemographicTrend.json", "municipal"],
  ["Famiglie", generated + "FamiliesChildren.json", "municipal"],
  ["Stranieri", generated + "ForeignResidentsAgeSex.json", "municipal"],
  ["Clima", generated + "ClimateDaily.metadata.json", "generated_at"],
  ["Aeroporto", generated + "AirTrafficMonthly.metadata.json", "generated_at"],
] as const;

type Field = (typeof files)[number][2];
type Stamp = { read?: string; modified?: string; acquired?: string; generated?: string };
type Raw = Record<string, unknown>;
const object = (v: unknown): Raw => v && typeof v === "object" ? v as Raw : {};
function stamp(value: unknown) {
  if (typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value) ||
      !Number.isFinite(Date.parse(value)) ||
      new Date(value.slice(0, 10)).toISOString().slice(0, 10) !== value.slice(0, 10)) return;
  return value.length === 10 ? value : new Date(value).toISOString().slice(0,16).replace("T", " ");
}

export function evidenceTimes(field: Field, payload: unknown): Stamp {
  const d = object(payload);
  const meta = object(d.metadata);
  if (field === "municipal") return {
    modified: stamp(meta.resource_last_modified),
    generated: stamp(meta.generated_at),
  };
  if (field === "generated_at") return { generated: stamp(d.generated_at) };
  if (field === "observedAt") return { read: stamp(d.observedAt) };
  if (field === "retrievedAt" || field === "lastSuccessAt")
    return { acquired: stamp(d[field]), read: stamp(d[field]) };
  const rows = field === "acquiredAt" ? object(d.cigDetails).records :
    field === "observedOn" ? d.records : d.projects;
  const dates = (Array.isArray(rows) ? rows : []).map(row => {
    const item = field === "acquired_at" ? object(object(row).opencup_acquisition) : object(row);
    return stamp(item[field]);
  }).filter((v): v is string => !!v).sort();
  const last = dates.at(-1);
  if (field === "observedOn") return { read: last };
  return { acquired: last, read: last, generated: stamp(meta.materialized_at) };
}

export type Confirmation = { time: string; changed: Set<string> };
export function verifiedRelease(live: string, local: string, proof: unknown, diff: unknown): Confirmation | undefined {
  if (![live, local].every(v => /^[a-f0-9]{40}$/.test(v))) return;
  const run = object(proof);
  const time = stamp(run.updated_at);
  if (!time || run.head_sha !== live || run.conclusion !== "success" || run.head_branch !== "main" ||
      run.path !== ".github/workflows/cloudflare-pages-deploy.yml") return;
  if (live === local) return { time, changed: new Set() };
  const comparison = object(diff);
  const paths = comparison.files;
  // GitHub caps compare at 300 files. Never infer identity from a partial list.
  if (comparison.status !== "ahead" || comparison.behind_by !== 0 ||
      object(comparison.base_commit).sha !== live || !Array.isArray(paths) || paths.length >= 300 ||
      paths.some(x => typeof object(x).filename !== "string")) return;
  const changed = new Set<string>();
  for (const path of paths) {
    const f = object(path);
    changed.add(String(f.filename));
    if (typeof f.previous_filename === "string") changed.add(f.previous_filename);
  }
  return { time, changed };
}

export async function chronology(proof?: Confirmation) {
  const output = [
    "### Date documentate per le copie dei dati · UTC", "",
    "| Copia | Lettura attestata | Modifica fonte | Acquisizione | Generazione | Rilascio verificato |",
    "|---|---|---|---|---|---|",
  ];
  for (const [label, path, field] of files) {
    try {
      const row = evidenceTimes(field, JSON.parse(await readFile(new URL("../" + path, import.meta.url), "utf8")));
      const released = !proof ? undefined : proof.changed.has(path) ? "Copia diversa" : proof.time;
      output.push("| " + [label, row.read, row.modified, row.acquired, row.generated, released]
        .map(cell => cell || "—").join(" | ") + " |");
    } catch {
      output.push("| " + label + " | Copia illeggibile | — | — | — | — |");
    }
  }
  output.push("", "Gli avvii sono nella tabella dei flussi. Il trattino indica un dato non attestato. Per le copie per riga si mostra la data più recente disponibile. Le consultazioni successive senza modifica possono mancare. Il rilascio indica la fine della verifica Pages della revisione online contenente lo stesso file. La visibilità dei singoli dati richiede una prova sulla pagina.");
  return output.join("\n");
}
