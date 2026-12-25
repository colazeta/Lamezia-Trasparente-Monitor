import { readFile, mkdir, open, rename, rm } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const ORIGIN = "https://lameziaterme.trasparenza-valutazione-merito.it";
const ROOT = "/web/trasparenza/papca-ap";
export const OFFICIAL_URL = ORIGIN + ROOT + "/-/papca/igrid/4531/3713";
const PORTLET = "jcitygovalbopubblicazioni_WAR_jcitygovalbiportlet";
const LIMIT_BYTES = 5 * 1024 * 1024;
const MAX_RECORDS = 10000;
const COLUMN_NAMES = [
  "Proponente", "Proponente descrizione", "Oggetto", "Anno", "Numero",
  "Anno registrazione", "Numero registrazione", "Anno Protocollo",
  "Numero Protocollo", "Classifica descrizione", "Dirigente descrizione",
  "Assessore descrizione", "Data esecutività", "Mittente", "Numero allegati",
  "Data documento", "Data atto", "Spesa prevista", "Titolo categoria",
  "Titolo sottocategoria", "Contenuto", "Estremi dei principali documenti ...",
  "Data inizio pubblicazione", "Data fine pubblicazione", "Url atto",
];
const BROAD = ["Atti amministrativi", "Pubblicazioni generali", "Altre pubblicazioni"];
const COLLAPSED = "Pubblicazioni";
const PRIVACY_MINIMUM = 5;
const DETAIL = /^\/web\/trasparenza\/papca-ap\/-\/papca\/display\/([1-9]\d{0,14})$/;
const OUTPUT = new URL("../data/public/albo/jcitygov-current.json", import.meta.url);

const fail = (code) => { throw new Error(code); };
const plainObjectWithKeys = (x, keys) => x !== null && typeof x === "object" &&
  Object.getPrototypeOf(x) === Object.prototype && Object.keys(x).sort().join() === [...keys].sort().join();
const isoTime = (s) => typeof s === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s) &&
  Number.isFinite(Date.parse(s)) && new Date(s).toISOString() === s;
function urlFor(input) {
  let parsed;
  try { parsed = new URL(input, OFFICIAL_URL); } catch { fail("unexpected-source-url"); }
  if (parsed.origin !== ORIGIN || parsed.username || parsed.password || parsed.hash) fail("unexpected-source-url");
  return parsed;
}
function detailId(input, fromGrid) {
  const url = urlFor(input);
  const match = url.pathname.match(DETAIL);
  if (!match || (url.search !== "" && !(fromGrid && url.search === "?p_p_state=pop_up"))) {
    fail("unexpected-detail-url");
  }
  return match[1];
}

