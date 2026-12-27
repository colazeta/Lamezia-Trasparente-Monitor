import { inflateRawSync } from "node:zlib";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { makeAirportPublicMetadata } from "./lamezia-air-traffic-publication.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const BASE_PATH = path.join(
  REPO_ROOT,
  "artifacts/lamezia-trasparente/src/data/generated/lameziaAirTrafficMonthly.json",
);
const DELTA_PATH = path.join(
  REPO_ROOT,
  "artifacts/lamezia-trasparente/src/data/generated/lameziaAirTrafficMonthly.delta.json",
);
const METADATA_OUTPUT_PATH = path.join(
  REPO_ROOT,
  "artifacts/lamezia-trasparente/src/data/generated/lameziaAirTrafficMonthly.metadata.json",
);

const AIRPORT_NAME = "Lamezia Terme";
const SOURCE_PORTAL_URL = "https://assaeroporti.com/dati-di-traffico/";
const SOURCE_DOWNLOAD_BASE_URL =
  "https://data-upload.assaeroporti.com/download-export";
const USER_AGENT = "Lamezia-Trasparente-Monitor data refresher";

async function main() {
  const base = JSON.parse(await readFile(BASE_PATH, "utf8"));
  const delta = await readOptionalJson(DELTA_PATH);
  const baseLatest = parsePeriod(base?.metadata?.latest_complete_month);
  const localLatest = parsePeriod(
    delta?.latest_complete_month ?? base.metadata.latest_complete_month,
  );
  if (process.argv.includes("--metadata-only")) {
    const metadata = makeAirportPublicMetadata({
      generatedAt: delta.generated_at, latestMonth: localLatest.id,
      recordCount: countRows(base.monthly_rows) + countRows(delta.monthly_rows),
    });
    await writeFile(METADATA_OUTPUT_PATH, JSON.stringify(metadata, null, 2) + "\n");
    return;
  }
  execFileSync(process.execPath, [path.join(__dirname, "check-lamezia-air-traffic-delta.mjs")]);
  const sourceLatest = latestPeriod(await fetchText(SOURCE_PORTAL_URL));
  if (sourceLatest.id >= new Date().toISOString().slice(0, 7) ||
      comparePeriods(localLatest, sourceLatest) > 0) {
    throw new Error("Unexpected period on Assaeroporti portal: " + sourceLatest.id);
  }
  if (process.argv.includes("--verify-workbook")) {
    const record = await readMonth(localLatest);
    const retained = (delta.monthly_rows || base.monthly_rows).trim().split("\n").at(-1);
    if (stringifyMonthlyRow(record) !== retained) throw new Error("Stored month differs from source");
    console.log("Workbook reconciled for " + localLatest.id);
    return;
  }

  if (comparePeriods(localLatest, sourceLatest) >= 0) {
    console.log(
      `Air traffic already current through ${localLatest.id}; source latest is ${sourceLatest.id}.`,
    );
    return;
  }

  const missingPeriods = buildMissingPeriods(localLatest, sourceLatest);
  const appendedRows = [];

  for (const period of missingPeriods) {
    const record = await readMonth(period);
    appendedRows.push(stringifyMonthlyRow(record));
  }

  const generatedAt = new Date().toISOString();
  const existingDeltaRows = String(delta?.monthly_rows ?? "").trim();
  const mergedDeltaRows = [existingDeltaRows, ...appendedRows]
    .filter(Boolean)
    .join("\n");
  const nextDelta = {
    schema_version: 1,
    base_latest_month: baseLatest.id,
    latest_complete_month: sourceLatest.id,
    generated_at: generatedAt,
    monthly_rows: mergedDeltaRows,
  };
  const totalRows = countRows(base.monthly_rows) + countRows(mergedDeltaRows);

  const metadata = makeAirportPublicMetadata({ generatedAt, latestMonth: sourceLatest.id, recordCount: totalRows });

  await writeFile(DELTA_PATH, `${JSON.stringify(nextDelta, null, 2)}\n`, "utf8");
  await writeFile(
    METADATA_OUTPUT_PATH,
    `${JSON.stringify(metadata, null, 2)}\n`,
    "utf8",
  );

  console.log(
    `Added ${appendedRows.length} Assaeroporti month(s) to the delta; air traffic is current through ${sourceLatest.id}.`,
  );
}

