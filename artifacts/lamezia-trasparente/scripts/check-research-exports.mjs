import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { PUBLIC_SITE_ORIGIN } from "../src/data/publicRoutes.ts";
import { checkBuild, generate } from "./generate-research-exports.mjs";

const app = fileURLToPath(new URL("../", import.meta.url));
const input = "src/data/lamezia-arrivi-pernottamenti-2025.csv";
const reference = "src/data/generated/lameziaIstatResidentsReference.json";
const geo = "../../data/processed/territorio/istat_sezioni_censimento_lamezia.geojson";
const meta = "../../data/processed/territorio/istat_sezioni_censimento_lamezia.metadata.json";
const households = "../api-server/src/data/lameziaHouseholdComposition2023.json";
const read = (file) => readFileSync(file, "utf8");

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "lumera-research-"));
  const dir = join(root, "artifacts/lamezia-trasparente");
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const file of [input, reference, geo, meta, households]) {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), read(join(app, file)));
  }
  return dir;
}

test("Manifest, downloads, ZIP contents and versions agree across builds", (t) => {
  const dir = fixture(t);
  const local = (url) => join(dir, "public", url);
  generate(dir);
  const manifest = JSON.parse(read(local("/ricerca/manifest.json")));
  assert.equal(manifest.schemaVersion, 1);
  assert.deepEqual(manifest.datasets.map((row) => row.id), [
    "lamezia-tourist-stays-2025", "lamezia-demographic-trend",
    "istat-census-sections-lamezia-2023", "lamezia-household-composition-2023",
  ]);
  const archives = manifest.datasets.map((entry) => {
    for (const field of ["csv", "zip", "data", "xlsx", "dictionary", "quality", "metadata"]) {
      assert.ok(entry[field].startsWith("/ricerca/" + entry.id + "/"));
      assert.ok(readFileSync(local(entry[field])).length > 0);
    }
    const table = read(local(entry.csv));
    const { data, xlsx, distributionSha256, ...edition } = entry;
    const fields = ["csv", "zip", "data", "xlsx", "dictionary", "quality", "metadata"];
    assert.deepEqual(Object.keys(distributionSha256).sort(), fields.sort());
    for (const field of fields) {
      assert.equal(distributionSha256[field], createHash("sha256").update(readFileSync(local(entry[field]))).digest("hex"));
    }
    assert.deepEqual(JSON.parse(read(local(entry.metadata))), edition);
    assert.equal(entry.licence, "CC BY 4.0");
    assert.equal(table.trim().split("\n").length, entry.rows + 1);
    assert.equal(JSON.parse(read(local(entry.quality))).dataSha256, createHash("sha256").update(table).digest("hex"));
    const members = JSON.parse(execFileSync("python3", ["-c", `
import json, sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as z:
    print(json.dumps({f: z.read(f).decode("utf-8") for f in z.namelist()}))
`, local(entry.zip)], { encoding: "utf8" }));
    assert.equal(members["data.csv"], table);
    assert.equal(members["data.json"], read(local(data)));
    assert.equal(members["quality.json"], read(local(entry.quality)));
    execFileSync("python3", ["-c", `
import json, sys, zipfile, xml.etree.ElementTree as ET
with zipfile.ZipFile(sys.argv[1]) as z:
    assert z.testzip() is None
    workbook = ET.fromstring(z.read("xl/workbook.xml"))
    assert [s.get("name") for s in workbook.findall(".//{*}sheet")] == ["Dati", "Dizionario", "Fonti e metodo"]
    sheet = ET.fromstring(z.read("xl/worksheets/sheet1.xml"))
rows = json.load(sys.stdin.buffer)
expected = [list(rows[0])] + [list(row.values()) for row in rows]
cells = {c.get("r"): c for c in sheet.findall(".//{*}c")}
for i, row in enumerate(expected, 1):
    for j, value in enumerate(row):
        ref = chr(65 + j) + str(i)
        cell = cells.pop(ref, None)
        if value is None:
            assert cell is None, ref
        elif isinstance(value, str):
            assert cell.get("t") == "inlineStr" and cell.findtext("{*}is/{*}t") == value, ref
        else:
            assert cell.get("t") == "n" and float(cell.findtext("{*}v")) == value, ref
assert not cells
`, local(xlsx)], { input: members["data.json"] });
    assert.equal(members["metadata.json"], read(local(entry.metadata)));
    assert.equal(members["dictionary.csv"], read(local(entry.dictionary)));
    assert.ok(members["README.md"].includes(entry.caveat));
    assert.ok(members["citation.bib"].includes(entry.version));
    const site = (process.env.VITE_PUBLIC_SITE_URL ?? PUBLIC_SITE_ORIGIN).trim().replace(/\/+$/, "");
    assert.equal(entry.citationUrl, site + "/opendata/?dataset=" + entry.id);
    assert.ok(members["citation.bib"].includes("howpublished = {" + entry.citationUrl + "}"));
    const rows = JSON.parse(members["data.json"]);
    assert.equal(rows.length, entry.rows);
    assert.ok(rows.every((row) => row.comune_istat === "079160"));
    if (entry.id === "lamezia-tourist-stays-2025") {
      assert.equal(rows.length, 12);
      assert.equal(rows.reduce((sum, row) => sum + row.arrivi, 0), 48069);
      assert.equal(rows.reduce((sum, row) => sum + row.pernottamenti, 0), 78320);
    } else if (entry.id === "lamezia-demographic-trend") {
      const expected = JSON.parse(read(join(dir, reference))).observations;
      assert.deepEqual(rows.map((row) => row.residenti), expected.map((record) => record.residents));
    } else if (entry.id === "istat-census-sections-lamezia-2023") {
      const quality = JSON.parse(members["quality.json"]);
      assert.equal(rows.length, 317);
      assert.equal(quality.matchedBoth, 242);
      assert.equal(quality.nulls.residenti_2021, 68);
      assert.equal(quality.nulls.residenti_2023, 71);
      assert.equal(quality.households2023, 27591);
      const section = rows.find((row) => row.sezione_censimento_id === "0791600000198");
      assert.equal(section.residenti_2021, null);
      assert.equal(section.residenti_2023, 0);
      assert.ok(table.includes("079160;0791600000198;;0;;0;;1"));
      assert.ok(members["license.txt"].includes("salvo diversa indicazione"));
    } else {
      assert.deepEqual(rows.map((row) => row.componenti), ["1", "2", "3", "4", "5", "6+"]);
      assert.equal(rows.reduce((sum, row) => sum + row.famiglie, 0), 27591);
      assert.equal(rows.at(-1).famiglie, 340);
      assert.equal(rows.at(-1).quota_percentuale, 1.2);
    }
    return readFileSync(local(entry.zip));
  });
  generate(dir);
  manifest.datasets.forEach(({ zip }, i) => assert.deepEqual(readFileSync(local(zip)), archives[i]));
});

