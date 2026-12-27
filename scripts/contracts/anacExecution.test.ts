import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  executionSources,
  reconcileExecution,
  scanExecutionCsv,
  type Archive,
  type Evidence,
} from "./anacExecution";

const asOf = "2026-12-12";
const cig = "B012345678";
const tracked = new Set([cig]);
const source: Archive = {
  dataset: "avvio-contratto",
  member: "avvio-contratto_csv.csv",
  url: "https://dati.anticorruzione.it/opendata/download/dataset/avvio-contratto/filesystem/avvio-contratto_csv.zip",
};
async function* chunks(...parts: string[]) {
  yield* parts;
}

test("only fields explicitly recording a dated step count for the exact CIG", async () => {
  const parsed = await scanExecutionCsv(
    source,
    chunks(
      '\ufeff"cig";"data_stipula_contratto";"data_termine_contrattuale";"DATA_APPR_PROG_ESE";"data_inizio_effettiva";"data_verbale_consegna_definitiva";"free_text"\r',
      '\n"B012345678";"2025-01-11";"2025-07-07";"2024-12-02";"2025-02-29";"2027-01-11";"private;',
      'name"\n"B012345678";;"2025-07-07";;;;"only an expected date"\n"X012345678";"2024-01-01";;;;;"B012345678"',
    ),
    tracked,
    asOf,
  );
  assert.equal(parsed.rows, 3);
  assert.deepEqual(parsed.records, [
    { cig, kind: "design", date: "2024-12-02", sourceArchiveUrl: source.url },
    {
      cig,
      kind: "signature",
      date: "2025-01-11",
      sourceArchiveUrl: source.url,
    },
  ]);
});

test("the CIG in a reference or another column cannot confer evidence", async () => {
  const variants = { ...source, dataset: "varianti" as const };
  const rows = await scanExecutionCsv(
    variants,
    chunks(
      "CIG_PROROGA;data_approvazione_variante;cig\nB012345678;2026-01-01;A000000111\n;2026-04-04;B012345678",
    ),
    tracked,
    asOf,
  );
  assert.deepEqual(
    rows.records.map((x) => [x.kind, x.date]),
    [["change", "2026-04-04"]],
  );
  await assert.rejects(
    scanExecutionCsv(
      variants,
      chunks("CIG_PROROGA;data_approvazione_variante\n"),
      tracked,
      asOf,
    ),
    /column/,
  );
  await assert.rejects(
    scanExecutionCsv(
      variants,
      chunks("cig;data_approvazione_variante\nx;y;z"),
      tracked,
      asOf,
    ),
    /columns/,
  );
  await assert.rejects(
    scanExecutionCsv(
      variants,
      chunks("cig;data_approvazione_variante\n"),
      tracked,
      asOf,
    ),
    /Empty/,
  );
});

function event(kind: string, date: string): Evidence {
  return { cig, kind, date, sourceArchiveUrl: source.url };
}

test("a repeated delta does not duplicate a step or merge separate suspension dates", () => {
  const first = event("suspension", "2025-04-21");
  const delta = {
    ...first,
    sourceArchiveUrl: source.url.replace(
      "/filesystem/",
      "/filesystem/20260101-",
    ),
  };
  const next = event("suspension", "2025-06-08");
  assert.deepEqual(
    reconcileExecution([delta, first, next], new Map()).records,
    [delta, next],
  );
});

test("hold conflicting dates aside without assuming that design must follow the award", () => {
  const design = event("design", "2024-03-04");
  const start = event("start", "2025-09-10");
  const observed = reconcileExecution(
    [
      event("signature", "2024-07-15"),
      event("completion", "2025-12-12"),
      event("completion", "2025-12-13"),
      event("progress", "2025-09-09"),
      design,
      start,
    ],
    new Map([[cig, "2025-05-02"]]),
  );
  assert.deepEqual(observed, {
    records: [design, start],
    withheld: 4,
    withheldCigs: [cig],
  });
  const end = event("completion", "2025-09-01");
  assert.deepEqual(
    reconcileExecution([event("signature", "2025-09-02"), end], new Map())
      .records,
    [end],
  );
});

test("catalogue accepts only official publisher, licence, exact ZIP paths and released months", () => {
  const results = [
    "avvio-contratto",
    "fine-contratto",
    "stati-avanzamento",
    "varianti",
    "subappalti",
    "sospensioni",
    "collaudo",
  ].map((name) => ({
    name,
    organization: { name: "anac" },
    license_title: "Creative Commons (CC BY-SA 4.0)",
    resources: [{ url: source.url.replaceAll("avvio-contratto", name) }],
  }));
  const page = { success: true, result: { count: 7, results } };
  assert.equal(executionSources(page, asOf).length, 7);
  const resources = results[0].resources;
  resources.push({
    url: source.url.replace("/filesystem/", "/filesystem/20261201-"),
  });
  assert.equal(executionSources(page, asOf).length, 8);
  for (const url of [
    source.url.replace("dati.anticorruzione.it", "example.org"),
    source.url.replace("/filesystem/", "/filesystem/20270101-"),
    source.url.replace("/filesystem/", "/filesystem/20261301-"),
  ]) {
    resources[1] = { url };
    assert.throws(() => executionSources(page, asOf), /Unexpected/);
  }
  resources.pop();
  results[0].license_title = "unknown";
  assert.throws(() => executionSources(page, asOf), /licence/);
  page.result.count++;
  assert.throws(() => executionSources(page, asOf), /Incomplete/);
});

test("the public projection exposes only traceable dated evidence and no names, amounts or free text", async () => {
  const snapshot = JSON.parse(
    await readFile(
      new URL(
        "../../data/public/contracts/anac-execution/latest.json",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  const archives = new Set(
    snapshot.archives.map((a: { url: string }) => a.url),
  );
  assert.equal(archives.size, snapshot.archives.length);
  assert.ok(snapshot.records.length > 0);
  const unique = new Set<string>();
  for (const event of snapshot.records as Evidence[]) {
    assert.deepEqual(Object.keys(event).sort(), [
      "cig",
      "date",
      "kind",
      "sourceArchiveUrl",
    ]);
    assert.ok(archives.has(event.sourceArchiveUrl));
    assert.match(event.cig, /^[A-Z0-9]{10}$/);
    assert.ok(event.date <= snapshot.generatedAt.slice(0, 10));
    unique.add([event.cig, event.kind, event.date].join("/"));
  }
  assert.equal(unique.size, snapshot.records.length);
});