async function readOptionalJson(filePath) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
}

export function latestPeriod(html) {
  const periods = Array.from(
    html.matchAll(/data-upload\.assaeroporti\.com\/download-export\/(\d{4})\/(\d{1,2})/g),
    ([, year, month]) => makePeriod(Number(year), Number(month)),
  );

  if (periods.length === 0) {
    throw new Error("Unable to find an Assaeroporti export link.");
  }

  return periods.reduce((latest, period) =>
    comparePeriods(period, latest) > 0 ? period : latest,
  );
}

function parsePeriod(value) {
  const match = String(value ?? "").match(/^(\d{4})-(\d{2})$/);
  if (!match) {
    throw new Error(`Invalid local air-traffic period: ${value}`);
  }
  return makePeriod(Number(match[1]), Number(match[2]));
}

function makePeriod(year, month) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error(`Invalid period ${year}-${month}`);
  }
  return {
    year,
    month,
    id: `${year}-${String(month).padStart(2, "0")}`,
  };
}

function comparePeriods(a, b) {
  return a.year === b.year ? a.month - b.month : a.year - b.year;
}

export function buildMissingPeriods(localLatest, sourceLatest) {
  if ((sourceLatest.year - localLatest.year) * 12 + sourceLatest.month - localLatest.month > 3) {
    throw new Error("More than three missing months require review.");
  }
  const periods = [];
  let year = localLatest.year;
  let month = localLatest.month + 1;

  while (year < sourceLatest.year || (year === sourceLatest.year && month <= sourceLatest.month)) {
    if (month === 13) {
      year += 1;
      month = 1;
    }
    if (year > sourceLatest.year || (year === sourceLatest.year && month > sourceLatest.month)) {
      break;
    }
    periods.push(makePeriod(year, month));
    month += 1;
  }

  return periods;
}

function sourceUrlForPeriod(period) {
  return `${SOURCE_DOWNLOAD_BASE_URL}/${period.year}/${period.month}`;
}

function stringifyMonthlyRow(record) {
  return [
    record.month,
    record.year,
    record.month_number,
    record.rank,
    record.movements.total,
    record.movements.total_yoy_pct,
    record.passengers.national,
    record.passengers.international,
    record.passengers.direct_transits,
    record.passengers.total,
    record.passengers.total_yoy_pct,
    record.cargo_tons.total,
    record.cargo_tons.total_yoy_pct,
  ]
    .map((value) => value ?? "")
    .join("|");
}

function countRows(rows) {
  return String(rows ?? "")
    .split("\n")
    .filter(Boolean).length;
}

async function readMonth(period) {
  const body = await fetchBinary(sourceUrlForPeriod(period));
  if (body.length < 1000 || body.toString("ascii", 0, 2) !== "PK") throw new Error("Expected XLSX");
  return extractLameziaRecord(parseWorkbook(body), period);
}

export function extractLameziaRecord(workbook, period) {
  const totals = findAirportRow(workbook, "Totali Mese");
  const movements = findAirportRow(workbook, "Movimenti Mese");
  const passengers = findAirportRow(workbook, "Passeggeri Mese");
  const cargo = findAirportRow(workbook, "Cargo Mese");

  if (!totals || !movements || !passengers || !cargo) {
    throw new Error("Missing monthly SUF row");
  }

  const record = {
    month: period.id,
    year: period.year,
    month_number: period.month,
    rank: toNumber(totals[0]),
    movements: {
      total: toNumber(movements[12]),
      total_yoy_pct: toPercent(movements[13]),
    },
    passengers: {
      national: toNumber(passengers[2]),
      international: toNumber(passengers[4]),
      direct_transits: toNumber(passengers[8]),
      total: toNumber(passengers[14]),
      total_yoy_pct: toPercent(passengers[15]),
    },
    cargo_tons: {
      total: toNumber(cargo[10]),
      total_yoy_pct: toPercent(cargo[11]),
    },
  };
  const commercial = toNumber(passengers[10]);
  const general = toNumber(passengers[12]);
  const counts = [commercial, general, record.rank, record.movements.total, record.passengers.total,
    record.passengers.national, record.passengers.international, record.passengers.direct_transits];
  if (!counts.every(n => Number.isSafeInteger(n) && n >= 0) ||
      !record.rank || !record.movements.total || !record.passengers.total ||
      !Number.isFinite(record.cargo_tons.total) || record.cargo_tons.total < 0 ||
      record.passengers.national + record.passengers.international + record.passengers.direct_transits !== commercial ||
      commercial + general !== record.passengers.total ||
      toNumber(totals[4]) !== record.passengers.total || toNumber(totals[2]) !== record.movements.total) {
    throw new Error("Invalid SUF totals for " + period.id);
  }
  return record;
}