export function parseOfficialGrid(html) {
  const summaries = [...html.matchAll(/Sono\s+stati\s+trovati\s*<strong>\s*([0-9]+)\s*<\/strong>\s*risultati\s+in\s*<strong>\s*([0-9]+)\s*<\/strong>\s*pagine\./gi)];
  if (summaries.length !== 1) fail("grid-total-unavailable");
  const total = Number(summaries[0][1]), pages = Number(summaries[0][2]);
  if (!Number.isInteger(total) || total < 1 || total > MAX_RECORDS || pages !== Math.ceil(total / 20)) fail("grid-unexpected-pagination");

  const exports = [], visibleIds = new Set();
  for (const [anchor] of html.matchAll(/<a\b[^>]*>/gi)) {
    const attrs = Object.fromEntries([...anchor.matchAll(/\b([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)]
      .map(([, k, a, b]) => [k.toLowerCase(), (a ?? b).replaceAll("&amp;", "&")]));
    if (!attrs.href) continue;
    if (attrs.class?.split(/\s+/).includes("btn-exportcsv")) exports.push(attrs.href);
    if (attrs.class?.split(/\s+/).includes("master-detail-list-link-a") && attrs.href.includes("/-/papca/display/")) {
      visibleIds.add(detailId(attrs.href, true));
    }
  }
  if (exports.length !== 1 || visibleIds.size !== Math.min(total, 20)) fail("unexpected-grid-anchors");
  const exportUrl = urlFor(exports[0]);
  const params = exportUrl.searchParams;
  const exactParams = {
    p_p_id: PORTLET, p_p_lifecycle: "2", p_p_state: "pop_up", p_p_mode: "view",
    p_p_resource_id: "exportList", p_p_cacheability: "cacheLevelPage",
    [`_${PORTLET}_format`]: "csv", [`_${PORTLET}_action`]: "mostraLista",
    [`_${PORTLET}_fromAction`]: "eseguiFiltro",
  };
  if (exportUrl.pathname !== ROOT || [...params].length !== Object.keys(exactParams).length ||
      Object.entries(exactParams).some(([k, expected]) => params.getAll(k).join() !== expected)) {
    fail("unexpected-export-url");
  }
  return { total, visibleIds: [...visibleIds], exportUrl: exportUrl.href };
}

export function parseCsv(contents) {
  const data = contents.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [], value = "", state = "start";
  function finishField() { row.push(value); value = ""; state = "start"; }
  function finishRow() {
    finishField();
    if (row.length !== COLUMN_NAMES.length || rows.length > MAX_RECORDS) fail("csv-unexpected-shape");
    rows.push(row);
    row = [];
  }
  for (let i = 0; i < data.length; i++) {
    const ch = data[i];
    if (ch === "\0") fail("csv-nul");
    if (state === "quoted") {
      if (ch === '"') state = "closed";
      else value += ch;
      continue;
    }
    if (state === "closed" && ch === '"') { value += '"'; state = "quoted"; continue; }
    if (ch === ",") { finishField(); continue; }
    if (ch === "\r" || ch === "\n") {
      if (ch === "\r") { if (data[i + 1] !== "\n") fail("csv-bare-cr"); i++; }
      finishRow();
      continue;
    }
    if (state === "closed") fail("csv-after-closing-quote");
    if (ch === '"') {
      if (state !== "start") fail("csv-unexpected-quote");
      state = "quoted";
    } else {
      value += ch;
      state = "unquoted";
    }
  }
  if (state === "quoted") fail("csv-unterminated-quote");
  if (row.length || value || state !== "start") finishRow();
  if (rows[0]?.some((c, i) => c !== COLUMN_NAMES[i]) || !rows[0]) fail("csv-unexpected-header");
  return rows.slice(1);
}

function italianDate(value) {
  const m = value.match(/^(\d\d)\/(\d\d)\/(\d{4})$/);
  if (!m) fail("csv-unexpected-date");
  const date = `${m[3]}-${m[2]}-${m[1]}`;
  if (!isoTime(`${date}T00:00:00.000Z`)) fail("csv-invalid-date");
  return date;
}
const localToday = (now) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};
export function buildPublicSnapshot(html, csv, now = new Date()) {
  const grid = parseOfficialGrid(html);
  const rows = parseCsv(csv);
  if (rows.length !== grid.total) fail("csv-count-does-not-match-grid");
  const count = [0, 0, 0], registrations = new Set(), ids = new Set();
  const today = localToday(now);
  for (const [i, row] of rows.entries()) {
    if (!/^20\d\d$/.test(row[5]) || !/^[1-9]\d{0,9}$/.test(row[6])) fail("csv-unexpected-registration");
    const registration = `${row[5]}/${row[6]}`, detail = detailId(row[24], false);
    if (registrations.has(registration) || ids.has(detail)) fail("csv-duplicate-identity");
    registrations.add(registration); ids.add(detail);
    if (i < grid.visibleIds.length && detail !== grid.visibleIds[i]) fail("csv-grid-order-mismatch");
    const start = italianDate(row[22]), end = italianDate(row[23]);
    if (start > end || today < start || today > end) fail("csv-inactive-publication");
    const category = row[18].trim();
    if (!category) fail("csv-category-unavailable");
    count[category === "ATTI AMMINISTRATIVI" ? 0 : category === "PUBBLICAZIONI GENERALI" ? 1 : 2]++;
  }
  const categoryCounts = count.some((n) => n > 0 && n < PRIVACY_MINIMUM)
    ? [{ category: COLLAPSED, count: grid.total }]
    : count.flatMap((n, i) => n ? [{ category: BROAD[i], count: n }] : []);
  return { schemaVersion: 1, provider: "jcitygov", observedAt: now.toISOString(), officialUrl: OFFICIAL_URL, total: grid.total, categoryCounts };
}

export function requireSafeSnapshot(snapshot) {
  if (!plainObjectWithKeys(snapshot, ["schemaVersion", "provider", "observedAt", "officialUrl", "total", "categoryCounts"]) ||
      snapshot.schemaVersion !== 1 || snapshot.provider !== "jcitygov" || snapshot.officialUrl !== OFFICIAL_URL ||
      !isoTime(snapshot.observedAt) || !Number.isInteger(snapshot.total) || snapshot.total < 1 || snapshot.total > MAX_RECORDS ||
      !Array.isArray(snapshot.categoryCounts) || !snapshot.categoryCounts.length ||
      snapshot.categoryCounts.some((x) => !plainObjectWithKeys(x, ["category", "count"]) || !Number.isInteger(x.count) || x.count < 1) ||
      snapshot.categoryCounts.reduce((sum, x) => sum + x.count, 0) !== snapshot.total) fail("unsafe-public-snapshot");
  if (snapshot.categoryCounts.length === 1 && snapshot.categoryCounts[0].category === COLLAPSED) return;
  let previous = -1;
  for (const x of snapshot.categoryCounts) {
    const index = BROAD.indexOf(x.category);
    if (index <= previous || x.count < PRIVACY_MINIMUM) fail("unsafe-category-breakdown");
    previous = index;
  }
}

async function bodyOf(response, expected) {
  if (!response.ok || response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== expected ||
      !response.body) fail(`unexpected-http-${expected === "text/html" ? "grid" : "csv"}`);
  let size = 0;
  const chunks = [];
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > LIMIT_BYTES) fail("source-size-limit");
    chunks.push(chunk);
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks));
}
async function checkedExport(fetcher, now) {
  const options = { redirect: "error", signal: AbortSignal.timeout(60000) };
  const page = await fetcher(OFFICIAL_URL, options);
  // Fixed HTTPS origin, redirect disabled; forward only well-formed same-host session cookies.
  const cookies = new Map();
  for (const cookie of page.headers.getSetCookie()) {
    const pair = cookie.split(";")[0];
    if (!/^(?:JSESSIONID|cookiesession1|COOKIE_SUPPORT|GUEST_LANGUAGE_ID)=[A-Za-z0-9_.%+~:=-]+$/.test(pair)) continue;
    const domain = cookie.match(/;\s*domain=([^;]+)/i)?.[1]?.trim().toLowerCase().replace(/^\./, "");
    if (domain && domain !== new URL(OFFICIAL_URL).hostname) continue;
    const path = cookie.match(/;\s*path=([^;]+)/i)?.[1]?.trim();
    if (path && path !== "/" && ROOT !== path && !ROOT.startsWith(path.endsWith("/") ? path : path + "/")) continue;
    cookies.set(pair.split("=")[0], pair);
  }
  if (!cookies.has("JSESSIONID")) fail("missing-source-session");
  const html = await bodyOf(page, "text/html");
  const grid = parseOfficialGrid(html);
  const exportResponse = await fetcher(grid.exportUrl, { ...options, headers: { cookie: [...cookies.values()].join("; ") } });
  const csv = await bodyOf(exportResponse, "text/csv");
  const instant = now();
  return { snapshot: buildPublicSnapshot(html, csv, instant), csv, today: localToday(instant) };
}

