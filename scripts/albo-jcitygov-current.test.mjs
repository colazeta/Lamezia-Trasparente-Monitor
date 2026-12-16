import assert from "node:assert/strict";
import { test } from "node:test";
import {
  OFFICIAL_URL, acquire, acquireDelibere, parseOfficialGrid, parseCsv, buildPublicSnapshot,
  requireSafeSnapshot, shouldReplaceSnapshot, sameRecentObservedSnapshot,
} from "./albo-jcitygov-current.mjs";

const now = new Date("2026-12-03T23:39:00.000Z"); // December 4 in Rome.
const header = "Proponente,Proponente descrizione,Oggetto,Anno,Numero,Anno registrazione,Numero registrazione,Anno Protocollo,Numero Protocollo,Classifica descrizione,Dirigente descrizione,Assessore descrizione,Data esecutività,Mittente,Numero allegati,Data documento,Data atto,Spesa prevista,Titolo categoria,Titolo sottocategoria,Contenuto,Estremi dei principali documenti ...,Data inizio pubblicazione,Data fine pubblicazione,Url atto";
const source = new URL(OFFICIAL_URL).origin;
const entry = source + "/web/trasparenza/papca-ap/-/papca/display/";
const portlet = "jcitygovalbopubblicazioni_WAR_jcitygovalbiportlet";
const query = new URLSearchParams({
  p_p_id: portlet, p_p_lifecycle: "2", p_p_state: "pop_up", p_p_mode: "view",
  p_p_resource_id: "exportList", p_p_cacheability: "cacheLevelPage",
  [`_${portlet}_format`]: "csv", [`_${portlet}_action`]: "mostraLista",
  [`_${portlet}_fromAction`]: "eseguiFiltro",
});
const exportUrl = `${source}/web/trasparenza/papca-ap?${query}`;
const grid = (n, ids = Array.from({ length: Math.min(n, 20) }, (_, i) => String(i + 100))) =>
  `Sono stati trovati <strong>${n}</strong> risultati in <strong>${Math.ceil(n / 20)}</strong> pagine.
   <a href='${exportUrl.replaceAll("&", "&amp;")}' class="btn btn-exportcsv">CSV</a>
   ${ids.map(id => `<a class="master-detail-list-link-a" href="${entry}${id}?p_p_state=pop_up">Atto</a><a class="master-detail-list-link-a" href="${entry}${id}?p_p_state=pop_up">Dettaglio</a>`).join("")}`;
const csvField = (x) => `"${String(x).replaceAll('"', '""')}"`;
const row = (i, overrides = {}) => {
  const values = Array(25).fill("");
  for (const [k,v] of Object.entries({
    2: 'Non pubblicare "TEST, NOME"\na capo',
    5: "2026", 6: i + 1, 18: "ATTI AMMINISTRATIVI", 22: "03/12/2026",
    23: "04/12/2026", 24: entry + (100 + i), ...overrides,
  })) values[k] = v;
  return values.map(csvField).join(",");
};
const csv = (...rows) => "\uFEFF" + [header, ...rows].join("\r\n") + "\r\n";

test("CSV fixed format handles doubled quotes, embedded comma, BOM, and newline", () => {
  const [values] = parseCsv(csv(row(0)));
  assert.equal(values[2], 'Non pubblicare "TEST, NOME"\na capo');
  assert.equal(values.length, 25);
  assert.throws(() => parseCsv(csv(row(0).replace('""TEST', '"TEST'))), /quote/);
  assert.throws(() => parseCsv(csv(row(0).replace(/^""\s*,/, ""))), /shape/);
  assert.throws(() => parseCsv(csv(row(0)).replace("Numero registrazione", "Nuova intestazione")), /header/);
  assert.throws(() => parseCsv(header + "\r\n" + row(0).slice(0, -1)), /unterminated/);
});

test("grid must use exact official export; reject alternate portal, redirects via resource, extra parameter, wrong order/count", () => {
  const raw = grid(2);
  assert.deepEqual(parseOfficialGrid(raw), { total: 2, visibleIds: ["100", "101"], exportUrl });
  assert.throws(() => parseOfficialGrid(raw.replace("https://lameziaterme.", "https://mirror.")), /source-url/);
  assert.throws(() => parseOfficialGrid(raw.replace("exportList", "otherResource")), /export-url/);
  assert.throws(() => parseOfficialGrid(raw.replace("mostraLista", "mostraLista&extra=1")), /export-url/);
  assert.throws(() => parseOfficialGrid(raw.replace("<strong>1</strong>", "<strong>2</strong>")), /pagination/);
  assert.throws(() => buildPublicSnapshot(raw, csv(row(0)), now), /count/);
  assert.throws(() => buildPublicSnapshot(raw, csv(row(1), row(0)), now), /order/);
});

test("duplicate identifiers, unknown detail path, and invalid or expired intervals fail closed", () => {
  assert.throws(() => buildPublicSnapshot(grid(2), csv(row(0), row(1, { 6: 1 })), now), /duplicate/);
  assert.throws(() => buildPublicSnapshot(grid(2), csv(row(0), row(1, { 24: entry + "100" })), now), /duplicate/);
  assert.throws(() => buildPublicSnapshot(grid(1), csv(row(0, { 24: entry + "100?p_p_state=pop_up" })), now), /detail-url/);
  assert.throws(() => buildPublicSnapshot(grid(1), csv(row(0, { 22: "31/11/2026" })), now), /invalid-date/);
  assert.throws(() => buildPublicSnapshot(grid(1), csv(row(0, { 23: "03/12/2026" })), now), /inactive/);
  assert.throws(() => buildPublicSnapshot(grid(1), csv(row(0, { 22: "05/12/2026" })), now), /inactive/);
});

