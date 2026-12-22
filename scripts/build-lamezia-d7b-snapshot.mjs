import { createHash } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const app = "https://demo.istat.it/app/";
const endpoint = app + "RPCCerca.php";
const output = new URL("../artifacts/lamezia-trasparente/src/data/generated/lameziaD7bSnapshot.json", import.meta.url);
const code = "079160", name = "Lamezia Terme";
const amounts = ["pop_iniziale", "nati_vivi", "morti", "imm_altrocomune",
  "emi_altrocomune", "imm_estero", "emi_estero", "pop_finale",
  "iscr_altrimotivi", "canc_altrimotivi"];
const balances = ["saldo_naturale", "saldomig_interno", "saldomig_estero", "saldo_altrimotivi"];
const safeFields = [...amounts, ...balances, "var_terr"];
const balanceInputs = [
  ["saldo_naturale", "nati_vivi", "morti"],
  ["saldomig_interno", "imm_altrocomune", "emi_altrocomune"],
  ["saldomig_estero", "imm_estero", "emi_estero"],
  ["saldo_altrimotivi", "iscr_altrimotivi", "canc_altrimotivi"],
];
const noSummary = { from: null, to: null, periods: 0, observedChange: null,
  naturalBalance: null, internalBalance: null, foreignBalance: null,
  adjustment: null, dominantComponent: null, exactPeriods: 0, narrative: null };