export async function acquire(fetcher = fetch, now = () => new Date()) {
  return (await checkedExport(fetcher, now)).snapshot;
}

// Separate opt-in reader. No CSV, subject, name, attachment or URL escapes.
// Keep the aggregate snapshot, CLI, logging and its publication gate unchanged.
const bodies = new Map([
  ["DELIBERA DI GIUNTA", "giunta"],
  ["DELIBERA DI GIUNTA COMUNALE", "giunta"],
  ["DELIBERA DI CONSIGLIO", "consiglio"],
  ["DELIBERA DI CONSIGLIO COMUNALE", "consiglio"],
]);
export function projectDelibera(row, observedOn) {
  if (row[18] !== "ATTI AMMINISTRATIVI" || row[13].trim()) return null;
  const organ = bodies.get(row[19].trim().toUpperCase());
  if (!organ) {
    if (/^DELIBER/i.test(row[19].trim())) fail("unrecognised-deliberation-type");
    return null;
  }
  const actDate = italianDate(row[16]);
  if (row[3] !== actDate.slice(0, 4) || !/^[1-9]\d{0,6}$/.test(row[4]) ||
      !/^20\d\d$/.test(row[5]) || !/^[1-9]\d{0,9}$/.test(row[6])) fail("invalid-deliberation");
  return {
    organ, number: row[4], actDate, registration: row[5] + "/" + row[6],
    start: italianDate(row[22]), end: italianDate(row[23]), observedOn,
  };
}

