import assert from "node:assert/strict";
import test from "node:test";
import { modelCoverage } from "./model-coverage";
import { connectAtlas, auditConnections, type Sources } from "./connections";
import { buildCivicIndex } from "./index";
import { civicGraph, ref } from "./jsonld";
import { recordLinks } from "./query";
import type { CivicInput } from "./types";

const url = "https://example.org/fonte";
const row = (
  id: string,
  kind: CivicInput["kind"],
  relations: string[] = [],
  extra: Partial<CivicInput> = {},
): CivicInput => ({
  id,
  kind,
  title: "Lavori a Sambiase",
  relations,
  href: "/temi",
  sources: [{ label: "Fonte", url }],
  ...extra,
});
function fixture(input: CivicInput[], patch: Partial<Sources> = {}) {
  const data = buildCivicIndex(input, "test");
  const base = civicGraph(data);
  const sources: Sources = {
    register: { "@context": base["@context"], "@graph": [] },
    sessions: [],
    events: [],
    threads: [],
    cards: [],
    awards: [],
    acts: [],
    ...patch,
  };
  const make = () => connectAtlas(base, data, sources);
  return { data, base, sources, make };
}
type Node = Sources["register"]["@graph"][number];
const byId = (nodes: Node[], key: string) =>
  nodes.find((n) => n["@id"] === key)!;
const record = (key: string) => ref(key)["@id"];
const cig = "B123456789",
  cup = "C12D12345678901";
const contract = "contratto:" + cig,
  project = "progetto:" + cup;
const card = {
  source: url,
  acquiredAt: "2026-01-02T00:00:00Z",
  cig,
  cups: [cup],
  status: "linked",
};

test("one identity per IRI and bidirectional references despite aliases or a repeated source", () => {
  const { make, base, data, sources } = fixture([
    row("delibera:a", "delibera", [project, "progetto:pnrr:1"], {
      aliases: ["albo:albo-2026-42"],
    }),
    row(project, "progetto", [], { aliases: ["progetto:pnrr:1"] }),
    row("programma:1", "programma", ["albo:albo-2026-42"]),
    row("delibera:b", "delibera", ["progetto:pnrr:1"]),
  ]);
  sources.register["@graph"].push(
    {
      "@id": record(project),
      "@type": "lt:PublicProject",
      "dct:identifier": cup,
      "prov:wasDerivedFrom": [{ "@id": "/registro" }],
    },
    {
      "@id": "/albo/albo-2026-42",
      "@type": "lt:PublicationEvent",
      "dct:identifier": "albo:2026/42",
    },
  );
  const before = JSON.stringify({ data, base, sources });
  const result = make();
  const nodes = result.graph["@graph"];
  assert.equal(nodes.filter((n) => n["@id"] === record(project)).length, 1);
  assert.deepEqual(byId(nodes, record("delibera:a"))["dct:references"], [
    ref(project),
  ]);
  assert.deepEqual(byId(nodes, record("delibera:a"))["lt:actConcernsProject"], [
    ref(project),
  ]);
  assert.equal(
    (byId(nodes, record(project))["dct:isReferencedBy"] as unknown[]).length,
    2,
  );
  assert.equal(result.audit.publications, 1);
  assert.equal(result.audit.pending.length, 0);
  assert.equal(JSON.stringify({ data, base, sources }), before);
  assert.deepEqual(result, make());
  const links = recordLinks(data.records, "albo:albo-2026-42");
  const label = (id: string) =>
    links.get(data.records.find((r) => r.id === id)!);
  assert.equal(label("delibera:b"), "Stesso CUP · " + cup);
  assert.equal(label("programma:1"), "Cita la scheda selezionata");
  assert.equal(label(project), "Citata nella scheda selezionata");
  delete byId(nodes, record(project))["dct:isReferencedBy"];
  assert.throws(() => auditConnections(result.graph), /Missing inverse/);
  sources.register["@graph"][0]["dct:identifier"] = "altro";
  assert.throws(make, /Incompatible identity/);
});

