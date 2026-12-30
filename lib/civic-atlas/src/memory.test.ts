import test from "node:test";
import assert from "node:assert/strict";
import { buildCivicIndex } from "./index";
import {
  activitySeries,
  comparableBase,
  inGroup,
  projectTotals,
  territoryComparison,
  territoryLevel,
  territoryProfile,
} from "./memory";
import { filterAtlas, recordsForPlace } from "./query";
import { entity } from "./zones";
import type { GeoMatch } from "./geography";
import type { CivicIndex, CivicKind, CivicRecord } from "./types";
import type { PopulationArea } from "./population";

const source = { label: "Fonte", url: "/fonte" };
const a = "loc:a",
  b = "loc:b",
  c = "loc:c",
  d = "loc:d";
const noFilters = new URLSearchParams();
const close = (actual: number | null, expected: number) => {
  assert(
    actual !== null && Math.abs(actual - expected) < 1e-8,
    String(actual) + " ≠ " + expected,
  );
};
function place(
  id: string,
  kind: GeoMatch["kind"] = "localita",
  extra: Partial<GeoMatch> = {},
): GeoMatch {
  return {
    id,
    label: id,
    kind,
    confidence: "alta",
    source: "Repertorio",
    ...extra,
  };
}
function row(
  id: string,
  kind: CivicKind,
  placeIds: string[],
  extra: Partial<CivicRecord> = {},
): CivicRecord {
  return {
    id,
    kind,
    placeIds,
    title: id,
    date: "2026-04-04",
    href: "/scheda",
    sources: [source],
    phase: "menzione",
    phaseEvidence: "Fonte",
    themes: [
      {
        id: "viabilita",
        label: "Mobilità",
        evidence: "Atto",
        confidence: "high",
      },
    ],
    placeConfidence: Object.fromEntries(placeIds.map((k) => [k, "alta"])),
    ...extra,
  };
}
function index(
  records: CivicRecord[],
  places = [place(a), place(b)],
): CivicIndex {
  return {
    version: "1+test",
    sourceHash: "test",
    records,
    sections: {},
    places: Object.fromEntries(places.map((p) => [p.id, p])),
  };
}
function area(population: number | null): PopulationArea {
  return {
    population,
    sections: 1,
    covered: population === null ? 0 : 1,
    previous: null,
    previousCovered: 0,
    children: null,
    seniors: null,
    matched: 0,
    comparablePopulation: null,
    comparablePrevious: null,
  };
}
function census(
  records: CivicRecord[],
  populations: Record<string, number | null>,
): CivicIndex {
  const data = index(
    records,
    Object.keys(populations).map((id) => place(id)),
  );
  data.population = {
    source,
    city: area(99999),
    byPlace: Object.fromEntries(
      Object.entries(populations).map(([id, n]) => [id, area(n)]),
    ),
  };
  return data;
}
const entries = (kind: CivicKind, n: number, ...ids: string[]) =>
  Array.from({ length: n }, (_, i) => row(kind + i, kind, ids));
const profile = (data: CivicIndex, id = a, filters = "") =>
  territoryProfile(data, new URLSearchParams(filters), id);

test("one act with two archive identities counts fully in each district and once in their common locality", () => {
  const data = buildCivicIndex(
    [
      {
        id: "delibera:1",
        kind: "delibera",
        title: "Asili di Nicastro e Sambiase",
        href: "/delibere",
        sources: [source],
        aliases: ["albo:1"],
      },
      {
        id: "albo:1",
        kind: "atto",
        title: "Asili di Nicastro",
        href: "/albo/",
        sources: [source],
      },
    ],
    "test",
  );
  const district = profile(data, "quartiere:nicastro");
  assert.equal(district.attention, 1);
  assert.equal(district.weightedAttention, 0.5);
  assert.equal(district.attentionShare, 50);
  assert.equal(district.populationShare, null);
  const locality = profile(data, "loc:07916010008");
  assert.equal(locality.records.length, 1);
  assert.equal(locality.weightedAttention, 1);
  assert.equal(locality.attentionShare, 100);
});