test("small or sensitive grouping collapses the entire breakdown; source fields are not exposed", () => {
  const records = Array.from({ length: 11 }, (_, i) =>
    row(i, { 18: i < 10 ? "ATTI AMMINISTRATIVI" : "CATEGORIA PRIVATA UNICA", 19: "CATEGORIA SENSIBILE" }));
  const snapshot = buildPublicSnapshot(grid(records.length), csv(...records), now);
  requireSafeSnapshot(snapshot);
  assert.deepEqual(snapshot, { schemaVersion: 1, provider: "jcitygov", observedAt: now.toISOString(),
    officialUrl: OFFICIAL_URL, total: 11, categoryCounts: [{ category: "Pubblicazioni", count: 11 }] });
  assert.doesNotMatch(JSON.stringify(snapshot), /TEST|PRIVATA|SENSIBILE|display\/100|2026\/1/);
  assert.throws(() => requireSafeSnapshot({ ...snapshot, records: [] }), /unsafe/);
  assert.throws(() => requireSafeSnapshot({ ...snapshot, categoryCounts: [
    { category: "Atti amministrativi", count: 10 },
    { category: "Altre pubblicazioni", count: 1 },
  ] }), /unsafe/);
  assert.throws(() => requireSafeSnapshot({ ...snapshot, categoryCounts: [
    { category: "Atti amministrativi", count: 10 },
    { category: "Pubblicazioni", count: 1 },
  ] }), /unsafe/);
});

test("balanced broad groups release only controlled categories and hourly unchanged runs do not churn", () => {
  const rows = Array.from({ length: 15 }, (_, i) => row(i, {
    18: i < 5 ? "ATTI AMMINISTRATIVI" : i < 10 ? "PUBBLICAZIONI GENERALI" : "NEW CATEGORY",
  }));
  const s = buildPublicSnapshot(grid(rows.length), csv(...rows), now);
  assert.deepEqual(s.categoryCounts, [
    { category: "Atti amministrativi", count: 5 }, { category: "Pubblicazioni generali", count: 5 },
    { category: "Altre pubblicazioni", count: 5 },
  ]);
  assert.equal(shouldReplaceSnapshot(s, null), true);
  assert.throws(() => shouldReplaceSnapshot(s, s), /not-newer/);
  const later = { ...s, observedAt: "2026-12-04T00:39:00.000Z" };
  assert.equal(shouldReplaceSnapshot(later, s), false);
  assert.equal(sameRecentObservedSnapshot(later, s), true);
  assert.equal(sameRecentObservedSnapshot(s, later), false);
  const old = { ...s, observedAt: "2026-12-02T23:39:00.000Z" };
  assert.equal(shouldReplaceSnapshot(s, old), true);
  assert.equal(sameRecentObservedSnapshot(s, old), false);
  assert.equal(sameRecentObservedSnapshot(later, { ...s, total: 1, categoryCounts: [{ category: "Pubblicazioni", count: 1 }] }), false);
  assert.equal(shouldReplaceSnapshot({ ...later, total: 1, categoryCounts: [{ category: "Pubblicazioni", count: 1 }] }, s), true);
});

test("acquisition reuses checked same-host session only, with redirects disabled and no fallback on partial HTTP", async () => {
  const calls = [];
  const snapshot = await acquire(async (url, opts) => {
    calls.push([url, opts]);
    if (url === OFFICIAL_URL) {
      const headers = new Headers({ "content-type": "text/html;charset=UTF-8" });
      headers.append("set-cookie", "JSESSIONID=sample; Secure; HttpOnly; Path=/");
      headers.append("set-cookie", "tracking=never");
      headers.append("set-cookie", "GUEST_LANGUAGE_ID=fake; Domain=other.example");
      return new Response(grid(1), { headers });
    }
    return new Response(csv(row(0)), { headers: { "content-type": "text/csv" } });
  }, () => now);
  assert.equal(snapshot.total, 1);
  assert.deepEqual(calls.map(x => x[0]), [OFFICIAL_URL, exportUrl]);
  assert.ok(calls.every(x => x[1].redirect === "error"));
  assert.equal(calls[1][1].headers.cookie, "JSESSIONID=sample");
  await assert.rejects(() => acquire(async () => new Response(grid(1), { status: 403 })), /session/);
});

test("delibere uses the checked grid and actual act date, never cited text or other categories", async () => {
  const values = { 3:"2026", 4:"279", 15:"30/11/2026", 16:"26/11/2026", 19:"DELIBERA DI GIUNTA" };
  const rows = [
    row(0,values),
    row(1,{...values,19:"DELIBERA DI CONSIGLIO"}),
    row(2,{...values,2:"DELIBERA DI GIUNTA",19:"DETERMINAZIONE"}),
    row(3,{...values,13:"ALTRO ENTE"}),
    row(4,{...values,18:"PUBBLICAZIONI GENERALI"}),
  ];
  const read = (input, total = input.length) => acquireDelibere(async url => url === OFFICIAL_URL
    ? new Response(grid(total), { headers: { "content-type":"text/html","set-cookie":"JSESSIONID=sample; Path=/" } })
    : new Response(csv(...input), {headers: {"content-type":"text/csv"}}), () => now);
  const first = {
    organ:"giunta", number:"279", actDate:"2026-11-26", registration:"2026/1",
    start:"2026-12-03", end:"2026-12-04", observedOn:"2026-12-04",
  };
  assert.deepEqual(await read(rows),[first, {...first,organ:"consiglio",registration:"2026/2"}]);
  await assert.rejects(read(rows, 6), /count/);
  for (const extra of [{16:""}, {16:"31/11/2026"}, {19:"DELIBERA NON NOTA"}, {4:"A-9"}, {3:"2025"}])
    await assert.rejects(read([row(0,{...values,...extra})]));
});
