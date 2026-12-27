import test from "node:test";
import assert from "node:assert/strict";
import { buildCivicIndex, reconcileGeography } from "./index";
import { civicGraph } from "./jsonld";
import { filterAtlas, geoFilters, geoMode, placeIdsForRecord } from "./query";
import type { CivicInput, CivicIndex } from "./types";

const source = { label: "Scheda comunale", url: "/fonte" };
const contract = "contratto:B123456789",
  project = "progetto:C88E18000170001";
const row = (id: string, fields: Partial<CivicInput> = {}): CivicInput => ({
  id,
  kind: "determina",
  title: "Servizio tecnico",
  href: "/albo/",
  sources: [source],
  ...fields,
});
const results = (data: CivicIndex, query: string) =>
  filterAtlas(data, new URLSearchParams(query)).map((r) => r.id);

test("uses a single public hop, with no transfer of status or links across siblings", () => {
  const data = buildCivicIndex(
    [
      row(project, {
        kind: "progetto",
        title: "Scuole di Nicastro",
        phase: "finanziato",
      }),
      row(contract, { kind: "contratto", relations: [project] }),
      row("atto:1", { title: "Servizio tecnico CIG B123456789" }),
      row("atto:2", { relations: [project, "progetto:C88E18000170002"] }),
      row("atto:3", { relations: [project], noGeo: true }),
      row("atto:4", { kind: "commissione", relations: [project] }),
      row("atto:5", { title: "Pratica a Sambiase", relations: [project] }),
    ],
    "test",
  );
  const item = data.records.find((r) => r.id === contract)!;
  assert.equal(item.phase, "menzione");
  assert.deepEqual(item.placeIds, ["quartiere:nicastro"]);
  assert.equal(item.placeConfidence[item.placeIds[0]], "media");
  assert.deepEqual(item.placeEvidence?.[item.placeIds[0]], {
    method: "CUP",
    via: project,
    source,
  });
  assert.deepEqual(results(data, "ambito=collegato"), [contract]);
  assert.deepEqual(results(data, "ambito=diretto&luogo=quartiere:nicastro"), [
    project,
  ]);
  assert.deepEqual(results(data, "ambito=da_verificare"), [
    "atto:1",
    "atto:2",
    "atto:4",
  ]);
  assert.deepEqual(results(data, "ambito=limitato"), ["atto:3"]);
  assert.deepEqual(reconcileGeography(data), data);
  const removed = reconcileGeography({
    ...data,
    records: data.records.filter((r) => r.id !== project),
  });
  assert.deepEqual(results(removed, "ambito=collegato"), []);
  assert.deepEqual(results(removed, "luogo=quartiere:nicastro"), []);
  const nodes = civicGraph(data)["@graph"];
  const record = nodes.find(
    (x) => x["@id"] === "/temi?rif=" + encodeURIComponent(contract),
  )!;
  assert.deepEqual(
    "schema:mentions" in record && record["schema:mentions"],
    [],
  );
  assert.match(JSON.stringify(record), /LocationEvidence.*CUP.*fonte/);
});

test("respects a specific lot, conflicts, multiple CIGs and private evidence", () => {
  const data = buildCivicIndex(
    [
      row(contract, {
        kind: "contratto",
        title: "Intervento a Sambiase",
        relations: [project],
      }),
      row("a", { relations: [contract] }),
      row("b", { relations: [contract, "contratto:B999999999"] }),
      row("c", { relations: [contract, "progetto:C88E18000170002"] }),
      row("d", {
        geoHints: [
          {
            method: "documento",
            text: "Nicastro",
            source: { ...source, url: "/papca/display/123" },
          },
        ],
      }),
      row("e", {
        aliases: ["f"],
        geoHints: [{ method: "repertorio", text: "Sambiase", source }],
      }),
      row("f", { noGeo: true }),
    ],
    "test",
  );
  assert.deepEqual(results(data, "ambito=collegato&luogo=quartiere:sambiase"), [
    "a",
  ]);
  assert.equal(
    data.records.find((r) => r.id === "a")?.placeEvidence?.[
      "quartiere:sambiase"
    ].method,
    "CIG",
  );
  assert.deepEqual(results(data, "luogo=nd"), ["b", "c", "d", "e"]);
  assert.ok(!JSON.stringify(data.records).includes("papca"));
});

