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
const distributionFields = ["csv", "zip", "data", "xlsx", "dictionary", "quality", "metadata"];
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

const censusPath = "../../data/processed/territorio/istat_sezioni_censimento_lamezia";
const sourcePage = "https://www.istat.it/notizia/dati-per-sezioni-di-censimento/";
const censusLicence = "CC BY 4.0 unless otherwise indicated by ISTAT";
const licenceNote = "CC BY 4.0 salvo diversa indicazione di ISTAT.";
const legalNotes = "https://www.istat.it/note-legali/";

function sections(input, directory) {
  const geo = JSON.parse(input);
  const meta = JSON.parse(readFileSync(join(directory, censusPath + ".metadata.json"), "utf8"));
  assert.equal(geo.type, "FeatureCollection");
  assert.equal(meta.sourceInstitution, "ISTAT");
  assert.equal(meta.istatMunicipalCode, code);
  assert.equal(meta.licence, censusLicence);
  assert.equal(meta.sourcePages.variables, sourcePage);
  assert.equal(meta.sourcePages.legalNotes, legalNotes);
  assert.deepEqual(meta.sourceYearDetails, { geometries: 2021, variables2021: 2021, variables: 2023 });
  assert.equal(hash(input), meta.sha256.geoJson, "GeoJSON non allineato ai metadati ISTAT");
  assert.equal(geo.features.length, meta.counts.outputFeatures);
  assert.ok(geo.features.length > 0);
  const values = geo.features.map(({ properties: p }) => {
    assert.equal(p.istat_municipal_code, code);
    const id = p.sezione_censimento_id;
    assert.match(id, /^079160(?!888888|999999)[0-9]{7}$/);
    function measure(year, key) {
      const matched = p[`matched_istat_${year}_variables`];
      const value = p[`indicators_istat_${year}`][key];
      if (matched === true) return count(value);
      assert.equal(matched, false);
      assert.equal(value, null, "Una sezione senza riga statistica deve restare vuota");
      return null;
    }
    return [code, id, measure(2021, "pop21"), measure(2023, "p1"),
      measure(2021, "fam21"), measure(2023, "pf1"), measure(2021, "abi21"), measure(2023, "a8")];
  }).sort((a, b) => a[1].localeCompare(b[1]));
  const coverage = {
    matched2021: values.filter((r) => r[2] !== null).length,
    matched2023: values.filter((r) => r[3] !== null).length,
    matchedBoth: values.filter((r) => r[2] !== null && r[3] !== null).length,
  };
  assert.equal(coverage.matched2021, meta.counts.matched2021);
  assert.equal(coverage.matched2023, meta.counts.matchedVariables);
  assert.equal(coverage.matchedBoth, meta.counts.matchedBoth);
  return {
    id: "istat-census-sections-lamezia-2023",
    title: "Residenti, famiglie e abitazioni per sezione",
    source: "ISTAT – Basi territoriali 2021 e dati per sezioni di censimento",
    sourceUrl: sourcePage,
    sourceDownloads: meta.downloadUrls,
    sourceHashes: meta.sha256,
    licenceNote, legalNotes,
    unit: "Sezione di censimento sui confini 2021",
    period: "2021 e 2023",
    method: `Una riga per sezione ordinaria. Dati su ${coverage.matched2021} sezioni nel 2021 e ${coverage.matched2023} nel 2023. Importare sezione_censimento_id come testo per collegare il GeoJSON sui confini 2021.`,
    caveat: `Confrontare solo le ${coverage.matchedBoth} sezioni abbinate. La geocodifica è cambiata. Le celle vuote indicano dati mancanti, mai zero.`,
    knownLimits: meta.knownLimits,
    checks: { ...coverage, households2023: values.reduce((total, row) => row[5] === null ? total : total + row[5], 0) },
    fields: [
      municipality,
      ["sezione_censimento_id", "testo", "Identificativo ISTAT della sezione 2021. Conservare tutte le 13 cifre."],
      ["residenti_2021", "intero facoltativo", "Popolazione residente ISTAT 2021, P1 (POP21)."],
      ["residenti_2023", "intero facoltativo", "Popolazione residente ISTAT 2023, P1."],
      ["famiglie_2021", "intero facoltativo", "Famiglie ISTAT 2021, PF1 (FAM21)."],
      ["famiglie_2023", "intero facoltativo", "Famiglie ISTAT 2023, PF1."],
      ["abitazioni_2021", "intero facoltativo", "Abitazioni ISTAT 2021, A8 (ABI21)."],
      ["abitazioni_2023", "intero facoltativo", "Abitazioni ISTAT 2023, A8."],
    ],
    values,
  };
}

