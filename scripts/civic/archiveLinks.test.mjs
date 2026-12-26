import assert from "node:assert/strict";
import test from "node:test";
import { mergeRegister } from "../albo-registro.mjs";
import { atlasCards, buildArchiveLinks, readArchiveLinks } from "./archiveLinks.mjs";

const date = "2026-12-24T11:00:00.000Z";
const first = "2026-12-12T03:12:34.000Z";
const cig = "BE307C22A7";
const cup = "C85H22003140002";
const other = "C86G24000130001";
const row = (n, id = cig) => ({
  number: "2026/" + n, start: "2026-12-20", end: "2027-01-04",
  kind: "determina", source: "jcitygov", detail: 297951,
  ...(id && { cig: id }),
});
const register = (...rows) => mergeRegister(date, rows);
const card = { cig, acquiredAt: first, cups: [cup] };
const anac = (...records) => ({
  schemaVersion: "anac-bdncp-sync.v1",
  generatedAt: "2026-11-30T00:00:00.000Z",
  cigDetails: { source: "https://api.anticorruzione.it/apicig/1.0.0/getSmartCig/", records },
});
const project = { cup, verification_status: "official_municipal_project_page" };
const pnrr = {
  schema_version: 4, metadata: { materialized_at: date }, projects: [project],
};

test("una pubblicazione è distinta da CIG, CUP e singole schede, anche a più CUP", () => {
  const albo = register(row(1), row(2), row(3, "B774CF96E0"), row(4, "B766B8494C"), row(5, null));
  const cards = anac(
    { ...card, cups: [other, cup, cup], note: "dato riservato" },
    { cig: "B774CF96E0", acquiredAt: date },
  );
  const index = buildArchiveLinks(albo, cards, pnrr);
  assert.deepEqual(index.coverage, {
    publications: 5, withCig: 4, withCard: 3, withCup: 2, withoutCup: 1,
    missingCard: 1, conflicts: 0, cigs: 3, cups: 2, cards: 2, pnrrCups: 1,
  });
  assert.deepEqual(index.rows.map((r) => r.status), ["missing", "no-cup", "linked", "linked"]);
  assert.deepEqual(index.byCig[cig], ["2026/1", "2026/2"]);
  assert.deepEqual(index.byCup, { [cup]: [cig], [other]: [cig] });
  assert.deepEqual(index.pnrrCups, [cup]);
  assert.equal(index.sources.anac.from, first);
  assert.equal(index.sources.anac.observedAt, date);
  assert.doesNotMatch(JSON.stringify(index), /riservato|297951/);
  albo.records.reverse();
  cards.cigDetails.records.reverse();
  assert.equal(JSON.stringify(buildArchiveLinks(albo, cards, pnrr)), JSON.stringify(index));
});

test("due schede, CIG annullato o CUP malformato non costruiscono archi di progetto", () => {
  for (const dataset of [
    anac(card, { ...card, cups: [other] }),
    anac({ ...card, cancelled: true }),
    anac({ ...card, cups: [cup, "non valido"] }),
  ]) {
    const index = buildArchiveLinks(register(row(1)), dataset, pnrr);
    assert.equal(index.coverage.conflicts, 1);
    assert.deepEqual(index.rows[0].cups, []);
    assert.deepEqual(index.byCup, {});
    assert.deepEqual(index.pnrrCups, []);
    assert.deepEqual(index.byCig[cig], ["2026/1"]);
  }
});

test("un atto discordante sospende la relazione CIG–CUP anche nella direzione inversa", () => {
  const evidence = {
    public_visibility: "publishable", privacy_risk: "low",
    publication_number: "2026/1", cups: [other],
  };
  const source = { ...pnrr, albo_evidence: [evidence] };
  const albo = register(row(1), row(2));
  const index = buildArchiveLinks(albo, anac(card), source);
  assert.equal(index.coverage.conflicts, 2);
  assert.deepEqual(index.byCup, {});
  assert.equal(buildArchiveLinks(albo, anac(), source).coverage.missingCard, 2);
  const noCup = anac({ cig, acquiredAt: date });
  assert.equal(buildArchiveLinks(albo, noCup, source).coverage.withoutCup, 2);
});

test("la sola presenza nel catalogo o una discordanza OpenCUP non confermano un rinvio PNRR", () => {
  for (const projects of [
    [project, project],
    [{ ...project, opencup: { cup: other } }],
    [{ ...project, verification_status: "unknown" }],
  ]) {
    const index = buildArchiveLinks(register(row(1)), anac(card), { ...pnrr, projects });
    assert.deepEqual(index.byCup[cup], [cig]);
    assert.deepEqual(index.pnrrCups, []);
  }
});