export async function acquireDelibere(fetcher = fetch, now = () => new Date()) {
  const { csv, today } = await checkedExport(fetcher, now);
  return parseCsv(csv).map(row => projectDelibera(row, today)).filter(Boolean);
}

// Same transport, identity and live-window checks, one projection per row.
// The caller must return closed-vocabulary fields only: no subject, name or CSV.
export async function acquireRows(project, fetcher = fetch, now = () => new Date()) {
  const { csv, today, snapshot } = await checkedExport(fetcher, now);
  return { observedAt: snapshot.observedAt, today, records: parseCsv(csv).map((row) => project(row, today)) };
}

const DAY = 24 * 60 * 60 * 1000;
const sameAggregate = (a, b) => a.total === b.total &&
  JSON.stringify(a.categoryCounts) === JSON.stringify(b.categoryCounts);

export function sameRecentObservedSnapshot(fresh, recovered) {
  requireSafeSnapshot(fresh);
  requireSafeSnapshot(recovered);
  const elapsed = Date.parse(fresh.observedAt) - Date.parse(recovered.observedAt);
  return elapsed >= 0 && elapsed < DAY && sameAggregate(fresh, recovered);
}

export function shouldReplaceSnapshot(candidate, prior) {
  requireSafeSnapshot(candidate);
  if (prior === null) return true;
  requireSafeSnapshot(prior);
  if (candidate.observedAt <= prior.observedAt) fail("snapshot-not-newer");
  return !sameRecentObservedSnapshot(candidate, prior);
}
async function run(args) {
  if (args.length > 1 || (args.length && args[0] !== "--check")) fail("unexpected-arguments");
  const snapshot = await acquire();
  requireSafeSnapshot(snapshot);
  const target = fileURLToPath(OUTPUT);
  let prior = null;
  try { prior = JSON.parse(await readFile(target, "utf8")); } catch (e) { if (e?.code !== "ENOENT") throw e; }
  const wouldChange = shouldReplaceSnapshot(snapshot, prior);
  if (wouldChange && !args.length) {
    await mkdir(dirname(target), { recursive: true });
    const temporary = `${target}.${randomUUID()}.tmp`;
    try {
      const file = await open(temporary, "wx", 0o644);
      try { await file.writeFile(JSON.stringify(snapshot, null, 2) + "\n"); }
      finally { await file.close(); }
      await rename(temporary, target);
    } finally { await rm(temporary, { force: true }); }
  }
  // Aggregate only. Never log originals, CSV rows, detail URLs, cookies or exceptions containing values.
  console.log(JSON.stringify({ ...snapshot, candidateChanged: wouldChange, localWrite: wouldChange && !args.length }));
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  run(process.argv.slice(2)).catch((error) => {
    const code = error?.message;
    // Our failure codes are lower-case words; suppress external/network error payloads.
    console.error(`JCityGov current data not replaced: ${typeof code === "string" && /^[a-z-]+$/.test(code) ? code : "source-or-storage-failure"}`);
    process.exitCode = 1;
  });
}