test("added passages are geographic evidence only, anchored to their own sources", () => {
  const raw = row("a");
  const item = buildCivicIndex(
    [
      {
        ...raw,
        geoHints: [
          {
            method: "documento",
            text: "Lavori ultimati, scuole a Nicastro",
            source: { label: "Pagina 7", url: "/atto.pdf#page=7" },
          },
        ],
      },
    ],
    "test",
  );
  const baseline = buildCivicIndex([raw], "test").records[0];
  const record = item.records[0];
  assert.equal(record.phase, baseline.phase);
  assert.deepEqual(record.themes, baseline.themes);
  assert.equal(
    record.placeEvidence?.["quartiere:nicastro"].source.label,
    "Pagina 7",
  );
  assert.doesNotMatch(JSON.stringify(record), /geoHints|ultimati/);
  assert.equal(geoMode(record), "diretto");
  assert.ok(geoFilters(item, record).includes("mappa"));
});

test("filters municipal, organisational and unknown scopes separately from places", () => {
  const data = buildCivicIndex(
    [
      row("a", { title: "Approvazione del bilancio di previsione" }),
      row("b", { title: "Servizio di tesoreria" }),
      row("c", { title: "Comune di Lamezia Terme" }),
      row("d", { citywide: true }),
      row("e", { title: "Comune di Scandicci (FI) - ordinanze cimiteriali" }),
    ],
    "test",
  );
  assert.deepEqual(results(data, "ambito=comunale"), ["a", "d"]);
  assert.deepEqual(results(data, "ambito=generale"), ["b", "e"]);
  assert.deepEqual(results(data, "ambito=da_verificare"), ["c"]);
  assert.deepEqual(results(data, "ambito=mappa"), []);
});

test("only a precise, directly identified building can add a census section", () => {
  const site = "edificio:ex-cinema-grandinetti";
  const data = buildCivicIndex(
    [
      row(contract, { kind: "contratto", geoIds: [site] }),
      row("a", { relations: [contract] }),
    ],
    "test",
  );
  const section = "0791600000154";
  data.places[site] = { ...data.places[site], sectionId: section };
  assert.ok(data.places["sez:" + section]);
  assert.deepEqual(results(data, "luogo=sez:" + section), [contract]);
  data.places[site].precision = "inquadratura";
  for (const r of data.records)
    assert.ok(!placeIdsForRecord(data, r).includes("sez:" + section));
});

test("checks ID, date and title of events and never asserts delivery from a programme", () => {
  const event = row("delibera:albo-2026-2561", {
    date: "2026-08-03",
    kind: "delibera",
    title: "Che Cosa Sono Le Nuvole · Color Fest",
  });
  const resolve = (patch: Partial<CivicInput>) =>
    buildCivicIndex([{ ...event, ...patch }], "test").records[0];
  assert.deepEqual(resolve({}).placeIds, ["loc:07916010007"]);
  assert.equal(resolve({}).phase, "menzione");
  for (const patch of [
    { date: "2025-08-03" },
    { title: "Altra iniziativa" },
    { noGeo: true },
    { id: "delibera:other" },
  ])
    assert.deepEqual(resolve(patch).placeIds, []);
});

test("links the official street without claiming a citation or a precise address", () => {
  const data = buildCivicIndex(
    [
      row("site", { title: "Scuola Nicholas Green" }),
      row("other", { title: "Parco Argada" }),
      row("street", { geoIds: ["anncsu:1245871"] }),
    ],
    "test",
  );
  const p = data.places["edificio:scuola-nicholas-green"];
  assert.equal(p.street?.id, "anncsu:1245871");
  assert.match(p.street!.url, /#page=78/);
  assert.equal(p.precision, "inquadratura");
  assert.equal(p.sectionId, undefined);
  assert.ok(
    !data.records
      .find((r) => r.id === "site")!
      .placeIds.includes("anncsu:1245871"),
  );
  assert.deepEqual(results(data, "luogo=anncsu:1245871"), [
    "other",
    "site",
    "street",
  ]);
  assert.deepEqual(results(data, "luogo=area:parco-argada"), ["other"]);
});

test("does not propagate an annex listing multiple canteens to the individual payments", () => {
  const lot = "contratto:B312BA58C7";
  const data = buildCivicIndex(
    [
      row(lot, {
        kind: "contratto",
        title: "Scuola Bella e scuola Maggiore Perri",
      }),
      row("act", { relations: [lot] }),
    ],
    "test",
  );
  assert.deepEqual(results(data, "ambito=collegato"), []);
  assert.deepEqual(results(data, "luogo=nd"), ["act"]);
});
