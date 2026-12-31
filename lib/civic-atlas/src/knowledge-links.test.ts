import assert from "node:assert/strict";
import test from "node:test";
import {
  connectKnowledge,
  pageKey,
  targets,
  type Knowledge,
  type Node,
} from "./knowledge-links";
import { relationExamples } from "./model-examples";

const url = "https://example.org/fonte";
const empty: Knowledge = {
  bodies: [], sittings: [], regulations: [], assets: [], sources: [], datasets: [],
  words: [], texts: [], traditions: [], lessons: [], products: [], related: [],
};
const bodies: Knowledge["bodies"] = [
  { slug: "consiglio-comunale", name: "Consiglio comunale", source: url },
  { slug: "giunta-comunale", name: "Giunta comunale", source: url },
  { slug: "quarta", name: "IV Commissione - Cultura", source: url, numeral: "IV" },
];
const node = (id: string, type: string | string[], more: object = {}): Node => ({
  "@id": id,
  "@type": type,
  "dct:identifier": id,
  "prov:wasDerivedFrom": [{ "@id": url }],
  ...more,
});
const session = (id: string) => node("/convocazioni/" + id, "lt:InstitutionalSession");
const decision = (id: string, date: string, identifier = id) =>
  node(id, "lt:AdministrativeDecision", { "dct:identifier": identifier, "dct:date": date });
const place = (id: string) => node("/temi?luogo=" + encodeURIComponent(id), "lt:PlaceIdentity");

function run(
  base: Node[],
  patch: Partial<Knowledge>,
  records: { decision: string; keys: string[] }[] = [],
) {
  const nodes = new Map(base.map((n) => [n["@id"], structuredClone(n)]));
  const get = (id: string) => {
    const n = nodes.get(id);
    if (!n) throw Error("Unknown graph endpoint " + id);
    return n;
  };
  const add = (n: Node) => {
    if (nodes.has(n["@id"])) throw Error("Duplicate graph IRI " + n["@id"]);
    nodes.set(n["@id"], n);
    return n;
  };
  const report = connectKnowledge({ nodes, add, get }, { ...empty, ...patch }, records);
  return { nodes, get, report };
}

test("una seduta congiunta non viene data a una sola commissione", () => {
  const { get, report } = run([session("a"), session("b"), session("c")], {
    bodies,
    sittings: [
      { id: "a", kind: "council", day: "2026-07-21" },
      { id: "b", kind: "commission", numeral: "IV", day: "2026-09-07" },
      { id: "c", kind: "commission", day: "2026-09-07" },
      { id: "solo-notizie", kind: "council", day: null },
    ],
  });
  assert.deepEqual(targets(get("/organi/consiglio-comunale"), "lt:holdsSession"), ["/convocazioni/a"]);
  assert.deepEqual(targets(get("/organi/quarta"), "lt:holdsSession"), ["/convocazioni/b"]);
  assert.equal(get("/convocazioni/c")["dct:isReferencedBy"], undefined);
  assert.deepEqual(report.skipped, ["seduta:c"]);
});

test("un atto del Consiglio entra nella seduta solo se quel giorno è una", () => {
  const acts = [
    decision("/temi?rif=uno", "2026-07-21"),
    decision("/temi?rif=due", "2026-08-13"),
    decision("/temi?rif=tre", "2026-07-21"),
  ];
  const { get } = run(
    [session("a"), session("b"), session("c"), ...acts],
    {
      bodies,
      sittings: [
        { id: "a", kind: "council", day: "2026-07-21" },
        { id: "b", kind: "council", day: "2026-08-13" },
        { id: "c", kind: "council", day: "2026-08-13" },
      ],
    },
    [
      { decision: "/temi?rif=uno", keys: ["delibera:consiglio:2026:62"] },
      { decision: "/temi?rif=due", keys: ["delibera:consiglio:2026:70"] },
      { decision: "/temi?rif=tre", keys: ["delibera:giunta:2026:180"] },
    ],
  );
  assert.deepEqual(targets(get("/convocazioni/a"), "lt:hasSessionDecision"), ["/temi?rif=uno"]);
  assert.equal(get("/convocazioni/b")["lt:hasSessionDecision"], undefined);
  assert.deepEqual(targets(get("/organi/giunta-comunale"), "lt:issuesDecision"), ["/temi?rif=tre"]);
  const [proof] = get("/convocazioni/a")["schema:hasPart"] as Node[];
  assert.equal(proof["@type"], "lt:EvidenceBackedRelation");
  assert.deepEqual(targets(proof, "prov:wasDerivedFrom"), [url]);
});

