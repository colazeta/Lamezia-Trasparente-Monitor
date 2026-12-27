import { strict as assert } from "node:assert";
import test from "node:test";
import {
  registeredPlaces,
  resolveGeography,
  resolveMentions,
} from "./geography";
import { buildPlaceGraph, checkLinks, isContainment } from "./place-graph";
import { addCadastralContexts } from "./street-areas";
import { articlePlaces, bodyCandidates } from "./article-places";
import { buildCivicIndex } from "./index";
import { civicGraph } from "./jsonld";
import { placeIdsForRecord } from "./query";

const raw = Object.fromEntries([...registeredPlaces()].map((p) => [p.id, p]));
addCadastralContexts(raw);
const graph = buildPlaceGraph(raw);
const { places, placeLinks } = graph;
test("unifies public spelling without losing source labels, IDs or homonyms", () => {
  const register = Object.values(places).filter((p) =>
    p.id.startsWith("anncsu:"),
  );
  assert.equal(register.length, 1320);
  for (const p of register) {
    assert.equal(p.sourceLabel, raw[p.id].label);
    assert.notEqual(p.label, p.label.toUpperCase());
    assert.doesNotMatch(p.label, /'/);
  }
  assert.equal(new Set(register.map((p) => p.label)).size, 1317);
  for (const label of [
    "Via della Vittoria",
    "Strada statale 18",
    "Viale della Libertà",
    "Via XX Settembre",
    "Via Gabriele D’Annunzio",
    "Via Giuseppe Di Vittorio",
  ]) {
    assert.ok(
      register.some((p) => p.label === label),
      label,
    );
  }
  for (const p of Object.values(places).filter(
    (p) => p.nameSource || /^(SP|SS) /.test(p.sourceLabel ?? ""),
  )) {
    assert.deepEqual(
      resolveGeography(p.label).map((m) => m.id),
      [p.id],
      p.label,
    );
    assert.deepEqual(
      resolveGeography(p.sourceLabel!).map((m) => m.id),
      [p.id],
      p.sourceLabel,
    );
  }
  for (const name of ["Piazza Stocco", "Via Calia", "Contrada Annunziata"]) {
    const { matches, ambiguous } = resolveMentions(name);
    assert.equal(matches.length, 0, name);
    assert.equal(ambiguous[0].length, 2);
  }
});
test("distinguishes historic, statistical, street, school and cadastral scopes", () => {
  const links = (id: string) => placeLinks.filter((e) => e.from === id);
  assert.equal(
    links("quartiere:san-teodoro").find((e) => e.type === "historic")?.to,
    "quartiere:nicastro",
  );
  assert.equal(links("quartiere:patelli")[0].to, "quartiere:sambiase");
  assert.equal(links("foglio:C-9_Z")[0].to, "catasto:C");
  assert.equal(links("foglio:A-24C")[0].to, "catasto:A");
  assert.equal(links("edificio:palazzo-citta")[0].type, "address");
  assert.equal(places["edificio:palazzo-citta"].parentId, undefined);
  assert.equal(places["quartiere:nicastro"].contextId, "loc:07916010008");
  for (const [type, count] of [
    ["census", 218],
    ["sheet", 237],
    ["historic", 8],
    ["directory", 13],
    ["districtContext", 4],
    ["districtService", 4],
    ["disputedDistrict", 4],
    ["parkAccess", 1],
    ["streetGroup", 10],
    ["address", 59],
    ["housedIn", 5],
    ["formerName", 2],
  ] as const)
    assert.equal(placeLinks.filter((e) => e.type === type).length, count);
  for (const p of Object.values(places)) {
    if (p.kind === "quartiere")
      assert.ok(
        links(p.id).some(
          (e) => e.type === "directory" || isContainment(e.type),
        ),
      );
    if (p.parentId) assert.notEqual(places[p.parentId].kind, "strada");
  }
  assert.equal(links("edificio:media-fiorentino")[0].to, "quartiere:sambiase");
  assert.equal(links("edificio:scuola-nicotera")[0].to, "anncsu:1245010");
  const edge = placeLinks.find((e) => e.type === "historic")!;
  assert.throws(() => checkLinks(places, [edge, edge]), /Invalid/);
  assert.throws(
    () => checkLinks(places, [edge, { ...edge, from: edge.to, to: edge.from }]),
    /cycle/,
  );
  assert.throws(
    () => checkLinks(places, [{ ...edge, to: "quartiere:ignoto" }]),
    /Invalid/,
  );
  assert.throws(
    () => checkLinks(places, [{ ...edge, to: "anncsu:1245923" }]),
    /container/,
  );
});
test("connects every place to the municipality without claiming membership", () => {
  const documented = "anncsu:1245010";
  const linked = buildPlaceGraph(raw, new Set([documented])).placeLinks;
  const next = new Map<string, string[]>();
  for (const e of [...linked, { from: documented, to: "comune:079160" }])
    next.set(e.from, [...(next.get(e.from) ?? []), e.to]);
  for (const id of Object.keys(places)) {
    const seen = new Set([id]);
    for (const current of seen)
      for (const to of next.get(current) ?? []) seen.add(to);
    assert.ok(seen.has("comune:079160"), "Isolated place " + id);
  }
  assert.ok(!linked.some((e) => e.from === documented));
  for (const e of placeLinks)
    if (e.type === "register" || e.type === "gazetteer") {
      assert.equal(e.type === "register", e.from.startsWith("anncsu:"));
      assert.ok(!isContainment(e.type));
      assert.equal(placeLinks.filter((x) => x.from === e.from).length, 1);
    }
});
test("reconciles all legacy analytical paths, no extra attention through the graph", () => {
  const base = buildCivicIndex(
    [
      {
        kind: "atto",
        id: "atto:1",
        title: "Palazzo di Città",
        href: "/test",
        sources: [{ url: "https://example.org", label: "Comune" }],
      },
    ],
    "fixture",
  );
  for (const id of Object.keys(raw)) {
    const row = { ...base.records[0], placeIds: [id] };
    assert.deepEqual(
      placeIdsForRecord({ ...base, ...graph }, row),
      placeIdsForRecord({ ...base, places: raw }, row),
      id,
    );
  }
  const row = { ...base.records[0], placeIds: ["quartiere:timpone"] };
  assert.deepEqual(placeIdsForRecord({ ...base, ...graph }, row), [
    "quartiere:timpone",
  ]);
});
test("reviewed headlines are deduplicated and never inherited from a meeting or private address", () => {
  const article = {
    url: "https://example.org/report",
    title: "Timpone e via Trento",
    publisher: "Giornale",
    publishedAt: null,
    reviewedAt: "2026-12-01",
  };
  function session(id: string, title: string, url = article.url) {
    return { id, contextResearch: { articles: [{ ...article, title, url }] } };
  }
  const refs = articlePlaces(
    [
      session("a", article.title),
      session("b", article.title),
      session("c", "Piazza Stocco", article.url + "2"),
      session("d", "Residente in via Trento", article.url + "3"),
      session("e", "Via Roma", "javascript:alert(1)"),
      {
        ...session("demo", "Via Roma", article.url + "4"),
        isDemoFixture: true,
      },
    ],
    places,
  );
  assert.deepEqual(refs.coverage, {
    reviewed: 3,
    linked: 1,
    withHeadline: 1,
    withBody: 0,
    staleReviews: 0,
    ambiguous: 1,
    conflictingTitles: 0,
    mentions: 2,
  });
  assert.deepEqual(refs.articles[0].sessions, ["a", "b"]);
  assert.equal(
    articlePlaces(
      [session("a", "Via Trento"), session("b", "Via Roma")],
      places,
    ).articles.length,
    0,
  );
  const rdf = civicGraph({
    ...buildCivicIndex([], "fixture"),
    ...graph,
    articleIndex: refs,
  });
  const nodes = JSON.parse(JSON.stringify(rdf))["@graph"] as Record<
    string,
    unknown
  >[];
  const byId = new Map(nodes.map((n) => [n["@id"], n]));
  const iri = (id: string) => "/temi?luogo=" + encodeURIComponent(id);
  for (const id of Object.keys(places))
    assert.ok(
      (byId.get(iri(id))?.["@type"] as string[]).length > 1,
      "Place without a specific type " + id,
    );
  for (const edge of placeLinks) {
    if (!isContainment(edge.type)) continue;
    assert.ok(
      (byId.get(iri(edge.from))!["dct:isPartOf"] as { "@id": string }[]).some(
        (e) => e["@id"] === iri(edge.to),
      ),
    );
    assert.ok(
      (byId.get(iri(edge.to))!["dct:hasPart"] as { "@id": string }[]).some(
        (e) => e["@id"] === iri(edge.from),
      ),
    );
  }
  assert.deepEqual(
    byId.get(iri("edificio:palazzo-citta"))!["dct:isPartOf"],
    [],
  );
  assert.deepEqual(
    byId.get(iri("quartiere:timpone"))!["lt:mentionedInHeadline"],
    [{ "@id": article.url }],
  );
  assert.deepEqual(
    byId.get(iri("quartiere:nicastro"))!["lt:mentionedInHeadline"],
    [],
  );
});

test("requires a qualifier for ambiguous rioni and recognises their common variants", () => {
  const ids = (text: string) => resolveGeography(text).map((p) => p.id);
  assert.deepEqual(ids("Quartiere di Santa Lucia e rione di Patelli"), [
    "quartiere:santa-lucia",
    "quartiere:patelli",
  ]);
  assert.deepEqual(ids("Rione di Terravecchia"), ["anncsu:1245962"]);
  assert.deepEqual(ids("Parrocchia di Santa Lucia e famiglia Caruso"), []);
});

test("numbered lanes preserve both spellings without assigning the group's service zone", () => {
  for (const id of [
    "anncsu:1245526",
    "anncsu:1245530",
    "anncsu:1245557",
    "anncsu:1245925",
  ]) {
    assert.match(places[id].label, / di via /);
    for (const text of [places[id].label, places[id].sourceLabel!])
      assert.deepEqual(
        resolveGeography(text).map((p) => p.id),
        [id],
      );
  }
  for (const e of placeLinks.filter((e) =>
    [
      "streetGroup",
      "districtContext",
      "districtService",
      "disputedDistrict",
      "parkAccess",
    ].includes(e.type),
  )) {
    assert.equal(isContainment(e.type), false);
    if (e.type !== "streetGroup")
      assert.ok(
        placeLinks.some((l) => l.from === e.from && l.type === "directory"),
      );
  }
});

test("body suggestions are paragraph-local and contain no text", () => {
  const results = bodyCandidates([
    "Residente in via Trento",
    "Contatti via Trento",
    "Corso",
    "Numistrano",
    "Piazza Stocco e via Trento",
    "Lavori in corso Numistrano e corso Numistrano",
  ]);
  assert.deepEqual(
    results.map(({ id, paragraph }) => [id, paragraph]),
    [["anncsu:1245701", 6]],
  );
  assert.ok(!JSON.stringify(results).includes("Lavori"));
});

test("reviews follow the exact live article and separate both directions of the evidence", () => {
  const a = {
    title: "Rione Timpone",
    url: "https://example.org/storia",
    publisher: "Giornale",
    reviewedAt: "2026-12-10",
    publishedAt: null,
  };
  const session = { id: "test", contextResearch: { articles: [a] } };
  const review = {
    title: a.title,
    url: a.url,
    reviewedAt: "2026-12-19",
    placeIds: ["quartiere:timpone", "area:torrente-canne"],
  };
  const refs = articlePlaces([session, { ...session, id: "other" }], places, [
    review,
  ]);
  assert.equal(refs.coverage.withBody, 1);
  assert.equal(refs.coverage.mentions, 2);
  assert.deepEqual(refs.articles[0].sessions, ["test", "other"]);
  assert.deepEqual(
    refs.articles[0].mentions.map((m) => [m.headline, m.bodyReviewedAt]),
    [
      [true, review.reviewedAt],
      [false, review.reviewedAt],
    ],
  );
  const nodes = JSON.parse(
    JSON.stringify(
      civicGraph({
        ...buildCivicIndex([], "fixture"),
        ...graph,
        articleIndex: refs,
      }),
    ),
  )["@graph"] as Record<string, unknown>[];
  const byId = new Map(nodes.map((n) => [n["@id"], n]));
  const river = byId.get("/temi?luogo=area%3Atorrente-canne")!;
  assert.deepEqual(river["lt:mentionedInHeadline"], []);
  assert.deepEqual(river["lt:mentionedInBody"], [{ "@id": a.url }]);
  assert.equal((byId.get(a.url)!["lt:bodyEvidence"] as unknown[]).length, 2);
  assert.equal(
    (byId.get(a.url)!["lt:headlineEvidence"] as unknown[]).length,
    1,
  );
  const updated = {
    id: "update",
    contextResearch: { articles: [{ ...a, title: "Titolo nuovo" }] },
  };
  for (const list of [
    [],
    [updated],
    [updated, session],
    [{ ...session, isDemoFixture: true }],
  ]) {
    const changed = articlePlaces(list, places, [review]);
    assert.equal(changed.coverage.staleReviews, 1);
    assert.equal(changed.articles.length, 0);
  }
  assert.throws(
    () => articlePlaces([session], places, [review, review]),
    /Invalid body/,
  );
  assert.throws(
    () =>
      articlePlaces([session], places, [
        { ...review, placeIds: ["via:ignota"] },
      ]),
    /Unknown body/,
  );
});