test("rolls sites up only, with no sibling, centroid, inherited or parent-to-section leakage", () => {
  const site = "edificio:school",
    street = "anncsu:s",
    section = "sez:1";
  const points = [
    place(a, "quartiere"),
    place(site, "edificio", {
      parentId: a,
      precision: "punto",
      sectionId: "1",
      sheetId: "A-1",
      lat: 39,
      lon: 16,
      street: { id: street, source: "via", url: "/via" },
    }),
    place(section, "microarea", { parentId: a }),
    place("foglio:A-1", "microarea"),
    place("sez:2", "microarea", { parentId: a }),
    place(street, "strada"),
    place("edificio:other", "edificio", {
      parentId: a,
      sectionId: "1",
      sheetId: "A-1",
      precision: "centroide",
    }),
  ];
  const data = index(
    [
      row("parent", "determina", [a]),
      row("exact", "atto", [site, street]),
      row("adjacent", "proposta", ["edificio:other"]),
      row("linked", "determina", [site], {
        placeEvidence: { [site]: { source, method: "CUP", via: "progetto:1" } },
      }),
    ],
    points,
  );
  assert.equal(territoryLevel(points[0]), "localita");
  assert.equal(territoryLevel(place("foglio:A-1", "microarea")), "fogli");
  assert.equal(territoryLevel(place("area:park", "microarea")), "microaree");
  assert.equal(profile(data, a).records.length, 4);
  assert.equal(profile(data, a).attention, 2);
  assert.equal(profile(data, street).records.length, 2);
  assert.equal(profile(data, street).linked, 1);
  assert.equal(profile(data, site).attention, 1);
  assert.deepEqual(
    profile(data, section).records.map((r) => r.id),
    ["exact"],
  );
  assert.deepEqual(profile(data, "sez:2").records, []);
  assert.deepEqual(
    profile(data, "foglio:A-1").records.map((r) => r.id),
    ["exact"],
  );
  assert.throws(() => profile(data, "__proto__"), /Luogo assente/);
});

test("a meeting counts once across agenda items and debates, with one fractional unit divided over all its sites", () => {
  const meeting = { relations: ["protocollo:4", "seduta:123"] };
  const data = index([
    row("odg:1", "consiglio", [a], { ...meeting, sessionEvidence: "agenda" }),
    row("odg:2", "consiglio", [b], { ...meeting, sessionEvidence: "agenda" }),
    row("discussione:1", "consiglio", [a], {
      ...meeting,
      sessionEvidence: "discussion",
    }),
    row("convocazione", "commissione", [a], { sessionEvidence: "notice" }),
    row("sintesi", "commissione", [a], { sessionEvidence: "reported" }),
    row("odg:3", "commissione", [b], {
      relations: ["seduta:456"],
      sessionEvidence: "agenda",
    }),
  ]);
  const x = profile(data),
    y = profile(data, b);
  assert.equal(x.records.length, 4);
  assert.equal(x.discussions, 1);
  assert.equal(y.discussions, 0);
  assert.equal(x.sessions, 1);
  assert.equal(y.sessions, 2);
  assert.equal(x.totals.attention, 2);
  assert.equal(x.attentionShare, 25);
  assert.equal(y.attentionShare, 75);
  assert.equal(profile(data, a, "tipo=commissione").attention, 0);
});

test("separates civic demand, night surveys, monitoring, promises and delivery from administrative attention", () => {
  const data = index([
    row("segnalazione:1", "segnalazione", [a]),
    row("segnalazione:notte:1", "segnalazione", [a]),
    row("monitoraggio:1", "monitoraggio", [a]),
    row("proposta:1", "proposta", [a, b]),
    row("programma:1", "programma", [a]),
    row("contratto:1", "contratto", [a], { phase: "realizzato" }),
    row("contratto:2", "contratto", [a], { phase: "finanziato" }),
    row("progetto:1", "progetto", [a], { phase: "realizzato" }),
    row("determina:1", "determina", [a], {
      placeEvidence: { [a]: { source, method: "CIG", via: "contratto:1" } },
    }),
    row("delibera:generale", "delibera", [], { geoScope: "comunale" }),
  ]);
  const x = profile(data);
  assert.equal(x.attention, 0);
  assert.equal(x.attentionShare, null);
  assert.equal(x.requests, 2);
  assert.equal(x.reports, 3);
  assert.equal(x.commitments, 1);
  assert.equal(x.delivered, 1);
  assert.equal(x.demandShare, 75);
  assert.equal(x.demandGap, null);
  assert.equal(x.linked, 1);
  assert.equal(x.records.filter((r) => inGroup(r, "richieste")).length, 2);
});

