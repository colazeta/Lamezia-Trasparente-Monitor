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
const read = (file) => readFileSync(file, "utf8");

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), "lumera-research-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const file of [input, reference]) {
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
  assert.deepEqual(manifest.datasets.map((row) => row.id), ["lamezia-tourist-stays-2025", "lamezia-demographic-trend"]);
  const archives = manifest.datasets.map((entry) => {
    for (const field of ["csv", "zip", "dictionary", "quality", "metadata"]) {
      assert.ok(entry[field].startsWith("/ricerca/" + entry.id + "/"));
      assert.ok(readFileSync(local(entry[field])).length > 0);
    }
    const table = read(local(entry.csv));
    assert.deepEqual(JSON.parse(read(local(entry.metadata))), entry);
    assert.equal(entry.licence, "CC BY 4.0");
    assert.equal(table.trim().split("\n").length, entry.rows + 1);
    assert.equal(JSON.parse(read(local(entry.quality))).dataSha256, createHash("sha256").update(table).digest("hex"));
    const members = JSON.parse(execFileSync("python3", ["-c", `
import json, sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as z:
    print(json.dumps({f: z.read(f).decode("utf-8") for f in z.namelist()}))
`, local(entry.zip)], { encoding: "utf8" }));
    assert.equal(members["data.csv"], table);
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
    } else {
      const expected = JSON.parse(read(join(dir, reference))).observations;
      assert.deepEqual(rows.map((row) => row.residenti), expected.map((record) => record.residents));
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
  const zip = join(output, datasets[0].zip);
  writeFileSync(zip, "<html>Fallback</html>");
  assert.throws(() => checkBuild(dir), assert.AssertionError);
  rmSync(zip);
  assert.throws(() => checkBuild(dir), { code: "ENOENT" });
});