function households(input) {
  const { schemaVersion, referenceYear, municipality: city, source, quality,
    totalHouseholds, byComponents } = JSON.parse(input);
  assert.equal(schemaVersion, 1);
  assert.equal(city.istatCode, code);
  assert.equal(referenceYear, 2023);
  assert.equal(source.institution, "ISTAT");
  assert.equal(source.referenceDate, "2023-12-31");
  assert.equal(source.licence, censusLicence);
  assert.equal(source.pageUrl, sourcePage);
  assert.equal(quality.incompleteRows, 0);
  assert.equal(quality.exactReconciliation, true);
  assert.ok(count(totalHouseholds) > 0);
  assert.deepEqual(byComponents.map((row) => row.key), ["1", "2", "3", "4", "5", "6+"]);
  const values = byComponents.map(({ key, sourceField, households, share }, index) => {
    assert.equal(sourceField, "PF" + (index + 3));
    assert.equal(share, Math.round(count(households) * 1000 / totalHouseholds) / 10);
    return [code, key, referenceYear, households, share];
  });
  assert.equal(values.reduce((sum, row) => sum + row[3], 0), totalHouseholds, "Totale famiglie incoerente");
  return {
    id: "lamezia-household-composition-2023",
    title: "Famiglie per numero di componenti",
    source: "ISTAT – Censimento permanente della popolazione e delle abitazioni 2023",
    sourceUrl: sourcePage,
    sourceDownloads: { variablesZipUrl: source.downloadUrl },
    sourceHashes: { workbook2023: source.workbookSha256 },
    licenceNote, legalNotes,
    unit: "Comune per classe di componenti",
    period: "2023",
    method: `Somma dei campi PF3–PF8 su ${quality.includedRows} sezioni ordinarie al 31 dicembre 2023. Totale verificato con PF1. Percentuali su ${totalHouseholds} famiglie, arrotondate a un decimale.`,
    caveat: "La classe 6+ comprende sei o più componenti. Per arrotondamento le quote possono superare il 100%.",
    checks: { ...quality, totalHouseholds },
    fields: [
      municipality,
      ["componenti", "testo", "Numero di componenti da 1 a 5 o classe aperta 6+ (sei o più)."],
      ["anno", "AAAA", "Anno di riferimento al 31 dicembre"],
      ["famiglie", "intero", "Famiglie nella classe. Campi ISTAT da PF3 a PF8 in ordine crescente."],
      ["quota_percentuale", "decimale", "Famiglie della classe divise per il totale e moltiplicate per 100. Separatore decimale punto."],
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
  const { fields, values, checks, ...summary } = parse(raw, directory);
  const names = fields.map(([name]) => name);
  const table = csv([names, ...values]);
  const dictionary = csv([["variabile", "tipo", "descrizione"], ...fields]);
  const quality = {
    rows: values.length,
    uniqueKeys: new Set(values.map((row) => row[1])).size,
    nulls: Object.fromEntries(names.map((name, i) => [name, values.filter((row) => row[i] == null).length])),
    ...(checks ?? { periodsContiguous: true }), // Only annual and monthly series have consecutive periods.
    dataSha256: hash(table),
  };
  assert.equal(quality.uniqueKeys, values.length, "Chiave duplicata");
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
  const terms = summary.licenceNote ?? licence;
  const files = {
    "data.csv": table,
    "data.json": json(values.map((row) => Object.fromEntries(names.map((key, index) => [key, row[index]])))),
    "dictionary.csv": dictionary,
    "metadata.json": json(entry),
    "quality.json": json(quality),
    "sources.csv": csv([["fonte", "url", "licenza", "url_licenza"], [source, sourceUrl, terms, licenceUrl]]),
    "license.txt": `${source}\n${terms} · ${licenceUrl}\nElaborazione ’a Lumera. Indicare fonte, licenza e modifiche.\n`,
    "citation.bib": `@misc{lumera-${id}-${version},\n  author = {{’a Lumera}},\n  title = {{${title}, Lamezia Terme, ${period}}},\n  note = {Fonte ${source}. Versione ${version}. ${terms}},\n  howpublished = {${description.citationUrl}}\n}\n`,
    "README.md": `# ${title} · Lamezia Terme · ${period}\n\n${method}\n\n${caveat}\n\nCSV UTF-8 con separatore punto e virgola. Importare comune_istat come testo. Le celle vuote corrispondono a null nel JSON.\n\n${source} · ${sourceUrl}\n\n${terms} · ${licenceUrl}\n\nVersione dell’estratto ${version}. Conservare il pacchetto per riprodurre le analisi.\n`,
  };
  // Link additional distributions only from the catalogue. The two existing
  // editions retain identical metadata, citations, release IDs and ZIP bytes.
  const workbook = execFileSync("python3", [join(dirname(here), "research-workbook.py")], { input: json(files) });
  return {
    entry: { ...entry, data: prefix + "data.json", xlsx: prefix + id + ".xlsx" },
    files, quality, archive: pack(files), workbook,
  };
}

export function generate(directory = app, output = join(directory, "public/ricerca")) {
  const releases = [
    extract(directory, "src/data/lamezia-arrivi-pernottamenti-2025.csv", tourism),
    extract(directory, "src/data/generated/lameziaIstatResidentsReference.json", residents),
    extract(directory, censusPath + ".geojson", sections),
    extract(directory, "../api-server/src/data/lameziaHouseholdComposition2023.json", households),
  ];
  const [, , census, families] = releases;
  assert.equal(census.entry.sourceHashes.workbook2023, families.entry.sourceHashes.workbook2023);
  assert.equal(census.quality.matched2023, families.quality.includedRows);
  assert.equal(census.quality.households2023, families.quality.totalHouseholds);
  for (const { entry, files, archive, workbook } of releases) {
    const folder = join(output, entry.id);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, entry.id + ".zip"), archive);
    writeFileSync(join(folder, entry.id + ".xlsx"), workbook);
    writeFileSync(join(folder, entry.id + ".csv"), files["data.csv"]);
    for (const filename of ["data.json", "metadata.json", "quality.json", "dictionary.csv"]) {
      writeFileSync(join(folder, filename), files[filename]);
    }
  }
  // Hash all distributed bytes after generation; do not modify the existing
  // edition ID, metadata or reproducible ZIP. The catalogue is the integrity index.
  const datasets = releases.map(({ entry }) => ({
    ...entry,
    distributionSha256: Object.fromEntries(distributionFields.map((field) => [
      field, hash(readFileSync(join(output, entry[field].slice("/ricerca/".length)))),
    ])),
  }));
  writeFileSync(join(output, "manifest.json"), json({ schemaVersion: 1, datasets }));
}