test("retains query criteria for the whole cohort and removes only the selected place, without mutating the URL", () => {
  const data = index([
    row("act", "determina", [a], {
      title: "Città",
      aliases: ["ref:1"],
      phase: "deliberato",
    }),
    row("other", "determina", [b], {
      title: "Città",
      relations: ["ref:1"],
      phase: "deliberato",
    }),
    row("previous", "determina", [a], { date: "2025-04-04" }),
    row("undated", "determina", [a], { date: null }),
    row("mention", "determina", [a]),
    row("school", "atto", [b], { themes: [] }),
  ]);
  const filters = new URLSearchParams(
    "luogo=loc:a&anno=2026&mese=2026-04&tipo=determina&fase=deliberato&argomento=viabilita&ambito=diretto&rif=ref:1&q=citta",
  );
  const [x, y] = territoryComparison(data, filters, "localita");
  assert.deepEqual(
    x.records.map((r) => r.id),
    ["act"],
  );
  assert.deepEqual(
    y.records.map((r) => r.id),
    ["other"],
  );
  assert.equal(x.attentionShare, 50);
  assert.equal(filters.get("luogo"), a);
  assert.deepEqual(
    profile(data, a, "anno=nd").records.map((r) => r.id),
    ["undated"],
  );
  assert.equal(profile(data, a, "anno=2040").attentionShare, null);
});

test("shares use fractional weights by level and express gaps in percentage points on matched denominators", () => {
  const data = census(
    [
      ...entries("determina", 4, a),
      row("multi", "atto", [a, c, d]),
      row("one", "delibera", [b]),
      ...entries("proposta", 5, b),
    ],
    { [a]: 200, [b]: 800, [c]: 0, [d]: null },
  );
  const [x, y, z, unknown] = territoryComparison(data, noFilters, "localita");
  assert.equal(x.totals.attention, 6);
  assert.equal(x.totals.population, 1000);
  assert.equal(x.totals.withPopulation, 2);
  close(x.totals.comparableAttention, 5 + 1 / 3);
  assert.equal(x.attention, 5);
  close(x.weightedAttention, 4 + 1 / 3);
  close(x.attentionShare, (100 * (4 + 1 / 3)) / 6);
  close(x.demandGap, (100 * (4 + 1 / 3)) / 6);
  close(x.comparableShare, 81.25);
  close(x.populationShare, 20);
  close(x.populationGap, 61.25);
  close(y.populationGap, -61.25);
  close(x.perThousand, (1000 * (4 + 1 / 3)) / 200);
  assert.equal(z.residents, 0);
  assert.equal(unknown.residents, null);
  for (const p of [z, unknown]) {
    close(p.weightedAttention, 1 / 3);
    assert.equal(p.populationShare, null);
    assert.equal(p.comparableShare, null);
    assert.equal(p.perThousand, null);
    assert.equal(p.populationGap, null);
  }
  close(
    [x, y, z, unknown].reduce((n, p) => n + p.demandGap!, 0),
    0,
  );
});

test("small cohorts retain raw shares and suppress volatile differences", () => {
  const compare = (acts: number, requests: number) =>
    profile(
      census(
        [...entries("atto", acts, a), ...entries("proposta", requests, b)],
        { [a]: 100, [b]: 100 },
      ),
    );
  const sparse = compare(4, 5);
  assert.equal(sparse.attentionShare, 100);
  assert.equal(sparse.demandGap, null);
  assert.equal(sparse.populationGap, null);
  assert.equal(sparse.perThousand, null);
  assert.equal(compare(5, 4).demandGap, null);
  assert.equal(compare(5, 5).demandGap, 100);
  assert.equal(compare(5, 5).populationGap, 50);
  const unpaired = profile(
    census(
      [
        ...entries("atto", 4, a),
        row("shared", "atto", [a, c]),
        ...entries("proposta", 5, b),
      ],
      { [a]: 100, [b]: 100, [c]: null },
    ),
  );
  assert.equal(unpaired.demandGap, 90);
  assert.equal(unpaired.populationGap, null);
  assert.equal(unpaired.perThousand, null);
  const isolated = profile(
    census([...entries("atto", 5, a), ...entries("proposta", 5, a)], {
      [a]: 120,
    }),
  );
  assert.equal(isolated.demandGap, null);
  assert.equal(isolated.populationGap, null);
});