export function materialiseD7b(raw, retrievedAt, prior = null) {
  const cutoff = new Date(retrievedAt);
  if (!Number.isFinite(cutoff.getTime()) || !/^\d{4}-\d{2}-\d{2}T/.test(retrievedAt)) throw new Error("Missing observation retrieval time");
  if (Buffer.byteLength(raw, "utf8") > 256000) throw new Error("Unexpected D7B response size");
  const source = JSON.parse(raw);
  const yearMatch = String(source.caption).match(/Bilancio demografico mensile anno (20\d{2}) \(dati provvisori\)/);
  const year = Number(yearMatch?.[1]);
  if (!yearMatch || year < 2019 || year > cutoff.getUTCFullYear() ||
      source.Status !== true || !Array.isArray(source.datatable?.data) ||
      !String(source.caption).includes("Bilancio demografico mensile anno " + year + " (dati provvisori)") ||
      !String(source.caption).includes("Comune: " + name) ||
      !String(source.nota).includes("Il dato della popolazione inizio periodo di gennaio è definitivo.")) {
    throw new Error("Unverified D7B table identity or preliminary-status note");
  }
  const rows = source.datatable.data;
  if (rows.length === 0 || rows.length > 36 || rows.length % 3 !== 0) throw new Error("Unexpected D7B row count");
  const byMonth = new Map();
  for (const r of rows) {
    if (r.codistat !== code || r.denominazione !== name || r.flag !== "p" ||
        !Number.isInteger(r.mese) || r.mese < 1 || r.mese > 12 ||
        (year === cutoff.getUTCFullYear() && r.mese > cutoff.getUTCMonth() + 1) ||
        ![1, 2, 9].includes(r.sesso) || amounts.some(k => !Number.isSafeInteger(r[k]) || r[k] < 0) ||
        balances.some(k => !Number.isSafeInteger(r[k])) || r.var_terr !== 0 ||
        balanceInputs.some(([balance, left, right]) => r[balance] !== r[left] - r[right]) ||
        r.pop_finale - r.pop_iniziale !== r.saldo_naturale + r.saldomig_interno + r.saldomig_estero) {
      throw new Error("Invalid D7B geography, fields, provisional status or balance");
    }
    const group = byMonth.get(r.mese) ?? new Map();
    if (group.has(r.sesso)) throw new Error("Duplicate D7B sex/month row");
    group.set(r.sesso, r);
    byMonth.set(r.mese, group);
  }
  const points = [];
  let previous;
  for (let month = 1; month <= byMonth.size; month++) {
    const group = byMonth.get(month);
    if (!group || group.size !== 3) throw new Error("Incomplete or non-contiguous D7B months");
    const a = group.get(1), b = group.get(2), total = group.get(9);
    if (!a || !b || !total || safeFields.some(k => a[k] + b[k] !== total[k]))
      throw new Error("D7B totals do not reconcile with sex rows");
    if (previous && [1, 2, 9].some(sex => previous.get(sex).pop_finale !== group.get(sex).pop_iniziale))
      throw new Error("D7B month stocks do not chain");
    previous = group;
    const naturalBalance = total.saldo_naturale, internalBalance = total.saldomig_interno, foreignBalance = total.saldomig_estero;
    points.push({ period: year + "-" + String(month).padStart(2, "0"),
      births: total.nati_vivi, deaths: total.morti, naturalBalance,
      internalIn: total.imm_altrocomune, internalOut: total.emi_altrocomune, internalBalance,
      foreignIn: total.imm_estero, foreignOut: total.emi_estero, foreignBalance,
      otherIn: total.iscr_altrimotivi, otherOut: total.canc_altrimotivi,
      otherBalance: total.saldo_altrimotivi,
      statisticalAdjustment: null, coverageAdjustment: null,
      populationStart: total.pop_iniziale, populationEnd: total.pop_finale,
      observedChange: total.pop_finale - total.pop_iniziale,
      accountedChange: naturalBalance + internalBalance + foreignBalance,
      residual: 0, reconciliation: "exact", sourceStatus: "provisional",
    });
  }
  const previousPoints = prior?.response?.current ?? [];
  const previousYear = previousPoints.filter(p => p.period.slice(0,4) === String(year));
  if (previousYear.some(p => !points.some(n => n.period === p.period)) ||
      previousPoints.some(p => p.period.slice(0,4) > String(year))) {
    throw new Error("D7B publication would lose previously verified coverage");
  }
  if (previousPoints.length && previousPoints.at(-1).period.slice(0,4) < String(year) &&
      !previousPoints.at(-1).period.endsWith("-12"))
    throw new Error("Prior D7B year must be completed before moving forward");
  // Keep the earlier verified years and their receipts; do not make a new
  // definitive January stock reconcile by modifying last December's provisional stock.
  const combined = [...previousPoints.filter(p=>p.period.slice(0,4)<String(year)), ...points];
  const sum = k => combined.reduce((a,p)=>a+p[k],0);
  const natural = sum("naturalBalance"), internal = sum("internalBalance"), foreign = sum("foreignBalance");
  const full = { from: combined[0].period, to: combined.at(-1).period, periods: combined.length,
    observedChange: sum("observedChange"), naturalBalance: natural, internalBalance: internal,
    foreignBalance: foreign, adjustment: null,
    dominantComponent: [["natural", natural], ["internal", internal], ["foreign", foreign]].sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0][0],
    exactPeriods: combined.length, narrative: null };
  // No restamping for unchanged substantive rows, even if response formatting changes.
  if (prior?.schemaVersion === 1 && prior.startOfJanuaryIsFinal === true &&
      JSON.stringify(previousPoints) === JSON.stringify(combined) &&
      prior.sourceReceipts?.some(r=>r.year === year)) return prior;
  const sha256 = createHash("sha256").update(raw).digest("hex");
  const sourceReceipts = [...(prior?.sourceReceipts ?? []).filter(r=>r.year !== year),
    {year, retrievedAt:cutoff.toISOString(), sourceSha256:sha256}].sort((a,b)=>a.year-b.year);
  return { schemaVersion: 1, retrievedAt: cutoff.toISOString(),
    sourceSha256: sha256, sourceReceipts,
    licence: "CC BY 4.0", startOfJanuaryIsFinal: true,
    response: { geography: { code, name, level: "municipality" },
      source: { name: "ISTAT", dataset: "D7B", url: app + "?a=" + year + "&i=D7B&l=it" },
      granularity: "monthly", current: combined,
      summaries: { last5: noSummary, last10: noSummary, full },
      methodology: { identities: { naturalBalance: "nati vivi − morti",
        internalBalance: "iscritti da altri comuni − cancellati verso altri comuni",
        foreignBalance: "iscritti dall’estero − cancellati per l’estero",
        otherBalance: "iscritti per altri motivi − cancellati per altri motivi" },
        annualReconciliation: "",
        monthlyReconciliation: "I flussi e gli stock mensili sono provvisori, salvo lo stock iniziale di gennaio, che è definitivo. Le altre poste non concorrono alla quadratura.",
        temporalBreak: "Dal 2019 ISTAT attribuisce i flussi alla data dell’evento.",
        reconciliationStatus: "La variazione osservata è confrontata con la somma delle tre componenti.",
        narrative: "" }
    }
  };
}