test("un registro non sicuro o una fonte non verificabile interrompono la generazione", () => {
  const albo = register(row(1));
  assert.throws(() => buildArchiveLinks({ ...albo, records: [{ ...row(1), subject: "testo" }] }, anac()));
  assert.throws(() => buildArchiveLinks(albo, { ...anac(), cigDetails: { records: [] } }));
  assert.throws(() => buildArchiveLinks(albo, anac({ ...card, acquiredAt: "ieri" })));
});

test("gli archivi in uso producono collegamenti reversibili senza conteggiare due volte le pubblicazioni", () => {
  const { rows, coverage, byCig, byCup, pnrrCups } = readArchiveLinks();
  assert.equal(coverage.withCig, rows.length);
  assert.equal(coverage.withCard + coverage.missingCard + coverage.conflicts, rows.length);
  assert.equal(coverage.withCup + coverage.withoutCup, coverage.withCard);
  assert.equal(new Set(rows.map((r) => r.number)).size, rows.length);
  assert.equal(Object.values(byCig).flat().length, rows.length);
  for (const row of rows) {
    assert.ok(byCig[row.cig].includes(row.number));
    assert.equal(row.cups.length > 0, row.status === "linked");
    for (const code of row.cups) assert.ok(byCup[code].includes(row.cig));
  }
  for (const [code, cigs] of Object.entries(byCup)) {
    for (const id of cigs) assert.ok(rows.some((r) => r.cig === id && r.cups.includes(code)));
  }
  for (const code of pnrrCups) assert.ok(byCup[code]?.length);
});

test("il grafo JSON-LD condivide gli identificativi dell’Atlante e conserva le menzioni senza inventare contratti", async () => {
  const { registerGraph } = await import("../albo-registro-grafo.mjs");
  const albo = register(row(1), row(2), row(3, "B774CF96E0"));
  const links = buildArchiveLinks(albo, anac(card), pnrr);
  const nodes = registerGraph(albo, links)["@graph"];
  const graph = new Map(nodes.map(n => [n["@id"], n]));
  assert.equal(graph.size, nodes.length);
  const actId = "/albo/albo-2026-1";
  const contractId = "/temi?rif=contratto%3A" + cig;
  const projectId = "/temi?rif=progetto%3A" + cup;
  assert.equal(graph.get(actId)["dct:references"]["@id"], contractId);
  assert.equal(graph.get(contractId)["dct:isReferencedBy"].length, 2);
  assert.deepEqual(graph.get(contractId)["dct:relation"], [{ "@id": projectId }]);
  assert.deepEqual(graph.get(projectId)["dct:relation"], [{ "@id": contractId }]);
  assert.ok(graph.get(projectId)["dct:isPartOf"]);
  assert.equal(graph.get(projectId)["lt:subjectKind"], "entity");
  assert.equal(graph.get(projectId)["lt:domainType"], "project.project");
  const missing = graph.get("/temi?rif=contratto%3AB774CF96E0");
  assert.equal(missing["@type"], undefined);
  assert.equal(missing["dct:relation"], undefined);
  assert.deepEqual(missing["prov:wasDerivedFrom"], [{ "@id": "/albo/albo-2026-3" }]);
});

test("una lettura verificata integra il CIG solo per l'atto e la copia ammessi", async () => {
  const { registerGraph } = await import("../albo-registro-grafo.mjs");
  const number = "2026/2746", sha256 = "7e72675ef147e077273c5c510ba42acd1b57e8b0d908f1cc88af6ad7ddd9ec0c";
  const act = { number: "1349", date: "2026-08-20" };
  const doc = { id: "albo-2026-2746", publication_number: number, public_visibility: "publishable",
    privacy_risk: "low", preservation_status: "archived", content_type: "application/pdf", sha256,
    storage_path: "data/public/albo/documents/2026/" + sha256 + ".pdf" };
  const entry = { ...row(2746, null), act, source: "tinnvision" };
  const albo = register(entry), detail = { cig: "BCBA16AF4C", cups: ["C84H24000630005"], acquiredAt: date };
  const build = (decisions, records = albo, record = detail) =>
    buildArchiveLinks(records, anac(record), pnrr, { documents: [doc], decisions });
  const result = build([doc]);
  assert.equal(albo.records[0].cig, undefined);
  assert.equal(result.rows[0].cig, detail.cig);
  assert.equal(result.rows[0].status, "linked");
  assert.deepEqual(result.rows[0].document, { sha256, page: 1, determination: "343" });
  const graph = registerGraph(albo, result)["@graph"];
  const node = graph.find(n => n["@id"] === "/albo/albo-2026-2746#atto");
  assert.equal(node["prov:wasDerivedFrom"][1]["@id"], "/" + doc.storage_path + "#page=1");
  for (const changes of [{ sha256: "0".repeat(64) }, { public_visibility: "excluded" }, { privacy_risk: "high" }]) {
    assert.equal(build([{ ...doc, ...changes }]).rows.length, 0);
  }
  assert.equal(build([doc, doc]).rows.length, 0);
  assert.equal(build([doc], register({ ...entry, act: { ...act, number: "1300" } })).rows.length, 0);
  assert.equal(build([doc], albo, { ...detail, cups: [other] }).rows[0].status, "conflict");
  // A refresh adding the same CIG must not erase the reviewed CUP evidence.
  const refreshed = register({ ...entry, cig: detail.cig });
  const retained = build([doc], refreshed);
  assert.deepEqual(retained.rows[0].document, result.rows[0].document);
  assert.equal(retained.rows[0].status, "linked");
  const conflicting = build([doc], refreshed, { ...detail, cups: [other] });
  assert.equal(conflicting.rows[0].status, "conflict");
  assert.deepEqual(conflicting.byCup, {});
  assert.deepEqual(conflicting.pnrrCups, []);
  // A revoked or changed copy never retains this proof after refresh.
  assert.equal(build([{ ...doc, public_visibility: "excluded" }], refreshed).rows[0].document, undefined);
});