test("the five-unit guard tolerates floating point noise, and the per-thousand floor is 100 residents", () => {
  assert(comparableBase(5 - 1e-8));
  assert(comparableBase(5 + 1e-8));
  assert(!comparableBase(5 - 2e-8));
  const counts = {
    [a]: 99,
    [b]: 100,
    [c]: 101,
    [d]: 100,
    "loc:e": 100,
    "loc:f": 100,
  };
  const data = census(entries("atto", 5, ...Object.keys(counts)), counts);
  const [x, y] = territoryComparison(data, noFilters, "localita");
  close(x.totals.comparableAttention, 5);
  close(x.populationGap, 100 / 6 - 99 / 6);
  assert.equal(x.perThousand, null);
  close(y.perThousand, (1000 * (5 / 6)) / 100);
});

test("missing population data or no matching activity cannot produce an apparent tie", () => {
  const x = profile(
    index([...entries("atto", 5, a), ...entries("proposta", 5, b)]),
  );
  assert.equal(x.populationShare, null);
  assert.equal(x.populationGap, null);
  assert.equal(x.perThousand, null);
  const absent = profile(
    census([...entries("atto", 5, b), ...entries("proposta", 5, b)], {
      [a]: 200,
      [b]: 100,
    }),
  );
  assert.equal(absent.demandGap, null);
  assert.equal(absent.attentionShare, 0);
  assert.equal(absent.demandShare, 0);
  const empty = profile(census([], { [a]: 200, [b]: 100 }));
  assert.equal(empty.perThousand, null);
  assert.equal(empty.attentionShare, null);
  assert.equal(empty.comparableShare, null);
  assert.equal(empty.populationGap, null);
});

function project(
  cup: string,
  funded: number,
  paid?: number,
  asOf = "2026-06-30",
) {
  return row("progetto:" + cup, "progetto", [a, b], {
    funding: { cup, funded, paid, source, asOf },
  });
}
test("a multi-site project retains its whole budget in each profile, once per CUP, without adding contracts", () => {
  const first = project("A12B12345678901", 100.1, 0);
  const other = project("A12B12345678902", 200.2);
  const wrongId = { ...first, id: "progetto:errato" };
  const contract = { ...first, id: "contratto:1", kind: "contratto" as const };
  const totals = projectTotals([first, { ...first }, other, wrongId, contract]);
  assert.equal(totals.funded, 300.3);
  assert.equal(totals.paidCount, 1);
  assert.equal(totals.paid, 0);
  assert.equal(totals.projects.length, 2);
  const data = index([first, other, contract]);
  for (const x of territoryComparison(data, noFilters, "localita")) {
    assert.equal(x.funded, 300.3);
    assert.equal(x.paid, 0);
    assert.equal(x.projects.length, 2);
  }
});

test("no paid amount is not a zero and different reporting dates are not summed", () => {
  const first = project("A12B12345678901", 125.5);
  const next = project("A12B12345678902", 100.1, 2.1, "2026-09-30");
  assert.equal(projectTotals([]).funded, null);
  assert.equal(projectTotals([first]).paid, null);
  assert.equal(projectTotals([next]).paid, 2.1);
  const mixed = projectTotals([first, next]);
  assert.equal(mixed.asOf, null);
  assert.equal(mixed.paid, null);
  assert.equal(mixed.funded, null);
});