test("Reject a duplicate month, wrong licence or missing values before publication", (t) => {
  const dir = fixture(t);
  const original = read(join(dir, input));
  for (const csv of [
    original.replace("2025-02", "2025-01"),
    original.replace("licenses/by", "licenses/by-nc"),
    original.replace(/2025-01;\d+;/, "2025-01;;"),
  ]) {
    writeFileSync(join(dir, input), csv);
    assert.throws(() => generate(dir), assert.AssertionError);
  }
  writeFileSync(join(dir, input), original);
  const data = JSON.parse(read(join(dir, reference)));
  data.observations[0].residents = null;
  writeFileSync(join(dir, reference), JSON.stringify(data));
  assert.throws(() => generate(dir), /Conteggio/);
  assert.throws(() => read(join(dir, "public/ricerca/manifest.json")), { code: "ENOENT" });
});

test("Reject a missing or substituted distribution in the static build", (t) => {
  const dir = fixture(t);
  generate(dir);
  const output = join(dir, "dist/public");
  cpSync(join(dir, "public"), output, { recursive: true });
  checkBuild(dir);
  const { datasets } = JSON.parse(read(join(output, "ricerca/manifest.json")));
  for (const field of ["data", "xlsx"]) {
    const file = join(output, datasets.at(-1)[field]);
    rmSync(file);
    assert.throws(() => checkBuild(dir), { code: "ENOENT" });
    cpSync(join(dir, "public", datasets.at(-1)[field]), file);
  }
  // Equal bytes in both directories are not enough: both must agree with the
  // manifest created at generation time, even if copied after corruption.
  const altered = datasets[0].csv;
  const original = readFileSync(join(dir, "public", altered));
  for (const root of [join(dir, "public"), output]) writeFileSync(join(root, altered), "substituted");
  assert.throws(() => checkBuild(dir), /origine/);
  for (const root of [join(dir, "public"), output]) writeFileSync(join(root, altered), original);
  checkBuild(dir);
  const zip = join(output, datasets[0].zip);
  writeFileSync(zip, "<html>Fallback</html>");
  assert.throws(() => checkBuild(dir), assert.AssertionError);
  rmSync(zip);
  assert.throws(() => checkBuild(dir), { code: "ENOENT" });
});