test("a CIG requires a valid card or a checked page and never identifies a signed contract", () => {
  const act = "albo:albo-2026-42";
  const { make, sources } = fixture(
    [
      row(contract, "contratto", [project, act]),
      row(act, "determina"),
      row("intervento:piano:" + cup, "intervento", [project]),
    ],
    { cards: [card] },
  );
  const verified = make();
  assert.equal(verified.audit.references.resolved, 3);
  assert.equal(verified.audit.properties["lt:plannedForProject"], 1);
  assert.equal(verified.audit.types["lt:ProcurementContract"], undefined);
  assert.equal(
    byId(verified.graph["@graph"], record(project))["dct:identifier"],
    cup,
  );
  sources.cards = [{ ...card, status: "no-cup", cups: [] }];
  assert.equal(make().audit.references.pending, 2);
  sources.acts = [{ id: act, cig, cup, page: 3 }];
  assert.equal(make().audit.references.pending, 0);
  assert.match(JSON.stringify(make().graph), /schema:pagination":"3"/);
  sources.cards = [{ ...card, status: "conflict", cups: [] }];
  const rejected = make();
  assert.equal(rejected.audit.references.pending, 2);
  assert.equal(rejected.audit.types["lt:PublicProject"], undefined);
  assert.equal(rejected.audit.properties["lt:plannedForProject"], undefined);
  assert.equal(byId(rejected.graph["@graph"], record(project)), undefined);
  sources.cards = [card, card];
  assert.throws(make, /Duplicate validated card/);
});

test("a rejected link stays a mention even if the project exists independently", () => {
  const { make } = fixture(
    [row(contract, "contratto", [project]), row(project, "progetto")],
    { cards: [{ ...card, status: "conflict", cups: [] }] },
  );
  const { graph, audit } = make();
  assert.equal(audit.pending[0].reason, "conflict");
  assert.equal(
    byId(graph["@graph"], record(contract))["dct:references"],
    undefined,
  );
  assert.equal(
    byId(graph["@graph"], record(project))["dct:isReferencedBy"],
    undefined,
  );
});

test("agenda, later decision, notice, editorial account and thread keep separate roles", () => {
  const evidence = {
    noticeId: "albo-2026-88888",
    publicationNumber: "2026/32",
    review: "reviewed_against_official_attachment",
    source: url,
  };
  const { make, sources } = fixture(
    [
      row(
        "seduta:one:odg:1",
        "consiglio",
        ["seduta:one", "albo:" + evidence.noticeId],
        { sessionEvidence: "agenda" },
      ),
      row("seduta:three:ricostruzione:1", "consiglio", ["seduta:three"], {
        sessionEvidence: "reported",
      }),
      row("delibera:x", "delibera", ["seduta:two"]),
      row("proposta:x", "proposta", ["filone:tema", "protocollo:2026:45"]),
    ],
    {
      sessions: [
        { id: "one", kind: "council", title: "Consiglio", evidence },
        {
          id: "two",
          kind: "council",
          title: "Consiglio",
          evidence: {
            ...evidence,
            review: "reviewed_against_official_decisions",
          },
        },
        { id: "three", kind: "council", title: "Ricostruzione" },
      ],
      threads: [
        { proposal: "x", id: "tema", label: "Un tema" },
        { proposal: "excluded", id: "invisibile", label: "Escluso" },
      ],
    },
  );
  sources.register["@graph"].push(
    {
      "@id": "/albo/albo-2026-32",
      "@type": "lt:PublicationEvent",
      "lt:hasPublicationType": {
        "@id": "/data/albo-registro.jsonld#tipo-convocazione-consiglio",
      },
    },
    {
      "@id": "/data/albo-registro.jsonld#tipo-convocazione-consiglio",
      "@type": "lt:TaxonomyConcept",
    },
  );
  const { graph, audit } = make();
  const nodes = graph["@graph"];
  assert.equal(audit.types["lt:InstitutionalSession"], 2);
  assert.equal(audit.threads, 1);
  assert.equal(audit.properties["lt:hasAgendaItem"], 1);
  assert.equal(audit.properties["lt:hasThreadProposal"], 1);
  assert.equal(audit.notices, 1);
  assert.equal(audit.references.pending, 1);
  assert.equal(
    byId(nodes, "/convocazioni/three")["@type"],
    "schema:Collection",
  );
  assert.equal(byId(nodes, "/convocazioni/three")["dct:hasPart"], undefined);
  assert.deepEqual(byId(nodes, "/convocazioni/one")["lt:isAnnouncedBy"], [
    { "@id": "/albo/albo-2026-32" },
  ]);
  assert.equal(byId(nodes, "/convocazioni/two")["lt:isAnnouncedBy"], undefined);
  assert.deepEqual(byId(nodes, "/convocazioni/two")["lt:hasSessionDecision"], [
    ref("delibera:x"),
  ]);
  assert.deepEqual(byId(nodes, record("filone:tema"))["dct:hasPart"], [
    ref("proposta:x"),
  ]);
  assert.equal(byId(nodes, record("protocollo:2026:45")), undefined);
  assert.ok(!JSON.stringify(graph).includes("invisibile"));
});

test("geography inherited through a code is never exported as a direct mention", () => {
  const { make } = fixture(
    [
      row(project, "progetto"),
      row(contract, "contratto", [project], { title: "Gara" }),
    ],
    { cards: [card] },
  );
  const { graph } = make();
  const procedure = byId(graph["@graph"], record(contract));
  assert.deepEqual(procedure["schema:mentions"], []);
  assert.equal(procedure["lt:contractRefersToPlace"], undefined);
  assert.equal(
    (
      byId(graph["@graph"], record(project))[
        "lt:projectRefersToPlace"
      ] as unknown[]
    ).length,
    1,
  );
});

test("model coverage checks both directions, types, nested evidence and cardinality", () => {
  const model = {
    semanticProfile: { version: "test" },
    concepts: [
      { id: "session", label: "Seduta", rdfClass: "lt:InstitutionalSession" },
      { id: "item", label: "Voce", rdfClass: "lt:SessionItem" },
      { id: "proof", label: "Prova", rdfClass: "lt:LocationEvidence" },
    ],
    relationships: [
      {
        source: "session",
        target: "item",
        rdfProperty: "lt:hasAgendaItem",
        label: "Voci",
        cardinality: "1:N",
      },
    ],
  };
  const node = {
    "@id": "a",
    "@type": "lt:InstitutionalSession",
    "lt:hasAgendaItem": { "@id": "b" },
  };
  const item = {
    "@id": "b",
    "@type": "lt:SessionItem",
    "schema:hasPart": [{ "@type": "lt:LocationEvidence" }],
  };
  const check = (...records: Node[]) =>
    modelCoverage({ "@graph": records }, model);
  assert.equal(check(node, item).populatedClasses, 3);
  assert.equal(check(node, item).relations[0].assertions, 1);
  assert.throws(() => check(node), /Invalid target/);
  assert.throws(
    () => check(node, { ...item, "@type": "lt:InstitutionalSession" }),
    /Invalid target/,
  );
  assert.throws(
    () => check({ ...node, "@type": "lt:SessionItem" }, item),
    /Invalid source/,
  );
  assert.throws(
    () => check(node, item, { ...node, "@id": "c" }),
    /Multiple sources/,
  );
  model.relationships[0].cardinality = "N:1";
  assert.throws(
    () =>
      check(
        { ...node, "lt:hasAgendaItem": [{ "@id": "b" }, { "@id": "d" }] },
        item,
        { ...item, "@id": "d" },
      ),
    /Multiple targets/,
  );
});

test("a missing or contradictory CIG source cannot confirm a known CUP", () => {
  const act = "albo:albo-2026-7";
  const { make, sources } = fixture([
    row(contract, "contratto", [project, act]),
    row(project, "progetto"),
    row(act, "determina"),
  ]);
  assert.equal(make().audit.references.pending, 1);
  sources.cards = [card];
  sources.acts = [{ id: act, cig, cup: "C11D12345678901", page: 1 }];
  assert.equal(make().audit.references.pending, 1);
  assert.equal(make().audit.pending[0].reason, "conflict");
});

test("an event retains its category without turning an area into its venue", () => {
  const { data, sources } = fixture([row("segnalazione:a", "segnalazione")]);
  const place = data.records[0].placeIds[0];
  const event = {
    id: "a",
    title: "Incontro",
    start: "2026-12-30",
    category: "Incontri",
    sources: [url],
  };
  sources.events = [event];
  const href = "/vivere-lamezia?evento=a";
  data.archiveIndex = {
    coverage: {},
    references: [
      {
        archive: "eventi",
        id: "a",
        title: event.title,
        href,
        source: url,
        links: [{ id: place, method: "zona" }],
      },
    ],
  };
  const make = () => connectAtlas(civicGraph(data), data, sources);
  assert.equal(make().audit.properties["lt:hasEventCategory"], 1);
  assert.equal(make().audit.properties["lt:takesPlaceIn"], undefined);
  assert.equal(make().audit.properties["lt:reportRefersToPlace"], 1);
  sources.events = [{ ...event, status: "cancelled" }];
  assert.throws(make, /Inconsistent appointment/);
});

test("links two notices with a fully qualified decision without merging their source IRIs", () => {
  const date = "2026-07-14";
  const { make, sources } = fixture([
    row("delibera:a", "delibera", [], {
      date,
      aliases: ["albo:albo-2026-3", "delibera:giunta:2026:177"],
    }),
    row("albo:albo-2026-4", "atto", [], { date }),
  ]);
  const path = (n: number) => "/albo/albo-2026-" + n;
  const office = "/data/albo-registro.jsonld#ufficio-urbanistica";
  sources.register["@graph"].push({
    "@id": office,
    "@type": "lt:TaxonomyConcept",
  });
  for (const kind of ["ordinanza", "delibera-giunta"]) {
    const type = "/data/albo-registro.jsonld#tipo-" + kind;
    sources.register["@graph"].push({
      "@id": type,
      "@type": "lt:TaxonomyConcept",
    });
    for (const n of kind === "ordinanza" ? [1, 2, 4] : [3]) {
      const key = n === 4 ? "ufficio-non-indicato" : "urbanistica";
      sources.register["@graph"].push(
        {
          "@id": path(n),
          "@type": "lt:PublicationEvent",
          "lt:hasPublicationType": { "@id": type },
          "lt:publishesAdministrativeDecision": { "@id": path(n) + "#atto" },
        },
        {
          "@id": path(n) + "#atto",
          "@type": "lt:AdministrativeDecision",
          "dct:date": date,
          "dct:identifier": [
            "comune-lamezia-terme",
            kind,
            key,
            "177",
            date,
          ].join(":"),
          ...(n === 4 ? {} : { "dct:creator": { "@id": office } }),
        },
      );
    }
  }
  const { graph, audit } = make();
  assert.equal(audit.actLinks.decisions, 1);
  assert.equal(audit.actLinks.descriptions, 1);
  assert.deepEqual(
    audit.actLinks.repeated.map((g) => g.publications),
    [[path(1), path(2)]],
  );
  assert.deepEqual(byId(graph["@graph"], path(1) + "#atto")["dct:relation"], [
    { "@id": path(2) + "#atto" },
  ]);
  assert.deepEqual(byId(graph["@graph"], path(3) + "#atto")["dct:relation"], [
    ref("delibera:a"),
  ]);
  assert.equal(
    byId(graph["@graph"], path(4) + "#atto")["dct:relation"],
    undefined,
  );
  byId(sources.register["@graph"], path(3) + "#atto")["dct:date"] =
    "2026-07-15";
  assert.equal(make().audit.actLinks.decisions, 0);
  delete byId(sources.register["@graph"], path(1) + "#atto")["dct:creator"];
  assert.equal(make().audit.actLinks.repeated.length, 0);
});

test("conflicting determination removes both imported directions and only the rejected provenance", () => {
  const otherCig = "B987654321",
    other = "contratto:" + otherCig,
    act = "albo:albo-2026-7";
  const { make, sources } = fixture(
    [row(contract, "contratto", [project, act]), row(act, "determina")],
    {
      cards: [card, { ...card, cig: otherCig }],
      acts: [{ id: act, cig, cup: "C11D12345678901", page: 1 }],
    },
  );
  const imported = (key: string, code: string) => ({
    ...ref(key),
    "@type": "lt:PublicProcurementRecord",
    "dct:identifier": code,
    "dct:relation": [ref(project)],
  });
  const register = sources.register["@graph"];
  register.push(imported(contract, cig), imported(other, otherCig), {
    ...ref(project),
    "@type": "lt:PublicProject",
    "dct:identifier": cup,
    "dct:relation": [ref(contract), ref(other)],
    "prov:wasDerivedFrom": [ref(contract), ref(other)],
  });
  const before = JSON.stringify(sources);
  const { graph, audit } = make();
  assert.equal(audit.pending[0].reason, "conflict");
  assert.deepEqual(byId(graph["@graph"], record(contract))["dct:relation"], [
    ref(act),
  ]);
  const p = byId(graph["@graph"], record(project));
  assert.deepEqual(p["dct:relation"], [ref(other)]);
  assert.deepEqual(p["prov:wasDerivedFrom"], [ref(other)]);
  assert.deepEqual(byId(graph["@graph"], record(other))["dct:relation"], [
    ref(project),
  ]);
  assert.equal(JSON.stringify(sources), before);
  sources.cards[1].status = "conflict";
  assert.equal(byId(make().graph["@graph"], record(project)), undefined);
});