test("lo stesso atto non conta due volte fra scheda e registro", () => {
  const register = "comune-lamezia-terme:delibera-giunta:urbanistica:216:2026-08-24";
  const { get } = run(
    [
      decision("/temi?rif=scheda", "2026-08-24"),
      { ...decision("/albo/uno#atto", "2026-08-24", register), "dct:relation": [{ "@id": "/temi?rif=scheda" }] },
      decision("/albo/due#atto", "2026-08-25", register.replace("216:2026-08-24", "217:2026-08-25")),
    ],
    { bodies },
    [{ decision: "/temi?rif=scheda", keys: ["delibera:giunta:2026:216"] }],
  );
  assert.deepEqual(targets(get("/organi/giunta-comunale"), "lt:issuesDecision"), [
    "/temi?rif=scheda",
    "/albo/due#atto",
  ]);
});

test("un atto riceve il luogo nominato nel testo, non quello dedotto da un codice", () => {
  const evidence = (method: string, id: string, via = false) => ({
    "@type": "lt:LocationEvidence",
    "dct:type": method,
    "schema:about": { "@id": "/temi?luogo=" + id },
    ...(via && { "dct:relation": { "@id": "/temi?rif=contratto" } }),
  });
  const { get } = run([
    place("piazza"), place("scuola"), node("/temi?rif=progetto%3AC1", "lt:PublicProject"),
    decision("/albo/uno#atto", "2026-08-24"),
    node("/temi?rif=determina", "lt:AdministrativeAct", {
      "schema:about": [{ "@id": "/albo/uno#atto" }],
      "dct:references": [{ "@id": "/temi?rif=progetto%3AC1" }],
      "schema:hasPart": [evidence("testo", "piazza"), evidence("CIG", "scuola", true)],
    }),
  ], {});
  const act = get("/albo/uno#atto");
  assert.deepEqual(targets(act, "lt:actMentionsPlace"), ["/temi?luogo=piazza"]);
  assert.deepEqual(targets(act, "lt:actConcernsProject"), ["/temi?rif=progetto%3AC1"]);
});

test("ogni testo di un regolamento porta all’atto e al documento", () => {
  const rule = {
    id: "tari",
    title: "Regolamento TARI",
    acts: [
      { id: "cp-36-2021", body: "commissario", number: "36", date: "2021-03-25", publication: null },
      { id: "cc-62-2026", body: "consiglio", number: "62", date: "2026-07-21", publication: "albo-2026-2503" },
    ],
    versions: [
      { id: "2021", act: "cp-36-2021", url: url + "/2021.pdf", sha256: "aa" },
      { id: "2026", act: "cc-62-2026", url: url + "/2026.pdf", sha256: "bb" },
    ],
  };
  const { get } = run(
    [decision("/temi?rif=delibera", "2026-07-21")],
    { bodies, regulations: [rule] },
    [{ decision: "/temi?rif=delibera", keys: ["albo:albo-2026-2503", "delibera:consiglio:2026:62"] }],
  );
  assert.deepEqual(targets(get("/temi?rif=delibera"), "lt:introducesRegulationVersion"), ["/regolamenti/tari?a=2026"]);
  assert.deepEqual(targets(get("/regolamenti/tari#atto-cp-36-2021"), "lt:introducesRegulationVersion"), ["/regolamenti/tari?a=2021"]);
  assert.deepEqual(targets(get("/regolamenti/tari?a=2021"), "lt:regulationVersionDocument"), ["/regolamenti/tari?a=2021#documento"]);
  // A commissioner is not the council.
  assert.deepEqual(targets(get("/organi/consiglio-comunale"), "lt:issuesDecision"), ["/temi?rif=delibera"]);
  assert.throws(
    () => run([], { bodies, regulations: [{ ...rule, acts: [] }] }),
    /Missing act cp-36-2021/,
  );
});

test("un bene riusato si lega al progetto per CUP e non rivela una posizione", () => {
  const asset = {
    slug: "casa",
    name: "Casa",
    cup: "C84D22000000007",
    act: { number: "76", date: "2022-03-10" },
    source: url,
  };
  const known = node("/temi?rif=progetto%3AC84D22000000007", "lt:PublicProject");
  const { get } = run([known], { bodies, assets: [asset] });
  assert.deepEqual(targets(get("/beni-confiscati/casa"), "lt:hasAssetProject"), [known["@id"]]);
  assert.equal(get("/beni-confiscati/casa")["lt:hasAssetPlace"], undefined);
  assert.equal(get("/beni-confiscati/casa")["dct:spatial"], undefined);
  assert.deepEqual(run([], { bodies, assets: [asset] }).report.skipped, ["progetto:C84D22000000007"]);
});