test("i documenti distinti conservano le proprie date anche quando il CIG coincide", () => {
  const papers = [
    [2731, "1343", "08-19", "a2f5603b696f", "A0187A63A4", "141"],
    [2849, "1383", "09-01", "822da6fbc8a6", "A0187A63A4", "149"],
    [2732, "1344", "08-19", "76b73980df65", "A01D5289C5", "142"],
    [2783, "1354", "08-17", "f9b4fc7f1ac8", "BCB680D8DC", "84"],
    [2797, "1367", "01-28", "fce4ffa05c5f", "BA17F7B9CE", "37"],
  ];
  const entries = papers.map(([n, number, mmdd]) => ({
    ...row(n, null), source: "tinnvision", act: { number, date: "2026-" + mmdd },
  }));
  const hashes = [
    "a2f5603b696f49f7759153582c4728633acac968c437fdf5a3c1a5b6e5ab3c07",
    "822da6fbc8a64277ca900127733da2cea352cf8cbb976b253f502254cb6c0063",
    "76b73980df65098c7c6b8a9b23b46b57e460900817bf17f454aad25a4988e49c",
    "f9b4fc7f1ac8968b6de337f2f002fc6eef884da52de3e3420e8a31de0332d5b0",
    "fce4ffa05c5fd1c050b23281a9c659cd6ed6007f431839f3c232955cbd09f42c",
  ];
  const docs = entries.map(({ number }, i) => ({
    id: "albo-" + number.replace("/", "-"), publication_number: number,
    public_visibility: "publishable", privacy_risk: "low", preservation_status: "archived",
    content_type: "application/pdf", sha256: hashes[i], storage_path: "data/public/albo/documents/2026/" + hashes[i] + ".pdf",
  }));
  const index = buildArchiveLinks(register(...entries), anac(
    { cig: "A0187A63A4", acquiredAt: first, cups: ["C81B21003520001"] },
    { cig: "A01D5289C5", acquiredAt: first, cups: ["C84E21000290001"] },
    { cig: "BCB680D8DC", acquiredAt: first, cancelled: true, cups: [cup] },
    { cig: "BA17F7B9CE", acquiredAt: first },
  ), pnrr, { documents: docs, decisions: docs });
  assert.deepEqual(index.byCig.A0187A63A4, ["2026/2731", "2026/2849"]);
  assert.equal(index.byCig["9181061337"], undefined);
  for (const [n, , mmdd, prefix, id, determination] of papers) {
    const item = index.rows.find(r => r.number === "2026/" + n);
    assert.equal(item.cig, id);
    assert.equal(item.act.date, "2026-" + mmdd);
    assert.equal(item.document.determination, determination);
    assert.ok(item.document.sha256.startsWith(prefix));
  }
  assert.equal(index.coverage.conflicts, 1);
  assert.equal(index.coverage.withoutCup, 1);
  assert.equal(index.byCup[cup], undefined);
});

test("il grafo esteso sospende schede discordanti, annullate, duplicate o con CUP malformato", () => {
  const links = { rows: [] };
  assert.deepEqual(atlasCards(anac(card), links)[0].cups, [cup]);
  assert.equal(atlasCards(anac({ cig, acquiredAt: first }), links)[0].status, "no-cup");
  for (const cards of [
    anac(card, card),
    anac({ ...card, cancelled: true }),
    anac({ ...card, cups: [cup, "C89124000710004"] }),
  ]) {
    const rejected = atlasCards(cards, links)[0];
    assert.equal(rejected.status, "conflict");
    assert.deepEqual(rejected.cups, []);
  }
  links.rows.push({ cig, status: "conflict" });
  assert.equal(atlasCards(anac(card), links)[0].status, "conflict");
});