test("the activity chart distinguishes meetings from items, excludes notices, groups missing dates separately", () => {
  const agenda = {
    sessionEvidence: "agenda" as const,
    relations: ["seduta:123"],
  };
  const data = [
    row("consiglio:1", "consiglio", [a], agenda),
    row("consiglio:2", "consiglio", [a], agenda),
    row("convocazione:1", "commissione", [a], { sessionEvidence: "notice" }),
    row("proposta:1", "proposta", [a], { date: "2026-03-01" }),
    row("segnalazione:1", "segnalazione", [a], { date: null }),
  ];
  assert.deepEqual(activitySeries(data, false), [
    { period: "2026", attention: 1, requests: 1 },
    { period: "nd", attention: 0, requests: 1 },
  ]);
  assert.deepEqual(activitySeries(data.slice(0, 4), true), [
    { period: "2026-03", attention: 0, requests: 1 },
    { period: "2026-04", attention: 1, requests: 0 },
  ]);
});
test("rejects income without a matching project, public source or valid reporting date", () => {
  const cup = "C34H22000300006";
  const data = {
    id: "progetto:" + cup,
    kind: "progetto" as const,
    title: "Progetto",
    href: "/pnrr",
    sources: [source],
  };
  const funding = { cup, source, funded: 32, paid: 0, asOf: "2026-06-13" };
  assert.equal(
    buildCivicIndex([{ ...data, funding }], "test").records[0].funding?.paid,
    0,
  );
  for (const invalid of [
    { cup: "C34H22000300007" },
    { source: { ...source, url: "javascript:0" } },
    { paid: 33 },
    { funded: 0 },
    { asOf: "2026-02-29" },
  ])
    assert.throws(
      () =>
        buildCivicIndex(
          [{ ...data, funding: { ...funding, ...invalid } }],
          "test",
        ),
      /Invalid funding/,
    );
});

test("zones divide a record by the share of each place, «a Nicastro» by residents", () => {
  const zone = (id: string) => ({ ...place("zona:" + id, "zona"), label: id });
  const data: CivicIndex = {
    ...index(
      [
        ...["a", "b", "c", "d"].map((id) => row(id, "delibera", ["anncsu:1"])),
        row("e", "delibera", ["area:x", "quartiere:nicastro"]),
        row("f", "delibera", ["quartiere:nicastro"]),
      ],
      [place("anncsu:1", "strada"), place("area:x", "microarea"), place("quartiere:nicastro", "quartiere")],
    ),
    zones: {
      places: { "zona:uno": zone("uno"), "zona:due": zone("due"), "zona:tre": zone("tre") },
      population: { "zona:uno": area(1000), "zona:due": area(1000), "zona:tre": area(200) },
      links: { "anncsu:1": [["zona:uno", 0.75], ["zona:due", 0.25]], "area:x": [["zona:due", 1]], "quartiere:nicastro": [["zona:uno", 0.5], ["zona:due", 0.5]] },
      towns: { "quartiere:nicastro": "A" },
    },
  };
  assert.equal(territoryLevel(data.zones!.places["zona:uno"]), "zone");
  const [uno, due, tre] = territoryComparison(data, noFilters, "zone");
  // «Area X, Nicastro» is area X. «Nicastro» alone is half and half.
  close(uno.weightedAttention, 3.5);
  close(due.weightedAttention, 2.5);
  close(tre.weightedAttention, 0);
  // The register shows the whole record in every zone it touches.
  assert.deepEqual([uno, due, tre].map((p) => p.attention), [5, 6, 0]);
  assert.equal(uno.totals.attention, 6);
  close(uno.perThousand, 3.5);
  assert.equal(tre.perThousand, null, "under 300 residents a rate says nothing");
  assert.equal(filterAtlas(data, new URLSearchParams({ luogo: "zona:due" })).length, 6);
  assert.equal(recordsForPlace(data, "zona:uno").length, 5);
  assert.equal(territoryProfile(data, noFilters, "zona:due").residents, 1000);
  // A debate that names again a place of the agenda moves nothing.
  const meeting = (id: string, places: string[], sessionEvidence: "agenda" | "discussion") =>
    row(id, "consiglio", places, { relations: ["seduta:9"], sessionEvidence });
  const agenda = [meeting("odg:1", ["anncsu:1"], "agenda"), meeting("odg:2", ["area:x"], "agenda")];
  const weights = (records: CivicRecord[]) =>
    territoryComparison({ ...data, records }, noFilters, "zone").map((p) => p.weightedAttention);
  assert.deepEqual(weights([...agenda, meeting("discussione:1", ["area:x"], "discussion")]), weights(agenda));
  assert.deepEqual(weights(agenda), [0.375, 0.625, 0]);
  // Zones are a unit, not a place of the register.
  assert.equal(entity(data, "zona:uno")?.label, "uno");
  assert.equal(entity(data, "zona:nessuna"), undefined);
});
