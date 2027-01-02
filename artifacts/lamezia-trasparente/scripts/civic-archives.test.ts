import test from "node:test";
import assert from "node:assert/strict";
import { registeredPlaces } from "../../../lib/civic-atlas/src/geography";
import { buildPlaceGraph } from "../../../lib/civic-atlas/src/place-graph";
import { buildCivicIndex } from "../../../lib/civic-atlas/src/index";
import { addCadastralContexts } from "../../../lib/civic-atlas/src/street-areas";
import { archiveBuilder } from "../../../lib/civic-atlas/src/archive-places";
import { civicGraph } from "../../../lib/civic-atlas/src/jsonld";
import { civicArchives } from "./civic-archives";
import { calendar } from "../src/lib/civicCalendar";
import { events } from "../src/lib/vivere";
import { stops } from "../src/pages/busStops";
import { codedReferences } from "../src/lib/civicCodes";
import { filterAtlas, identity } from "../../../lib/civic-atlas/src/query";
import awards from "../src/data/generated/incarichimetroAwards.json";
import payments from "../src/data/generated/pnrrPagamenti.json";

const raw = Object.fromEntries([...registeredPlaces()].map((p) => [p.id, p]));
addCadastralContexts(raw);
const data = { ...buildCivicIndex([], "archives"), ...buildPlaceGraph(raw) };
test("preserves an independent area when the address is ambiguous and rejects unsafe references", () => {
  const { index, archive } = archiveBuilder(data.places);
  const visit = archive("a", "Archive");
  const item = {
    id: "1",
    title: "Appuntamento",
    href: "/vivere-lamezia",
    person: "excluded",
  };
  visit(item, (add, match) => {
    match("indirizzo", "Piazza Stocco");
    add("zona", "quartiere:nicastro");
    add("zona", "quartiere:nicastro");
  });
  assert.deepEqual(index.references[0].links, [
    { id: "quartiere:nicastro", method: "zona" },
  ]);
  assert.equal(index.coverage.a.ambiguous, 1);
  assert.ok(!JSON.stringify(index).includes("excluded"));
  assert.throws(() => visit(item, () => {}), /Duplicate/);
  visit({ ...item, id: "2", href: "javascript:void(0)" }, () => assert.fail());
  visit({ ...item, id: "3" }, (_, match) =>
    match("titolo", "residente a Nicastro"),
  );
  assert.equal(index.references.length, 1);
  assert.throws(
    () => visit({ ...item, id: "4" }, (add) => add("sede", "edificio:missing")),
    /Unknown place/,
  );
});
test("projects only public collections and separates polling sites from electoral streets", () => {
  const { coverage, references } = civicArchives(data);
  const rows = (key: string) => references.filter((r) => r.archive === key);
  assert.equal(
    coverage.eventi.examined,
    events.filter((e) => e.status !== "cancelled" && e.status !== "postponed")
      .length,
  );
  assert.equal(coverage.linee.linked, Object.keys(stops).length);
  assert.ok(
    rows("linee").every(
      (r) =>
        new URL(r.href, "https://lamezia-trasparente.pages.dev").searchParams.get(
          "vista",
        ) === "schema",
    ),
  );
  assert.equal(coverage.accesso.linked, 317);
  assert.deepEqual(
    rows("storie").map((r) => r.id),
    calendar.episodes.map((e) => e.id),
  );
  assert.deepEqual(
    rows("seggi")
      .map((r) => Number(r.id))
      .sort((a, b) => a - b),
    Array.from({ length: 78 }, (_, i) => i + 1),
  );
  assert.deepEqual(rows("seggi").find((r) => r.id === "78")?.links, [
    { id: "edificio:ospedale-giovanni-paolo-ii", method: "seggio" },
  ]);
  assert.equal(coverage.elezioni.linked, 0);
  assert.equal(coverage.gare.linked + coverage.pagamenti.linked, 0);
  assert.equal(data.records.length, 0);
  for (const r of references) {
    assert.ok(r.links.length > 0);
    assert.equal(new Set(r.links.map((l) => l.id)).size, r.links.length);
    for (const link of r.links) assert.ok(data.places[link.id]);
  }
  const graph = civicGraph({ ...data, archiveIndex: { coverage, references } })[
    "@graph"
  ];
  assert.equal(
    graph.filter((v) => v["@type"] === "lt:ArchiveReference").length,
    references.length,
  );
});