test("Reject a stale geography, duplicate section or incompatible household release", (t) => {
  const dir = fixture(t);
  const geography = JSON.parse(read(join(dir, geo)));
  const metadata = JSON.parse(read(join(dir, meta)));
  const householdsData = JSON.parse(read(join(dir, households)));
  const original = read(join(dir, geo));
  geography.features[1].properties.sezione_censimento_id = geography.features[0].properties.sezione_censimento_id;
  const duplicate = JSON.stringify(geography);
  writeFileSync(join(dir, geo), duplicate);
  assert.throws(() => generate(dir), /GeoJSON non allineato/);
  writeFileSync(join(dir, meta), JSON.stringify({
    ...metadata, sha256: { ...metadata.sha256, geoJson: createHash("sha256").update(duplicate).digest("hex") },
  }));
  assert.throws(() => generate(dir), /Chiave duplicata/);
  writeFileSync(join(dir, geo), original);
  writeFileSync(join(dir, meta), JSON.stringify(metadata));
  householdsData.source.workbookSha256 = "0".repeat(64);
  writeFileSync(join(dir, households), JSON.stringify(householdsData));
  assert.throws(() => generate(dir), assert.AssertionError);
  assert.throws(() => read(join(dir, "public/ricerca/manifest.json")), { code: "ENOENT" });
});

test("Reject a catalogue that omits an edition, duplicates it or redirects its distributions", (t) => {
  const dir = fixture(t);
  generate(dir);
  const output = join(dir, "dist/public");
  cpSync(join(dir, "public"), output, { recursive: true });
  const relative = "ricerca/manifest.json";
  const original = read(join(dir, "public", relative));
  const rewrite = (mutate) => {
    const manifest = JSON.parse(original);
    mutate(manifest.datasets);
    for (const root of [join(dir, "public"), output]) {
      writeFileSync(join(root, relative), JSON.stringify(manifest));
    }
  };
  rewrite((rows) => rows.pop());
  assert.throws(() => checkBuild(dir), /Catalogo della ricerca incompleto o duplicato/);
  rewrite((rows) => { rows[1] = rows[0]; });
  assert.throws(() => checkBuild(dir), /Catalogo della ricerca incompleto o duplicato/);
  rewrite((rows) => {
    rows[0].csv = rows[1].csv;
    rows[0].distributionSha256.csv = rows[1].distributionSha256.csv;
  });
  assert.throws(() => checkBuild(dir), /Percorso della distribuzione non canonico/);
  rewrite((rows) => { rows[0].version = "000000000000"; });
  assert.throws(() => checkBuild(dir), /Metadati dell’edizione non allineati/);
  for (const root of [join(dir, "public"), output]) writeFileSync(join(root, relative), original);
  checkBuild(dir);
});