// Fail the production build on absent, truncated or substituted downloads.
export function checkBuild(directory = app) {
  const relative = "ricerca/manifest.json";
  const source = join(directory, "public");
  const dest = join(directory, "dist/public");
  const manifest = readFileSync(join(source, relative));
  assert.deepEqual(readFileSync(join(dest, relative)), manifest);
  const catalogue = JSON.parse(manifest);
  assert.equal(catalogue.schemaVersion, 1, "Versione del catalogo inattesa");
  assert.deepEqual(catalogue.datasets.map(({ id }) => id), [
    "lamezia-tourist-stays-2025", "lamezia-demographic-trend",
    "istat-census-sections-lamezia-2023", "lamezia-household-composition-2023",
  ], "Catalogo della ricerca incompleto o duplicato");
  for (const dataset of catalogue.datasets) {
    const prefix = "/ricerca/" + dataset.id + "/";
    const paths = {
      csv: dataset.id + ".csv", zip: dataset.id + ".zip", data: "data.json",
      xlsx: dataset.id + ".xlsx", dictionary: "dictionary.csv",
      quality: "quality.json", metadata: "metadata.json",
    };
    assert.match(dataset.version, /^[a-f0-9]{12}$/, "Versione dell’edizione non valida");
    for (const name of distributionFields) {
      assert.equal(dataset[name], prefix + paths[name], "Percorso della distribuzione non canonico: " + name);
    }
    const { data, xlsx, distributionSha256, ...edition } = dataset;
    assert.deepEqual(JSON.parse(readFileSync(join(source, dataset.metadata), "utf8")), edition,
      "Metadati dell’edizione non allineati al catalogo");
    assert.deepEqual(Object.keys(dataset.distributionSha256 ?? {}).sort(), [...distributionFields].sort(), "Impronte delle distribuzioni incomplete");
    for (const name of distributionFields) {
      const file = dataset[name];
      const expected = dataset.distributionSha256[name];
      assert.match(expected, /^[a-f0-9]{64}$/, file);
      assert.equal(hash(readFileSync(join(source, file))), expected, file + " (origine)");
      assert.equal(hash(readFileSync(join(dest, file))), expected, file + " (build)");
    }
    const quality = JSON.parse(readFileSync(join(source, dataset.quality), "utf8"));
    assert.equal(dataset.distributionSha256.csv, quality.dataSha256, "CSV non allineato al rapporto di qualità");
  }
}

if (process.argv[1] && resolve(process.argv[1]) === here) {
  if (process.argv.includes("--verify-build")) checkBuild();
  else generate();
}
