import { createHash } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const dimensions = {
  DATAFLOW: "IT1:22_289(1.0)", FREQ: "A", REF_AREA: "079160", DATA_TYPE: "JAN",
  SEX: "9", AGE: "TOTAL", MARITAL_STATUS: "99",
};
const sourceUrl = "https://esploradati.istat.it/SDMXWS/rest/data/IT1,22_289,1.0/A.079160.JAN.9.TOTAL.99";
const outputUrl = new URL("../artifacts/lamezia-trasparente/src/data/generated/lameziaIstatResidentsReference.json", import.meta.url);

export function materialiseIstatReference(csv, retrievedAt, prior = null) {
  const cutoff = new Date(retrievedAt);
  if (!Number.isFinite(cutoff.getTime())) throw new Error("Missing observation retrieval date");
  const lines = csv.replace(/^\uFEFF/, "").trimEnd().split(/\r?\n/);
  const header = lines.shift()?.split(",");
  if (!header || new Set(header).size !== header.length ||
      [...Object.keys(dimensions), "TIME_PERIOD", "OBS_VALUE", "OBS_STATUS"]
        .some((key) => !header.includes(key))) {
    throw new Error("Unexpected ISTAT SDMX headers");
  }
  if (lines.length < 2 || lines.length > 200) throw new Error("Unexpected yearly coverage");
  // This narrowly pinned aggregate series currently has unquoted CSV cells.
  // An upstream CSV shape change is a review event, not an invitation to guess.
  const observations = lines.map((line) => {
    const cells = line.split(",");
    if (line.includes('"') || cells.length !== header.length) throw new Error("Unexpected ISTAT SDMX row");
    const row = Object.fromEntries(header.map((key, index) => [key, cells[index]]));
    if (Object.entries(dimensions).some(([key, expected]) => row[key] !== expected)) {
      throw new Error("Unexpected ISTAT series dimensions");
    }
    const year = Number(row.TIME_PERIOD);
    const residents = Number(row.OBS_VALUE);
    if (!/^\d{4}$/.test(row.TIME_PERIOD) || year < 1900 || year > cutoff.getUTCFullYear() ||
        !/^\d+$/.test(row.OBS_VALUE) || !Number.isSafeInteger(residents) || residents < 1 ||
        !["", "e", "p"].includes(row.OBS_STATUS)) {
      throw new Error("Unexpected ISTAT annual observation");
    }
    return { year, residents, observationStatus: row.OBS_STATUS || null };
  }).sort((a, b) => a.year - b.year);
  if (observations.some((row, i) => i > 0 && row.year !== observations[i - 1].year + 1)) {
    throw new Error("Duplicate or missing year in ISTAT extract");
  }
  if (prior?.observations?.some((old) => !observations.some((row) => row.year === old.year))) {
    throw new Error("ISTAT publication lost previously verified coverage");
  }
  const sourceSha256 = createHash("sha256").update(csv).digest("hex");
  if (prior?.sourceSha256 === sourceSha256 && prior?.schemaVersion === 1 &&
      JSON.stringify(prior.observations) === JSON.stringify(observations)) {
    return prior;
  }
  return {
    schemaVersion: 1,
    source: "ISTAT – IstatData",
    sourceUrl,
    sourceDataset: "22_289",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
    reusePolicyUrl: "https://www.istat.it/dati/open-data/",
    geography: { code: "079160", name: "Lamezia Terme" },
    reference: "Popolazione residente al 1° gennaio; tutte le età, entrambi i sessi, tutti gli stati civili",
    transformation: "Selezione dei soli totali annuali, ordinati per anno; nessuna stima o revisione calcolata dal portale",
    retrievedAt: cutoff.toISOString(),
    sourceSha256,
    observations,
  };
}

async function main() {
  let prior = null;
  try {
    prior = JSON.parse(await readFile(outputUrl, "utf8"));
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
  const [csvFile, retrievedAt] = process.argv.slice(2);
  if (!csvFile || !retrievedAt) throw new Error("Usage: node script.mjs <official SDMX CSV> <retrievedAt UTC>");
  const csv = await readFile(csvFile, "utf8");
  if (Buffer.byteLength(csv, "utf8") > 128_000) throw new Error("Unexpected ISTAT response size");
  const next = materialiseIstatReference(csv, retrievedAt, prior);
  if (next !== prior) {
    const temporary = new URL(`./.lameziaIstatResidentsReference-${process.pid}.tmp`, outputUrl);
    try {
      await writeFile(temporary, JSON.stringify(next, null, 2) + "\n", { encoding: "utf8", flag: "wx" });
      await rename(temporary, outputUrl);
    } finally {
      await rm(temporary, { force: true });
    }
  }
  console.log(`ISTAT reference: ${next.observations.length} years, latest ${next.observations.at(-1).year}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
