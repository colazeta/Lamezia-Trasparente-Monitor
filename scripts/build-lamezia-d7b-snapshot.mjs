import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const indexPath = "data/curated/demografia/d7b/releases.json";
const output = "artifacts/lamezia-trasparente/src/data/generated/lameziaD7bSnapshot.json";
const code = "079160", name = "Lamezia Terme";
const counts = ["pop_iniziale", "nati_vivi", "morti", "imm_altrocomune", "emi_altrocomune",
  "imm_estero", "emi_estero", "pop_finale", "iscr_altrimotivi", "canc_altrimotivi"];
const identities = [["saldo_naturale", "nati_vivi", "morti"],
  ["saldomig_interno", "imm_altrocomune", "emi_altrocomune"],
  ["saldomig_estero", "imm_estero", "emi_estero"],
  ["saldo_altrimotivi", "iscr_altrimotivi", "canc_altrimotivi"]];
const fields = [...counts, ...identities.map(x => x[0]), "var_terr"];
const sexes = [1, 2, 9];
const sha256 = raw => createHash("sha256").update(raw).digest("hex");
const noSummary = { from: null, to: null, periods: 0, observedChange: null,
  naturalBalance: null, internalBalance: null, foreignBalance: null,
  adjustment: null, dominantComponent: null, exactPeriods: 0, narrative: null };
const isDay = value => /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;

/** Source-specific, offline, fail-closed projection. The edition pointer may only
 * advance after independently verifying the release notice and complete response. */
export function materialiseD7b(raw, edition, previous = []) {
  const period = /^(20\d{2})-(0[1-9]|1[0-2])$/.exec(edition?.referenceThrough ?? "");
  if (!period || !isDay(edition.editionDate) || !isDay(edition.retrievedAt?.slice(0, 10)) ||
      !/^\d{4}-\d{2}-\d{2}T.*Z$/.test(edition.retrievedAt) ||
      !Number.isFinite(Date.parse(edition.retrievedAt)) || edition.retrievedAt < edition.editionDate ||
      edition.editionDate.slice(0, 7) < edition.referenceThrough ||
      !Number.isSafeInteger(edition.expectedJanuaryStock) || edition.expectedJanuaryStock <= 0 ||
      sha256(raw) !== edition.rawSha256 || Buffer.byteLength(raw) > 256000) {
    throw new Error("Unverified D7B edition or source receipt");
  }
  const year = Number(period[1]), latest = Number(period[2]);
  const src = JSON.parse(raw);
  const expectedCaption = `Bilancio demografico mensile anno ${year} (dati provvisori)`;
  if (src.Status !== true || !String(src.caption).includes(expectedCaption) ||
      !String(src.caption).includes(`Comune: ${name}`) ||
      !String(src.nota).includes("Il dato della popolazione inizio periodo di gennaio è definitivo.") ||
      !Array.isArray(src.datatable?.data) || src.datatable.data.length !== latest * 3) {
    throw new Error("Unexpected D7B identity or coverage");
  }
  const byMonth = new Map();
  for (const row of src.datatable.data) {
    if (row.codistat !== code || row.denominazione !== name || row.flag !== "p" ||
        !Number.isInteger(row.mese) || row.mese < 1 || row.mese > latest || !sexes.includes(row.sesso) ||
        counts.some(k => !Number.isSafeInteger(row[k]) || row[k] < 0) || row.var_terr !== 0 ||
        identities.some(([balance, a, b]) => !Number.isSafeInteger(row[balance]) || row[balance] !== row[a] - row[b]) ||
        row.pop_finale - row.pop_iniziale !== row.saldo_naturale + row.saldomig_interno + row.saldomig_estero) {
      throw new Error("Invalid D7B row, provisional status or stock-flow identity");
    }
    const group = byMonth.get(row.mese) ?? new Map();
    if (group.has(row.sesso)) throw new Error("Duplicate D7B sex/month row");
    group.set(row.sesso, row); byMonth.set(row.mese, group);
  }
  const points = [];
  let last;
  for (let month = 1; month <= latest; month++) {
    const group = byMonth.get(month);
    if (!group || group.size !== 3 || !sexes.every(s => group.has(s))) throw new Error("Missing D7B sex or month");
    const m = group.get(1), f = group.get(2), row = group.get(9);
    if (fields.some(k => m[k] + f[k] !== row[k])) throw new Error("D7B sex totals disagree");
    if (last && sexes.some(s => last.get(s).pop_finale !== group.get(s).pop_iniziale)) throw new Error("D7B month stocks do not chain");
    if (month === 1 && row.pop_iniziale !== edition.expectedJanuaryStock) throw new Error("January stock disagrees with verified annual census");
    last = group;
    points.push({ period: `${year}-${String(month).padStart(2, "0")}`,
      births: row.nati_vivi, deaths: row.morti, naturalBalance: row.saldo_naturale,
      internalIn: row.imm_altrocomune, internalOut: row.emi_altrocomune, internalBalance: row.saldomig_interno,
      foreignIn: row.imm_estero, foreignOut: row.emi_estero, foreignBalance: row.saldomig_estero,
      otherIn: row.iscr_altrimotivi, otherOut: row.canc_altrimotivi, otherBalance: row.saldo_altrimotivi,
      statisticalAdjustment: null, coverageAdjustment: null,
      populationStart: row.pop_iniziale, populationEnd: row.pop_finale,
      observedChange: row.pop_finale - row.pop_iniziale,
      accountedChange: row.saldo_naturale + row.saldomig_interno + row.saldomig_estero,
      residual: 0, reconciliation: "exact", sourceStatus: "provisional" });
  }
  // Revisions of prior months are normal; they may not erase previous coverage.
  for (const prior of previous) {
    if (prior.editionDate >= edition.editionDate || prior.referenceThrough > edition.referenceThrough ||
        !Array.isArray(prior.response?.current) || prior.response.geography?.code !== code ||
        prior.response.current.some(p => p.period.slice(0, 4) === String(year) && !points.some(n => p.period === n.period))) {
      throw new Error("Older edition would be replaced by incomplete coverage");
    }
  }
  const sum = k => points.reduce((a, p) => a + p[k], 0);
  const natural = sum("naturalBalance"), internal = sum("internalBalance"), foreign = sum("foreignBalance");
  const full = { from: points[0].period, to: points.at(-1).period, periods: points.length,
    observedChange: sum("observedChange"), naturalBalance: natural, internalBalance: internal,
    foreignBalance: foreign, adjustment: null,
    dominantComponent: [["natural", natural], ["internal", internal], ["foreign", foreign]].sort((a,b) => Math.abs(b[1]) - Math.abs(a[1]))[0][0],
    exactPeriods: points.length, narrative: null };
  return { schemaVersion: 1, editionDate: edition.editionDate, referenceThrough: edition.referenceThrough,
    retrievedAt: edition.retrievedAt, releaseUrl: edition.releaseUrl, sourceSha256: edition.rawSha256,
    licence: "CC BY 4.0", startOfJanuaryIsFinal: true,
    response: { geography: { code, name, level: "municipality" }, granularity: "monthly",
      source: {name: "ISTAT", dataset: "D7B", url: edition.sourceUrl}, current: points,
      summaries: {last5: noSummary, last10: noSummary, full},
      methodology: { identities: { naturalBalance: "nati vivi − morti",
        internalBalance: "iscritti da altri comuni − cancellati verso altri comuni",
        foreignBalance: "iscritti dall’estero − cancellati per l’estero",
        otherBalance: "iscritti per altri motivi − cancellati per altri motivi" },
        annualReconciliation: "", monthlyReconciliation: "I flussi e gli stock mensili sono provvisori, salvo lo stock iniziale di gennaio, che è definitivo. Le altre poste non concorrono alla quadratura.",
        temporalBreak: "Dal 2019 ISTAT attribuisce i flussi alla data dell’evento.",
        reconciliationStatus: "La variazione osservata è confrontata con la somma delle tre componenti.", narrative: "" } } };
}