test("parole, testi e tradizioni si legano senza riportare i versi", () => {
  const words = ["grispelli", "sola"].map((id) => ({
    id, title: id, description: "voce", source: url, places: [],
  }));
  const text = {
    href: "/poesie/?testo=vigilia", id: "testo:vigilia", title: "Vigilia", genre: "Poesia",
    source: url, attested: "quartiere:nicastro", words: ["grispelli"],
  };
  const { nodes, get, report } = run([
    place("quartiere:nicastro"),
    node("/calendario-civico?storia=santa-lucia", "lt:CivicMemory"),
  ], {
    words,
    texts: [text],
    traditions: [{
      href: "/natale/#vigilia", id: "vigilia", title: "Vigilia", sources: [url],
      links: [
        "/vocabolario/?voce=grispelli",
        "/poesie/?testo=vigilia",
        "/calendario-civico/?giorno=12-13&storia=santa-lucia",
        "/vivere-lamezia/?evento=finito",
      ],
    }],
    related: [["/poesie/?testo=vigilia", "/vocabolario/?voce=grispelli"]],
  });
  const tradition = get("/natale/#vigilia");
  assert.deepEqual(targets(tradition, "lt:traditionNamedBy"), ["/vocabolario/?voce=grispelli"]);
  assert.deepEqual(targets(tradition, "lt:traditionToldIn"), ["/poesie/?testo=vigilia"]);
  assert.deepEqual(targets(tradition, "lt:traditionRememberedIn"), ["/calendario-civico?storia=santa-lucia"]);
  // The appointment is over: the tradition stays, the link goes.
  assert.deepEqual(report.skipped, ["/vivere-lamezia/?evento=finito"]);
  assert.equal(report.joined, 1);
  assert.equal(nodes.has("/vocabolario/?voce=sola"), false);
  assert.throws(() => run([place("quartiere:nicastro")], { texts: [text] }), /Unknown word grispelli/);
  assert.throws(() => run([], { words, texts: [text] }), /Missing place quartiere:nicastro/);
});

test("il catalogo lega chi pubblica, il dataset, la serie e i file", () => {
  const page = "/opendata?tema=clima&dataset=pioggia";
  const { get } = run([place("comune:079160"), node(page, "lt:ObservationSeries")], {
    sources: [{ id: "meteo", label: "Open-Meteo" }],
    datasets: [{
      id: "pioggia", title: "Pioggia", theme: "clima", source: "meteo", url: null,
      files: [{ id: "csv", title: "Tabella", format: "CSV", url: "/ricerca/pioggia.csv" }],
    }],
  });
  const dataset = get(page + "#dataset");
  assert.deepEqual(targets(get("/data/atlante-civico.jsonld#fonte-meteo"), "lt:publishesDataset"), [dataset["@id"]]);
  assert.deepEqual(targets(dataset, "lt:hasDatasetDistribution"), [page + "#file-csv"]);
  assert.deepEqual(targets(get(page), "dct:relation"), [dataset["@id"]]);
});

test("due modi di scrivere la stessa pagina hanno una sola chiave", () => {
  assert.equal(
    pageKey("/calendario-civico/?giorno=12-13&storia=santa-lucia"),
    pageKey("/calendario-civico?storia=santa-lucia"),
  );
  assert.notEqual(pageKey("/tracce/#arabi"), pageKey("/tracce/#svevi"));
});

test("gli esempi sono titolati, distinti e portano a una pagina", () => {
  const graph = {
    "@graph": [
      node("/organi/consiglio", "x", {
        "dct:title": "Consiglio comunale",
        r: [{ "@id": "/uno" }, { "@id": "/due" }, { "@id": "/tre" }, { "@id": "/nascosto" }],
      }),
      node("/uno", "x", { "dct:title": "Rendiconto della gestione" }),
      node("/due", "x"),
      node("/tre", "x", { "dct:title": "Si" }),
      node("/nascosto", "x", { "dct:title": "Delibera 2026/1 · Oggetto non riprodotto" }),
      node("/temi?rif=filone", "x", {
        "dct:title": "Un filone senza una pagina",
        r: [{ "@id": "/tre" }],
      }),
    ],
  };
  assert.deepEqual(relationExamples(graph, ["r"]).get("r"), [
    {
      from: { title: "Consiglio comunale", href: "/organi/consiglio" },
      to: { title: "Rendiconto della gestione", href: "/uno" },
    },
    { from: { title: "Un filone senza una pagina" }, to: { title: "Si", href: "/tre" } },
  ]);
  assert.equal(relationExamples(graph, ["altra"]).size, 0);
});