function findAirportRow(workbook, sheetName) {
  const rows = workbook.sheets.get(sheetName);
  if (!rows) return null;
  const matches = rows.filter(row => row.includes(AIRPORT_NAME));
  if (matches.length !== 1) throw new Error("Expected exactly one SUF row in " + sheetName);
  return matches[0];
}

function toNumber(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string") return null;
  const normalized = value
    .trim()
    .replace(/\./g, "")
    .replace(",", ".")
    .toLowerCase();
  if (!normalized || normalized === "n/a") return null;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}

function toPercent(value) {
  const number = toNumber(value);
  return number === null ? null : Number((number / 100).toFixed(4));
}

function parseWorkbook(buffer) {
  const entries = readZipEntries(buffer);
  const sharedStrings = parseSharedStrings(entries.get("xl/sharedStrings.xml") ?? "");
  const sheetMap = parseWorkbookSheetMap(
    entries.get("xl/workbook.xml") ?? "",
    entries.get("xl/_rels/workbook.xml.rels") ?? "",
  );
  const sheets = new Map();

  for (const [sheetName, sheetPath] of sheetMap.entries()) {
    const xml = entries.get(sheetPath);
    if (xml) sheets.set(sheetName, parseSheetRows(xml, sharedStrings));
  }
  return { sheets };
}

function readZipEntries(buffer) {
  const entries = new Map();
  const eocdOffset = findEndOfCentralDirectory(buffer);
  const centralDirectorySize = buffer.readUInt32LE(eocdOffset + 12);
  const centralDirectoryOffset = buffer.readUInt32LE(eocdOffset + 16);
  let offset = centralDirectoryOffset;
  const centralDirectoryEnd = centralDirectoryOffset + centralDirectorySize;

  let remaining = 48 * 1024 * 1024;
  while (offset < centralDirectoryEnd) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) {
      throw new Error("Invalid XLSX central directory.");
    }
    const compressionMethod = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const localHeaderOffset = buffer.readUInt32LE(offset + 42);
    const name = buffer
      .subarray(offset + 46, offset + 46 + nameLength)
      .toString("utf8");
    const dataStart = getLocalFileDataStart(buffer, localHeaderOffset);
    const compressed = buffer.subarray(dataStart, dataStart + compressedSize);
    const content =
      compressionMethod === 0
        ? compressed
        : compressionMethod === 8
          ? inflateRawSync(compressed, { maxOutputLength: remaining })
          : null;
    if (!content || (remaining -= content.length) <= 0) throw new Error("Unexpected XLSX size or compression");
    if (content) entries.set(name, content.toString("utf8"));
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

function findEndOfCentralDirectory(buffer) {
  const minOffset = Math.max(0, buffer.length - 65_557);
  for (let offset = buffer.length - 22; offset >= minOffset; offset -= 1) {
    if (buffer.readUInt32LE(offset) === 0x06054b50) return offset;
  }
  throw new Error("Invalid XLSX file: end of central directory not found.");
}

function getLocalFileDataStart(buffer, offset) {
  if (buffer.readUInt32LE(offset) !== 0x04034b50) {
    throw new Error("Invalid XLSX local file header.");
  }
  const nameLength = buffer.readUInt16LE(offset + 26);
  const extraLength = buffer.readUInt16LE(offset + 28);
  return offset + 30 + nameLength + extraLength;
}