export function buildSnapshot() {
  const m = JSON.parse(readFileSync(resolve(root, indexPath), "utf8"));
  if (m.schemaVersion !== 1 || m.source !== "ISTAT Demo D7B" || m.licence !== "https://creativecommons.org/licenses/by/4.0/" ||
      !Array.isArray(m.previous) || !m.previous.length) throw new Error("Invalid D7B release index");
  const paths = new Set();
  const old = m.previous.map(p => {
    if (!/^data\/curated\/demografia\/d7b\/[A-Za-z0-9._-]+\.json$/.test(p.projectionPath) || paths.has(p.projectionPath)) throw new Error("Unexpected previous D7B path");
    paths.add(p.projectionPath);
    const bytes = readFileSync(resolve(root, p.projectionPath));
    const value = JSON.parse(bytes);
    if (sha256(bytes) !== p.projectionSha256 || value.editionDate !== p.editionDate || value.referenceThrough !== p.referenceThrough) throw new Error("Previous D7B edition receipt mismatch");
    return value;
  });
  const e = m.current;
  if (!/^data\/raw\/demografia\/istat\/d7b\/[A-Za-z0-9._-]+\.json$/.test(e.rawPath) ||
      e.sourceUrl !== `https://demo.istat.it/app/?a=${e.referenceThrough.slice(0, 4)}&i=D7B&l=it` ||
      e.queryUrl !== "https://demo.istat.it/app/RPCCerca.php" || e.query?.comune !== code ||
      e.query?.a !== e.referenceThrough.slice(0, 4) || !e.releaseUrl.startsWith("https://www.istat.it/sistema-informativo-6/bilancio-demografico-mensile-")) throw new Error("Unexpected D7B source locator");
  return materialiseD7b(readFileSync(resolve(root, e.rawPath)), e, old);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const snapshot = JSON.stringify(buildSnapshot(), null, 2) + "\n";
  const target = resolve(root, output);
  if (process.argv[2] === "--check") {
    if (readFileSync(target, "utf8") !== snapshot) throw new Error("D7B projection does not match pinned sources");
  } else if (process.argv[2] === "--write") {
    writeFileSync(target, snapshot);
  } else throw new Error("Usage: --check | --write (offline pinned sources only)");
}
