import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import {
  projectDetermination,
  requireSafeContractSnapshot,
  mergeObserved,
  collect,
} from "./alboCurrentContracts.mjs";
const now = "2026-12-12T10:00:00.000Z";
const row = (text, overrides = {}) =>
  Object.assign(Array(25).fill(""), {
    1: "Settore Tecnico",
    2: text,
    5: "2026",
    6: "4000",
    16: "09/12/2026",
    18: "ATTI AMMINISTRATIVI",
    19: "DETERMINAZIONE",
    22: "10/12/2026",
    23: "20/12/2026",
    ...overrides,
  });
const text = "Servizio - Liquidazione a TEST - CIG: B123456780";
const record = projectDetermination(row(text));
const snapshot = mergeObserved(null, now, [record]);
test("public contract facts carry no source prose, links or attachments", () => {
  assert.equal(record.cig, "B123456780");
  assert.equal(record.kind, "liquidation");
  assert.equal(record.direct, false);
  assert.equal(record.publicationNumber, "2026/4000");
  assert.equal(record.actDate, "2026-12-09");
  assert.equal(record.publicationDate, "2026-12-10");
  assert.doesNotMatch(JSON.stringify(record), /TEST|https:|display/);
  requireSafeContractSnapshot(snapshot);
  for (const field of [
    { cig: "123" },
    { subject: "TEST" },
    { name: "TEST" },
    { kind: "payment" },
    { url: "https://test.invalid" },
    { publicationDate: "2026-02-31" },
    { direct: "yes" },
    { actDate: "2026-12-13" },
  ]) {
    assert.throws(() =>
      requireSafeContractSnapshot({
        ...snapshot,
        records: [{ ...record, ...field }],
      }),
    );
  }
  assert.throws(() =>
    requireSafeContractSnapshot({
      ...snapshot,
      officialUrl: "https://test.invalid",
    }),
  );
  assert.throws(() =>
    requireSafeContractSnapshot({ ...snapshot, records: [record, record] }),
  );
});
test("rejects ambiguous, related, sensitive, external and malformed references", () => {
  for (const other of [
    "DETERMINA B123456780",
    "CIG ZZZZZZZZZZ",
    "CIG 1ABCDEF123",
    "CIG V123456789",
    "CIG W123456789",
    "CIG 0000000000",
    text + " B888888888",
    text + " CIG: 1234512345",
    "ACCORDO QUADRO " + text,
    "CIG AQ B123456780",
    text + " - ASSISTENZA MINORI",
    text + " - CONTENZIOSO",
  ])
    assert.equal(projectDetermination(row(other)), undefined);
  for (const other of [
    { 13: "Ente esterno" },
    { 1: "Altro ente" },
    { 18: "ALTRO" },
    { 19: "AVVISO" },
    { 16: "32/12/2026" },
  ])
    assert.equal(projectDetermination(row(text, other)), undefined);
});
test("uses BDNCP identifier shapes and fixed categories for subjects", () => {
  for (const cig of ["1234567ABC", "X123456789", "G123456789", "Y123456789"]) {
    const item = projectDetermination(
      row("Fornitura di fiori per TEST - CIG " + cig),
    );
    assert.equal(item.cig, cig);
    assert.equal(item.subject, "Fornitura di fiori");
    requireSafeContractSnapshot({ ...snapshot, records: [item] });
  }
});
test("letters alone require an exact municipal CIG and a single matching CUP", () => {
  const heading = "Liquidazione CUP C81B21003550001 CIG BCDCDFDBFE";
  const event = projectDetermination(row(heading));
  assert.equal(event.cig, "BCDCDFDBFE");
  assert.equal(event.kind, "liquidation");
  requireSafeContractSnapshot({ ...snapshot, records: [event] });
  for (const bad of [
    "CIG BCDCDFDBFE",
    heading.replace("50001", "50002"),
    heading.replace("BCDCDFDBFE", "BABCDEFABC"),
    heading + " CUP C81B21003550002",
    heading + " CIG B123456780",
    heading + " ASSISTENZA",
  ])
    assert.equal(projectDetermination(row(bad)), undefined);
});
test("recognises three internal offices while excluding sensitive and external acts", () => {
  for (const office of [
    "Entrate comunali",
    "Segreteria Generale",
    "Programmazione economico finanziaria",
  ]) {
    assert.equal(
      projectDetermination(row(text, { 1: office })).kind,
      "liquidation",
    );
    assert.equal(
      projectDetermination(row(text, { 1: office, 13: "Altri" })),
      undefined,
    );
    assert.equal(
      projectDetermination(row(text + " CONTENZIOSO", { 1: office })),
      undefined,
    );
  }
  const field = "LAVORI CAMPO DA CALCIO MINORE " + text;
  assert.equal(projectDetermination(row(field)).subject, "Lavori");
  for (const word of ["MINORI", "MINORE", "BENEFICIARI", "FAMIGLIE"]) {
    assert.equal(projectDetermination(row(field + " " + word)), undefined);
  }
});
test("labels only the action evidenced by the heading, never payment", () => {
  for (const [title, kind] of [
    ["Decisione a contrarre, affidamento diretto", "decision"],
    ["Aggiudicazione definitiva", "award"],
    ["Autorizzazione subappalto", "subcontract"],
    ["Approvazione perizia di variante", "change"],
    ["Approvazione del certificato di regolare esecuzione", "regularExecution"],
    ["Approvazione e liquidazione del terzo S.A.L.", "progress"],
    ["Proposta di aggiudicazione definitiva", "other"],
    ["Diniego di autorizzazione subappalto", "other"],
    ["Revoca autorizzazione subappalto", "other"],
    ["Richiesta approvazione perizia di variante", "other"],
    ["Riferimento all'autorizzazione al subappalto", "other"],
    ["Spese per l'approvazione perizia di variante", "other"],
    ["Sospensione aggiudicazione definitiva", "other"],
  ]) {
    const item = projectDetermination(row(title + " C.I.G.: B123456780"));
    assert.equal(item.kind, kind);
    assert.equal(item.direct, kind === "decision");
  }
});
test("retains expired references, rejects changed or missing active evidence, avoids timestamp churn", () => {
  const next = "2026-12-13T10:00:00.000Z";
  const updated = {
    ...record,
    publicationNumber: "2026/4001",
    expiresOn: "2026-12-30",
  };
  assert.equal(mergeObserved(snapshot, next, [record]), snapshot);
  assert.throws(() => mergeObserved(snapshot, now, [record]));
  assert.throws(() =>
    mergeObserved(snapshot, next, [{ ...record, cig: "B123456781" }]),
  );
  assert.throws(() => mergeObserved(snapshot, next, [updated]));
  assert.throws(() => mergeObserved(snapshot, next, []));
  const result = mergeObserved(snapshot, "2026-12-21T10:00:00.000Z", [updated]);
  assert.deepEqual(result.records, [updated, record]);
});
test("an invalid grid cannot replace previously published observations", async () => {
  await assert.rejects(
    collect(
      snapshot,
      async () =>
        new Response("invalid", {
          headers: {
            "content-type": "text/html",
            "set-cookie": "JSESSIONID=TEST",
          },
        }),
    ),
    /grid-total-unavailable/,
  );
  const published = JSON.parse(
    await readFile(
      new URL(
        "../../data/public/contracts/albo-current/latest.json",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  requireSafeContractSnapshot(published);
});
test("extracts only eligible determinations from a validated complete grid and CSV", async () => {
  const header =
    "Proponente,Proponente descrizione,Oggetto,Anno,Numero,Anno registrazione,Numero registrazione,Anno Protocollo,Numero Protocollo,Classifica descrizione,Dirigente descrizione,Assessore descrizione,Data esecutività,Mittente,Numero allegati,Data documento,Data atto,Spesa prevista,Titolo categoria,Titolo sottocategoria,Contenuto,Estremi dei principali documenti ...,Data inizio pubblicazione,Data fine pubblicazione,Url atto";
  const source = new URL(snapshot.officialUrl).origin;
  const entry = source + "/web/trasparenza/papca-ap/-/papca/display/";
  const portlet = "jcitygovalbopubblicazioni_WAR_jcitygovalbiportlet";
  const query = new URLSearchParams({
    p_p_id: portlet,
    p_p_lifecycle: "2",
    p_p_state: "pop_up",
    p_p_mode: "view",
    p_p_resource_id: "exportList",
    p_p_cacheability: "cacheLevelPage",
    [`_${portlet}_format`]: "csv",
    [`_${portlet}_action`]: "mostraLista",
    [`_${portlet}_fromAction`]: "eseguiFiltro",
  });
  const exportUrl = `${source}/web/trasparenza/papca-ap?${query}`;
  const grid = (
    n,
    ids = Array.from({ length: Math.min(n, 20) }, (_, i) => String(i + 100)),
  ) =>
    `Sono stati trovati <strong>${n}</strong> risultati in <strong>${Math.ceil(n / 20)}</strong> pagine.
   <a href='${exportUrl.replaceAll("&", "&amp;")}' class="btn btn-exportcsv">CSV</a>
   ${ids.map((id) => `<a class="master-detail-list-link-a" href="${entry}${id}?p_p_state=pop_up">Atto</a><a class="master-detail-list-link-a" href="${entry}${id}?p_p_state=pop_up">Dettaglio</a>`).join("")}`;
  const csvField = (x) => `"${String(x).replaceAll('"', '""')}"`;

  const municipal = row(text, { 11: "PRIVATE", 24: entry + "100" });
  const external = row("ALTRA DETERMINA CIG G123456789", {
    6: "4001",
    13: "Ente esterno",
    24: entry + "101",
  });
  const csv = [
    header,
    ...[municipal, external].map((fields) => fields.map(csvField).join(",")),
  ].join("\r\n");
  const calls = [];
  const request = async (url, opts) => {
    calls.push(url);
    assert.equal(opts.redirect, "error");
    if (url === snapshot.officialUrl)
      return new Response(grid(2), {
        headers: {
          "content-type": "text/html",
          "set-cookie": "JSESSIONID=TEST",
        },
      });
    assert.equal(url, exportUrl);
    assert.equal(opts.headers.cookie, "JSESSIONID=TEST");
    return new Response(csv, {
      headers: { "content-type": "text/csv; charset=utf-8" },
    });
  };
  const result = await collect(null, request, () => new Date(now));
  assert.deepEqual(calls, [snapshot.officialUrl, exportUrl]);
  assert.deepEqual(result, snapshot);
});

import { reviewBase, reviewDelta } from "./alboReview.mjs";

test("review retains expired pending acts, deduplicates and reconciles partial approval", () => {
  const b = {
    ...record,
    publicationNumber: "2026/4001",
    expiresOn: "2026-12-15",
  };
  const c = { ...record, publicationNumber: "2026/4002", cig: "B123456782" };
  const first = mergeObserved(snapshot, "2026-12-13T10:00:00.000Z", [
    record,
    b,
    c,
  ]);
  const initial = reviewDelta(snapshot, snapshot, first);
  assert.deepEqual([initial.added, initial.pending, initial.cigs], [2, 2, 2]);
  const combined = reviewBase(snapshot, initial.snapshot);
  const next = mergeObserved(combined, "2026-12-16T10:00:00.000Z", [record, c]);
  assert.equal(next, combined);
  const pending = reviewDelta(snapshot, combined, next);
  assert.deepEqual([pending.added, pending.pending], [0, 2]);
  const approved = mergeObserved(snapshot, "2026-12-16T09:00:00.000Z", [
    record,
    c,
  ]);
  const merged = reviewBase(approved, pending.snapshot);
  assert.deepEqual(reviewDelta(approved, merged, merged).snapshot.records, [b]);
  assert.equal(reviewDelta(first, first, first).snapshot, null);
  assert.equal(reviewBase(first, null), first);
  assert.equal(reviewBase(first, pending.snapshot), first);
  assert.throws(() =>
    mergeObserved(combined, "2026-12-16T10:00:00.000Z", [record]),
  );
  assert.throws(() => reviewDelta(snapshot, combined, approved));
});
test("rejects unsafe and conflicting carry-over", () => {
  for (const extra of [{ cig: "B123456782" }, { name: "private" }])
    assert.throws(() =>
      reviewBase(snapshot, { ...snapshot, records: [{ ...record, ...extra }] }),
    );
  assert.throws(() => reviewBase(snapshot, false));
});
test("Albo procurement intake runs independently without write permissions or raw files", async () => {
  const yaml = await readFile(
    new URL("../../.github/workflows/contracts-albo.yml", import.meta.url),
    "utf8",
  );
  assert.match(yaml, /permissions:\s+contents: read\s+actions: read/);
  assert.match(yaml, /cron: "23 9,16 \* \* \*"\s+timezone: "Europe\/Rome"/);
  assert.match(yaml, /branch=main&status=completed/);
  assert.match(yaml, /persist-credentials: false/);
  assert.match(
    yaml,
    /path: \|\s+pending.json\s+albo-current.patch\s+cup-signals.json\s+if-no-files-found: error/,
  );
  assert.doesNotMatch(
    yaml,
    /: write|git push|gh pr|needs:|pull_request_target|sync:anac|submit-data-refresh-pr/,
  );
});

import { cupSignal } from "./alboCurrentContracts.mjs";
import { reviewSignals } from "./alboReview.mjs";
test("review retains only labelled CUPs and flags conflicting or expired observations", () => {
  const cup = "C86F24000150006";
  assert.equal(cupSignal("C.U.P.: " + cup), cup);
  assert.equal(cupSignal(cup), null);
  assert.equal(cupSignal("CUP " + cup + " C81B21003570001"), "ambiguous");
  assert.equal(cupSignal("CUP non disponibile"), "ambiguous");
  const saved = reviewSignals(
    [record],
    [],
    new Map([[record.publicationNumber, cup]]),
  );
  assert.deepEqual(saved, [
    { publicationNumber: record.publicationNumber, cig: record.cig, cup },
  ]);
  assert.deepEqual(reviewSignals([record], saved, new Map()), saved);
  assert.equal(
    reviewSignals(
      [record],
      saved,
      new Map([[record.publicationNumber, null]]),
    )[0].cup,
    "ambiguous",
  );
  assert.throws(() =>
    reviewSignals([record], [{ ...saved[0], cup: "text" }], new Map()),
  );
});
