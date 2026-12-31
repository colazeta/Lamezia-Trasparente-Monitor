// Registro dell’Albo: una riga per ogni pubblicazione vista, senza eccezioni.
//
// Il registro del Comune tiene gli atti pochi giorni. Qui restano numero, date,
// tipo, ufficio, estremi dell’atto e argomento, tutti scelti da un vocabolario
// chiuso (data/public/albo/registro-voci.json). L’oggetto si legge in memoria
// per scegliere l’argomento e non esce: né testi, né nomi, né allegati.
//
//   node scripts/albo-registro.mjs [coda.json]   legge l’Albo e aggiorna il file
//   node scripts/albo-registro.mjs --validate    controlla il file già salvato
import { readFileSync } from "node:fs";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { acquireRows, OFFICIAL_URL } from "./albo-jcitygov-current.mjs";
import { projectDetermination } from "./contracts/alboCurrentContracts.mjs";

export const SCHEMA = "albo-registro.v1";
const file = new URL("../data/public/albo/registro.json", import.meta.url);
export const voci = JSON.parse(
  readFileSync(
    new URL("../data/public/albo/registro-voci.json", import.meta.url),
    "utf8",
  ),
);
const rules = (list) =>
  list
    .filter((entry) => entry.regola)
    .map((entry) => ({ ...entry, test: new RegExp(entry.regola) }));
const kinds = rules(voci.tipi);
const offices = rules(voci.uffici);
const topics = rules(voci.argomenti);
const reserved = new Set(
  voci.tipi.filter((k) => k.riservato).map((k) => k.id),
);
const ids = (list) => new Set(list.map((entry) => entry.id));
const known = {
  kind: ids(voci.tipi),
  office: ids(voci.uffici),
  topic: ids(voci.argomenti),
};

// Con queste parole l’atto può raccontare la vita di una persona: restano
// tipo, ufficio e argomento, senza il rimando alla singola scheda.
const PERSONAL =
  /\b(?:MINOR[EI]\b|DISABIL|FRAGIL|SANITAR|BENEFICIAR|RISERVAT|OMISSIS|GIUDIZ|PIGNOR|CONTENZIOS|PENAL|RICORS|SENTENZA|TRIBUNAL|ASSISTEN|LEGAL[EI]\b|INCIDENT|SINISTR|SOCCORSO|DIPENDENT|DIMISSION|MOBILITA VOLONTARIA|ASPETTATIV|CONGED|PENSION|NUCLEI|FAMIGL|DISAGIO|POVERTA|ALLOGG|MOROSIT|INGIUNZION|DIFFIDA|ABUSIV|SANATORIA|CONDONO|RESIDENZ|IRREPERIBIL|EREDI)/;

export const plain = (text) =>
  (text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[’`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
const first = (list, text) => list.find((entry) => entry.test.test(text))?.id;

/** Tipo, ufficio e argomento di una pubblicazione, dalle parole del Comune. */
export function classify({ type, office, subject }) {
  const kind = first(kinds, plain(type)) ?? "altro";
  const withheld = reserved.has(kind);
  // «Calendario lavori» in una convocazione non parla di lavori pubblici.
  const topic = kind.startsWith("convocazione-")
    ? "organi"
    : withheld || !subject
      ? undefined
      : first(topics, plain(subject));
  return {
    kind,
    office: withheld ? undefined : first(offices, plain(office)),
    topic,
    personal:
      withheld ||
      kind === "permesso-costruire" ||
      PERSONAL.test(plain(subject)),
  };
}

const compact = (record) =>
  Object.fromEntries(
    Object.entries(record).filter(([, value]) => value !== undefined),
  );
const iso = (value) =>
  /^\d\d\/\d\d\/20\d\d$/.test(value ?? "")
    ? value.split("/").reverse().join("-")
    : undefined;

/** Una riga dell’esportazione ufficiale → un record del registro. */
export function projectRow(row) {
  const external = Boolean(row[13].trim());
  const { kind, office, topic, personal } = classify({
    type: row[19],
    office: external ? "" : row[1],
    subject: row[2],
  });
  const actDate = iso(row[16]);
  const own = !external && !reserved.has(kind);
  return compact({
    number: `${row[5]}/${row[6]}`,
    start: iso(row[22]),
    end: iso(row[23]),
    kind,
    office: external && !reserved.has(kind) ? "altro-ente" : office,
    act:
      own && actDate && /^[1-9]\d{0,6}$/.test(row[4])
        ? { number: row[4], date: actDate }
        : undefined,
    topic,
    cig: projectDetermination(row)?.cig,
    detail: personal ? undefined : Number(row[24].match(/(\d+)$/)?.[1]),
    source: "jcitygov",
  });
}

const fail = (reason) => {
  throw new Error(`albo-registro:${reason}`);
};
const isDay = (s) =>
  typeof s === "string" &&
  /^20\d\d-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;
const FIELDS = new Set(
  "number start end kind office act topic cig detail source".split(" "),
);
const order = (a, b) => {
  const [ya, na] = a.number.split("/").map(Number);
  const [yb, nb] = b.number.split("/").map(Number);
  return yb - ya || nb - na;
};

/** Ferma qualunque campo fuori dal vocabolario prima che arrivi al sito. */
export function requireSafeRegister(register) {
  if (
    !register ||
    Object.keys(register).sort().join() !==
      "observedAt,officialUrl,records,schemaVersion" ||
    register.schemaVersion !== SCHEMA ||
    register.officialUrl !== OFFICIAL_URL ||
    !(Date.parse(register.observedAt) > 0) ||
    !Array.isArray(register.records)
  )
    fail("forma");
  const seen = new Set();
  for (const r of register.records) {
    const act = r.act;
    if (
      Object.keys(r).some((key) => !FIELDS.has(key)) ||
      !/^20\d\d\/[1-9]\d{0,9}$/.test(r.number) ||
      seen.has(r.number) ||
      !isDay(r.start) ||
      !isDay(r.end) ||
      r.start > r.end ||
      !known.kind.has(r.kind) ||
      (r.office !== undefined && !known.office.has(r.office)) ||
      (r.topic !== undefined && !known.topic.has(r.topic)) ||
      (act !== undefined &&
        (Object.keys(act).sort().join() !== "date,number" ||
          !/^[1-9]\d{0,6}$/.test(act.number) ||
          !isDay(act.date))) ||
      (r.cig !== undefined &&
        !/^(?:\d{7}[A-F0-9]{3}|[A-UXYZ][A-F0-9]{9})$/.test(r.cig)) ||
      (r.detail !== undefined && !(Number.isInteger(r.detail) && r.detail > 0)) ||
      !["jcitygov", "tinnvision"].includes(r.source) ||
      (reserved.has(r.kind) && (r.office || r.act || r.topic || r.cig || r.detail))
    )
      fail(`record ${r?.number}`);
    seen.add(r.number);
  }
  return register;
}

/** Unisce più letture. Vince l’ultima; un numero già visto non si perde mai. */
export function mergeRegister(observedAt, ...readings) {
  const byNumber = new Map();
  for (const records of readings)
    for (const record of records) byNumber.set(record.number, record);
  return requireSafeRegister({
    schemaVersion: SCHEMA,
    observedAt,
    officialUrl: OFFICIAL_URL,
    records: [...byNumber.values()].sort(order),
  });
}

const romeDay = (instant) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date(instant)).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};
const idsAt = (records, day) => records
  .filter((r) => r.start <= day && day <= r.end)
  .map((r) => r.number).sort();
const sameIds = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** A verified expiry-only change must advance the public reading, not the history. */
export function shouldReplaceRegister(saved, next, activeRecords) {
  if (Date.parse(next.observedAt) <= Date.parse(saved.observedAt))
    fail("lettura non successiva");
  const previous = idsAt(saved.records, romeDay(saved.observedAt));
  const current = idsAt(next.records, romeDay(next.observedAt));
  // The UI derives the active window from the retained dates and observedAt.
  // Reconcile it before accepting any change, including an addition or correction.
  // A new record must not mask a missing, duplicate or out-of-window observation.
  const observed = activeRecords.map((record) => record.number).sort();
  if (!sameIds(current, observed)) fail("finestra non riconciliata");
  if (JSON.stringify(next.records) !== JSON.stringify(saved.records)) return true;
  return !sameIds(previous, current);
}

export function serialise(register) {
  const { records, ...head } = register;
  const lines = Object.entries(head).map(
    ([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)},`,
  );
  return `{\n${lines.join("\n")}\n  "records": [\n${records
    .map((record) => `    ${JSON.stringify(record)}`)
    .join(",\n")}\n  ]\n}\n`;
}