test("coded place links open the exact reconciled procurement record, not a generic archive", () => {
  const cig = awards.records[0].cig;
  const other = awards.records.find((r) => r.cig !== cig)!.cig;
  const third = awards.records.find((r) => r.cig !== cig && r.cig !== other)!.cig;
  const key = "contratto:" + cig;
  const location = "quartiere:nicastro";
  const source = "/contratti/fixture";
  const common = {
    title: "Riferimento pubblico di prova",
    href: source,
    sources: [{ label: "Fonte di prova", url: "https://example.org/atto" }],
    geoIds: [location],
  };
  const fixture = buildCivicIndex([
    { ...common, kind: "contratto", id: key },
    { ...common, kind: "contratto", id: "contratto:fixture", aliases: ["contratto:" + other] },
    { ...common, kind: "delibera", id: "delibera:fixture", aliases: ["contratto:" + third] },
  ], "codes");
  const { references, coverage } = codedReferences(fixture);
  assert.equal(coverage.gare.examined, new Set(awards.records.map((r) => r.cig)).size);
  assert.equal(coverage.gare.linked, 2);
  assert.equal(coverage.pagamenti.linked, 0);
  const rows = references.filter((r) => r.archive === "gare");
  assert.equal(rows.length, 2);
  for (const id of [cig, other]) {
    const chosen = fixture.records.find((r) => identity(r).includes("contratto:" + id));
    assert.equal(chosen?.kind, "contratto");
    const row = rows.find((r) => r.id === id)!;
    const target = new URL(row.href, "https://lamezia-trasparente.pages.dev");
    assert.equal(target.pathname, "/temi");
    assert.equal(target.searchParams.get("rif"), chosen?.id);
    assert.equal(row.source, source);
    assert.deepEqual(row.links, [{ id: location, method: "contratto" }]);
    assert.equal(filterAtlas(fixture, target.searchParams)[0], chosen);
  }
  assert.equal(rows.some((r) => r.id === third), false);
});


test("coded archive diagnostics partition omissions without changing any places or exposing record-level reasons", () => {
  const cigs = [...new Set(awards.records.map((r) => r.cig))].slice(0, 7);
  const cups = payments.projects.slice(0, 3).map((r) => r.cup);
  const source = { label: "Fonte di prova", url: "https://example.org/atto" };
  const base = { title: "Riferimento di prova", href: "/contratti/fixture", sources: [source] };
  const geoIds = ["quartiere:nicastro"];
  const contract = (i: number) => ({ ...base, kind: "contratto" as const, id: "contratto:" + cigs[i] });
  const project = (i: number) => ({ ...base, kind: "progetto" as const, id: "progetto:" + cups[i] });
  const fixture = buildCivicIndex([
    { ...contract(0), geoIds },
    contract(1),
    { ...contract(2), title: "Servizio di tesoreria" },
    { ...contract(3), citywide: true },
    { ...contract(4), noGeo: true },
    { ...contract(5), kind: "delibera" },
    { ...contract(6), geoIds },
    { ...project(0), geoIds, funding: { cup: cups[0], funded: 1000, asOf: "2026-01-01", source } },
    { ...project(1), geoIds },
    { ...project(2), citywide: true, funding: { cup: cups[2], funded: 1000, asOf: "2026-01-01", source } },
  ], "diagnostic");
  // Simulate an unsafe link in a stale client edition; the builder rejects it.
  fixture.records.find((r) => r.id === "contratto:" + cigs[6])!.href = "javascript:void(0)";
  const before = JSON.stringify(fixture);
  const { references, coverage } = codedReferences(fixture);
  assert.equal(coverage.gare.linked, 1);
  assert.deepEqual(coverage.gare.unlinked, {
    da_verificare: 1, generale: 1, comunale: 1, limitato: 1, tipo_diverso: 1,
    non_pubblicabile: 1, identita_assente: coverage.gare.examined - cigs.length,
  });
  assert.equal(coverage.pagamenti.linked, 1);
  assert.deepEqual(coverage.pagamenti.unlinked, {
    finanziamento: 1, comunale: 1, identita_assente: coverage.pagamenti.examined - cups.length,
  });
  for (const c of [coverage.gare, coverage.pagamenti])
    assert.equal(Object.values(c.unlinked!).reduce((a, b) => a + b, 0) + c.linked, c.examined);
  assert.deepEqual(references.map((r) => r.id), [cigs[0], cups[0]]);
  assert.equal(JSON.stringify(fixture), before);
  assert.doesNotMatch(JSON.stringify(coverage), /fixture|javascript|example.org/);
});