function parseSharedStrings(xml) {
  if (!xml) return [];
  return Array.from(xml.matchAll(/<si\b[\s\S]*?<\/si>/g), ([si]) =>
    Array.from(si.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g), ([, value]) =>
      decodeXml(value),
    ).join(""),
  );
}

function parseWorkbookSheetMap(workbookXml, relsXml) {
  const relationships = new Map();
  for (const [, id, target] of relsXml.matchAll(
    /<Relationship\b[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/g,
  )) {
    relationships.set(id, `xl/${target.replace(/^\/?xl\//, "")}`);
  }

  const sheets = new Map();
  for (const [, name, id] of workbookXml.matchAll(
    /<sheet\b[^>]*name="([^"]+)"[^>]*(?:r:id|id)="([^"]+)"/g,
  )) {
    const target = relationships.get(id);
    if (target) sheets.set(decodeXml(name), target);
  }
  return sheets;
}

function parseSheetRows(xml, sharedStrings) {
  const rows = [];
  for (const [, rowXml] of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const row = [];
    for (const match of rowXml.matchAll(
      /<c\b([^>]*)\/>|<c\b([^>]*)>([\s\S]*?)<\/c>/g,
    )) {
      const attributes = match[1] ?? match[2] ?? "";
      const cellRef = attributes.match(/\br="([A-Z]+)\d+"/)?.[1];
      if (!cellRef) continue;
      row[columnRefToIndex(cellRef)] = parseCellValue(
        attributes,
        match[3] ?? "",
        sharedStrings,
      );
    }
    rows.push(row);
  }
  return rows;
}

function parseCellValue(attributes, cellXml, sharedStrings) {
  if (/\bt="s"/.test(attributes)) {
    const index = Number((cellXml.match(/<v>([\s\S]*?)<\/v>/) ?? [])[1]);
    return sharedStrings[index] ?? "";
  }
  if (/\bt="inlineStr"/.test(attributes)) {
    return Array.from(
      cellXml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g),
      ([, value]) => decodeXml(value),
    ).join("");
  }
  const value = (cellXml.match(/<v>([\s\S]*?)<\/v>/) ?? [])[1];
  if (value === undefined) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : decodeXml(value);
}

function columnRefToIndex(ref) {
  let index = 0;
  for (const char of ref) index = index * 26 + (char.charCodeAt(0) - 64);
  return index - 1;
}

function decodeXml(value) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function fetchText(url) {
  return fetchUrl(url, "utf8");
}

function fetchBinary(url) {
  return fetchUrl(url, null);
}

const rules = new Map();

async function request(url, isRules = false) {
  const response = await fetch(url, {redirect:"error", signal:AbortSignal.timeout(45000),
    headers:{"User-Agent":USER_AGENT}});
  if (isRules && response.status === 404) return Buffer.alloc(0);
  if (response.status !== 200) throw new Error("HTTP " + response.status + " for " + url);
  let length = 0;
  const chunks = [];
  for await (const chunk of response.body) {
    length += chunk.length;
    if (length > (isRules ? 512000 : 8388608)) throw new Error("Response too large");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function fetchUrl(url, encoding) {
  const {origin} = new URL(url);
  if (!rules.has(origin)) rules.set(origin, await request(origin + "/robots.txt", true));
  const delay = execFileSync("python3", ["-c", `
import sys, urllib.robotparser
policy = urllib.robotparser.RobotFileParser()
raw = sys.stdin.read()
if "<html" in raw.lower(): sys.exit("Unexpected robots response")
policy.parse(raw.splitlines())
if not policy.can_fetch(sys.argv[1], sys.argv[2]): sys.exit("Robots exclusion")
print(policy.crawl_delay(sys.argv[1]) or 0)
`, USER_AGENT, url], {input:rules.get(origin)});
  if (Number(delay) > 120) throw new Error("Long crawl delay, defer to manual review");
  await new Promise(resolve => setTimeout(resolve, Math.max(1, Number(delay)) * 1000));
  const body = await request(url);
  return encoding ? body.toString(encoding) : body;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
