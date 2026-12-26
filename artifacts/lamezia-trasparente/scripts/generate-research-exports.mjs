// Publish only validated, redistributable extracts. No network or API dependency.
import assert from "node:assert/strict";
import { PUBLIC_SITE_ORIGIN } from "../src/data/publicRoutes.ts";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(import.meta.url);
const app = resolve(dirname(here), "..");
const code = "079160";
const licence = "CC BY 4.0";
const licenceUrl = "https://creativecommons.org/licenses/by/4.0/";
const municipality = ["comune_istat", "testo", "Codice ISTAT di Lamezia Terme. Conservare lo zero iniziale."];
const hash = (value) => createHash("sha256").update(value).digest("hex");
const json = (object) => JSON.stringify(object, null, 2) + "\n";
const csv = (rows) => rows.map((row) => row.map((field) => {
  const value = String(field ?? "");
  return /[;"\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
}).join(";") + "\r\n").join("");

function count(value) {
  assert.ok(Number.isSafeInteger(value) && value >= 0, "Conteggio mancante o non valido");
  return value;
}

function tourism(input) {
  // The checked-in ISTAT extract has a fixed, unquoted, semicolon-separated schema.
  const [header, ...lines] = input.trimEnd().split(/\r?\n/);
  assert.equal(header, "comune_istat;mese;arrivi;pernottamenti;fonte;licenza;elaborazione");
  assert.equal(lines.length, 12, "Attesi i dodici mesi del 2025");
  const source = "Istat – Movimento dei clienti negli esercizi ricettivi";
  const values = lines.map((line, i) => {
    const cells = line.split(";");
    const [city, month, arrivals, nights] = cells;
    assert.equal(city, code);
    assert.equal(month, "2025-" + String(i + 1).padStart(2, "0"), "Mese duplicato, mancante o inatteso");
    assert.deepEqual(cells.slice(4), [source, licenceUrl, "Selezione comunale e conversione in CSV"]);
    assert.match(arrivals, /^\d+$/);
    assert.match(nights, /^\d+$/);
    return [city, month, count(Number(arrivals)), count(Number(nights))];
  });
  return {
    id: "lamezia-tourist-stays-2025",
    title: "Arrivi e pernottamenti",
    source,
    sourceUrl: "https://esploradati.istat.it/databrowser/DWL/Servizi/DCSC_Occupancy_in_collective_accommodation.zip",
    unit: "Comune per mese",
    period: "2025",
    method: "Estratto ISTAT del 15 luglio 2026. Totali mensili comunali, con fonte e licenza nei metadati.",
    caveat: "Il 2025 include gli alloggi privati in affitto senza attività d’impresa. Confronti diretti con anni precedenti sconsigliati.",
    fields: [
      municipality,
      ["mese", "AAAA-MM", "Mese di osservazione"],
      ["arrivi", "intero", "Arrivi registrati nelle strutture ricettive, anche ripetuti per la stessa persona."],
      ["pernottamenti", "intero", "Notti trascorse nelle strutture ricettive."],
    ],
    values,
  };
}

function residents(input) {
  const data = JSON.parse(input);
  assert.equal(data.schemaVersion, 1);
  assert.equal(data.geography.code, code);
  assert.equal(data.licence, licence);
  assert.equal(data.licenceUrl, licenceUrl);
  assert.equal(data.sourceDataset, "22_289");
  assert.equal(data.sourceUrl, "https://esploradati.istat.it/SDMXWS/rest/data/IT1,22_289,1.0/A.079160.JAN.9.TOTAL.99");
  assert.ok(data.observations.length >= 8, "Estratto demografico incompleto");
  const values = data.observations.map(({ year, residents, observationStatus }, index) => {
    assert.equal(year, 2019 + index, "Anno duplicato, mancante o inatteso");
    if (observationStatus !== null) assert.match(observationStatus, /^[a-zA-Z0-9_]{1,12}$/);
    return [code, year, count(residents), observationStatus];
  });
  return {
    id: "lamezia-demographic-trend",
    title: "Residenti al 1° gennaio",
    source: data.source,
    sourceUrl: data.sourceUrl,
    retrievedAt: data.retrievedAt,
    unit: "Comune per anno",
    period: `2019–${values.at(-1)[1]}`,
    method: data.reference + ". " + data.transformation + ".",
    caveat: "Solo totali annuali ISTAT dal 2019. Le ricostruzioni storiche precedenti sono escluse.",
    fields: [
      municipality,
      ["anno", "AAAA", "Anno di riferimento al 1° gennaio"],
      ["residenti", "intero", "Persone residenti, tutte le età, entrambi i sessi e tutti gli stati civili."],
      ["stato", "testo facoltativo", "Codice di stato ISTAT dell’osservazione. Vuoto se assente alla fonte."],
    ],
    values,
  };
}

// The frontend build already requires Python 3. Fixed ZIP timestamps keep the
// same edition reproducible. Check every member before exposing any download.
function pack(files) {
  return execFileSync("python3", ["-c", `
import io, json, sys, zipfile
buffer = io.BytesIO()
with zipfile.ZipFile(buffer, "w") as archive:
    for name, text in json.load(sys.stdin.buffer).items():
        info = zipfile.ZipInfo(name)
        info.create_system = 3
        archive.writestr(info, text.encode("utf-8"))
with zipfile.ZipFile(buffer) as archive:
    if archive.testzip() is not None:
        raise ValueError("Invalid archive")
sys.stdout.buffer.write(buffer.getvalue())
`], { input: json(files) });
}

function extract(directory, inputPath, parse) {
  const raw = readFileSync(join(directory, inputPath), "utf8").replaceAll("\r\n", "\n");
  const { fields, values, ...summary } = parse(raw);
  const names = fields.map(([name]) => name);
  const table = csv([names, ...values]);
  const dictionary = csv([["variabile", "tipo", "descrizione"], ...fields]);
  const quality = {
    rows: values.length,
    uniqueKeys: new Set(values.map((row) => row[1])).size,
    nulls: Object.fromEntries(names.map((name, i) => [name, values.filter((row) => row[i] == null).length])),
    periodsContiguous: true, // both parsers require the complete ordered sequence
    dataSha256: hash(table),
  };
  const site = (process.env.VITE_PUBLIC_SITE_URL ?? PUBLIC_SITE_ORIGIN).trim().replace(/\/+$/, "");
  const url = new URL(site);
  assert.ok(["https:", "http:"].includes(url.protocol) && !url.username && !url.password && !url.search && !url.hash);
  const citationUrl = new URL("opendata/", site + "/");
  citationUrl.searchParams.set("dataset", summary.id);
  const description = {
    citationUrl: citationUrl.href,
    ...summary, licence, licenceUrl, rows: quality.rows,
    primaryKey: names.slice(0, 2), inputPath, inputSha256LF: hash(raw),
    territory: { code, name: "Lamezia Terme" },
  };
  const version = hash(json({ schemaVersion: 1, description, dictionary, quality })).slice(0, 12);
  const { id, title, source, sourceUrl, period, method, caveat } = summary;
  const prefix = "/ricerca/" + id + "/";
  const entry = {
    ...description, version, csv: prefix + id + ".csv", zip: prefix + id + ".zip",
    dictionary: prefix + "dictionary.csv", quality: prefix + "quality.json", metadata: prefix + "metadata.json",
  };
  const files = {
    "data.csv": table,
    "data.json": json(values.map((row) => Object.fromEntries(names.map((key, index) => [key, row[index]])))),
    "dictionary.csv": dictionary,
    "metadata.json": json(entry),
    "quality.json": json(quality),
    "sources.csv": csv([["fonte", "url", "licenza", "url_licenza"], [source, sourceUrl, licence, licenceUrl]]),
    "license.txt": `${source}\n${licence} · ${licenceUrl}\nElaborazione ’a Lumera. Indicare fonte, licenza e modifiche.\n`,
    "citation.bib": `@misc{lumera-${id}-${version},\n  author = {{’a Lumera}},\n  title = {{${title}, Lamezia Terme, ${period}}},\n  note = {Fonte ${source}. Versione ${version}. ${licence}},\n  howpublished = {${description.citationUrl}}\n}\n`,
    "README.md": `# ${title} · Lamezia Terme · ${period}\n\n${method}\n\n${caveat}\n\nCSV UTF-8 con separatore punto e virgola. Importare comune_istat come testo. Le celle vuote corrispondono a null nel JSON.\n\n${source} · ${sourceUrl}\n\n${licence} · ${licenceUrl}\n\nVersione dell’estratto ${version}. Conservare il pacchetto per riprodurre le analisi.\n`,
  };
  return { entry, files, archive: pack(files) };
}

export function generate(directory = app, output = join(directory, "public/ricerca")) {
  const releases = [
    extract(directory, "src/data/lamezia-arrivi-pernottamenti-2025.csv", tourism),
    extract(directory, "src/data/generated/lameziaIstatResidentsReference.json", residents),
  ];
  for (const { entry, files, archive } of releases) {
    const folder = join(output, entry.id);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, entry.id + ".zip"), archive);
    writeFileSync(join(folder, entry.id + ".csv"), files["data.csv"]);
    for (const filename of ["metadata.json", "quality.json", "dictionary.csv"]) {
      writeFileSync(join(folder, filename), files[filename]);
    }
  }
  writeFileSync(join(output, "manifest.json"), json({ schemaVersion: 1, datasets: releases.map(({ entry }) => entry) }));
}

// Fail the production build on absent, truncated or substituted downloads.
export function checkBuild(directory = app) {
  const relative = "ricerca/manifest.json";
  const source = join(directory, "public");
  const dest = join(directory, "dist/public");
  const manifest = readFileSync(join(source, relative));
  assert.deepEqual(readFileSync(join(dest, relative)), manifest);
  for (const dataset of JSON.parse(manifest).datasets) {
    for (const name of ["csv", "zip", "dictionary", "quality", "metadata"]) {
      const file = dataset[name];
      assert.equal(hash(readFileSync(join(dest, file))), hash(readFileSync(join(source, file))), file);
    }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === here) {
  if (process.argv.includes("--verify-build")) checkBuild();
  else generate();
}