function attribute(tag, name) {
  const m = tag.match(new RegExp("\\b" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))","i"));
  return m ? m[1] ?? m[2] ?? m[3] : null;
}
export function queryFields(html, year) {
  const form = html.match(/<form\b[^>]*id=["']form-0["'][^>]*>([\s\S]*?)<\/form>/i)?.[1];
  if (!form) throw new Error("D7B form-0 missing");
  const fields = {};
  for (const match of form.matchAll(/<input\b[^>]*>/gi)) {
    const tag = match[0], k = attribute(tag,"name");
    if (attribute(tag,"type")?.toLowerCase() === "hidden" && k) {
      if (Object.hasOwn(fields,k)) throw new Error("Duplicate D7B hidden field");
      fields[k] = attribute(tag,"value");
    }
  }
  for (const [k,v] of Object.entries({"hid-i":"D7B","hid-a":String(year),"hid-l":"it",
    "hid-cat":"D7B","hid-dati":"dati-form-0","hid-tavola":"tavola-form-0"})) {
    if (fields[k] !== v) throw new Error("Unexpected D7B form identity");
  }
  if (Object.keys(fields).length !== 6) throw new Error("Unexpected D7B hidden fields");
  return { ...fields, a:String(year), ripartizione:"4", regione:"18", provincia:"079", comune:code };
}

async function fetchOfficial(year) {
  const headers = {"User-Agent":"rendiamoLameziaTrasparente/1.0"};
  const html = await fetch(app + "?i=D7B&a=" + year + "&l=it",
    {headers, redirect:"error", signal:AbortSignal.timeout(25000)});
  if (!html.ok) throw new Error("D7B form unavailable: " + html.status);
  const form = await html.text();
  if (Buffer.byteLength(form) > 512000) throw new Error("Unexpected D7B HTML size");
  const response = await fetch(endpoint, {method:"POST",
    headers:{...headers,Accept:"application/json","Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},
    body:new URLSearchParams(queryFields(form,year)).toString(), redirect:"error",signal:AbortSignal.timeout(25000)});
  if (!response.ok) throw new Error("D7B query unavailable: " + response.status);
  return response.text();
}

async function main() {
  let prior = null;
  try { prior = JSON.parse(await readFile(output,"utf8")); }
  catch(e) { if(e?.code !== "ENOENT") throw e; }
  const [filename, at] = process.argv.slice(2);
  const retrievedAt = filename === "--fetch" ? new Date().toISOString() : at;
  if (!retrievedAt) throw new Error("Usage: --fetch or <official response JSON> <retrievedAt UTC>");
  const nowYear = new Date(retrievedAt).getUTCFullYear();
  const last = prior?.response?.current?.at(-1)?.period;
  const fetchYear = last && Number(last.slice(0,4)) < nowYear && !last.endsWith("-12")
    ? Number(last.slice(0,4)) : nowYear;
  const raw = filename === "--fetch" ? await fetchOfficial(fetchYear) : await readFile(filename,"utf8");
  const snapshot = materialiseD7b(raw,retrievedAt,prior);
  if (snapshot !== prior) {
    const tmp = new URL("./.lameziaD7bSnapshot-" + process.pid + ".tmp",output);
    try { await writeFile(tmp,JSON.stringify(snapshot,null,2)+"\n",{flag:"wx",encoding:"utf8"}); await rename(tmp,output); }
    finally { await rm(tmp,{force:true}); }
  }
  console.log("D7B verified months " + snapshot.response.current.length + ", latest " + snapshot.response.current.at(-1).period);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(e=>{ console.error(e.message); process.exitCode=1; });
}