/**
 * Conteggi per tenere aggiornato il vocabolario. Solo diciture del Comune e
 * parole comuni a più atti: nessun oggetto, nessun nome.
 */
export function vocabularyGaps(rows) {
  const count = (values) =>
    Object.entries(
      values.reduce((all, v) => ({ ...all, [v]: (all[v] ?? 0) + 1 }), {}),
    ).sort((a, b) => b[1] - a[1]);
  const words = new Map();
  let without = 0;
  for (const row of rows) {
    const { kind, topic } = classify({
      type: row[19],
      office: row[1],
      subject: row[2],
    });
    if (reserved.has(kind) || topic) continue;
    without++;
    for (const word of new Set(plain(row[2]).match(/\b[A-Z]{5,}\b/g) ?? []))
      words.set(word, (words.get(word) ?? 0) + 1);
  }
  const municipal = rows.filter(
    (row) => row[18] === "ATTI AMMINISTRATIVI" && !row[13].trim(),
  );
  return {
    types: count(rows.map((row) => `${row[18]} / ${row[19]}`)),
    officesWithoutEntry: count(
      municipal
        .map((row) => plain(row[1]))
        .filter((office) => office && !first(offices, office)),
    ).filter(([, n]) => n >= 2),
    withoutTopic: without,
    words: [...words].filter(([, n]) => n >= 4).sort((a, b) => b[1] - a[1]),
  };
}

const read = async (path) =>
  requireSafeRegister(JSON.parse(await readFile(path, "utf8")));

async function run(args) {
  const saved = await read(file);
  if (args[0] === "--validate") return;
  const queued = args[0] ? (await read(args[0])).records : [];
  const rows = [];
  const { observedAt, records } = await acquireRows((row) => {
    rows.push(row);
    return projectRow(row);
  });
  const next = mergeRegister(observedAt, queued, saved.records, records);
  const changed = shouldReplaceRegister(saved, next, records);
  if (changed) {
    const temporary = new URL(`${randomUUID()}.tmp`, file);
    try {
      await writeFile(temporary, serialise(next), { flag: "wx" });
      await rename(temporary, file);
    } finally {
      await rm(temporary, { force: true });
    }
  }
  console.log(
    JSON.stringify(
      {
        changed,
        active: records.length,
        added: next.records.length - saved.records.length,
        total: next.records.length,
        ...vocabularyGaps(rows),
      },
      null,
      1,
    ),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  run(process.argv.slice(2)).catch((error) => {
    const reason = String(error?.message ?? "");
    console.error(
      `Registro non aggiornato: ${/^(?:albo-registro:[\w /-]+|[a-z-]+)$/.test(reason) ? reason : "fonte o salvataggio"}`,
    );
    process.exitCode = 1;
  });
