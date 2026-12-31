import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  classify,
  mergeRegister,
  projectRow,
  requireSafeRegister,
  serialise,
  shouldReplaceRegister,
  vocabularyGaps,
  voci,
} from "./albo-registro.mjs";
import { fromEdition } from "./albo-registro-storia.mjs";

const row = (over = {}) => {
  const r = Array(25).fill("");
  Object.assign(r, {
    1: "Polizia Locale",
    2: "Divieto di utilizzo di fuochi e articoli pirotecnici",
    3: "2026",
    4: "57",
    5: "2026",
    6: "4280",
    16: "24/12/2026",
    18: "ATTI AMMINISTRATIVI",
    19: "ORDINANZA SINDACALE",
    22: "24/12/2026",
    23: "08/01/2027",
    24: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/297812",
    ...over,
  });
  return r;
};

test("ogni riga dell’Albo diventa un record con tipo, ufficio, atto e argomento", () => {
  assert.deepEqual(projectRow(row()), {
    number: "2026/4280",
    start: "2026-12-24",
    end: "2027-01-08",
    kind: "ordinanza-sindacale",
    office: "polizia-locale",
    act: { number: "57", date: "2026-12-24" },
    topic: "fuochi",
    detail: 297812,
    source: "jcitygov",
  });
});

test("notifiche e stato civile restano presenti, senza ufficio, atto, argomento o rimando", () => {
  for (const [type, kind] of [
    ["ART.140 CPC (CODICE PROCEDURA CIVILE)", "notifica"],
    ["PUBBLICAZIONE DI MATRIMONIO", "matrimonio"],
    ["CAMBIO NOME/COGNOME", "nome"],
    ["TIPO MAI VISTO", "altro"],
  ]) {
    const record = projectRow(row({ 2: "ROSSI MARIO E BIANCHI ANNA", 18: "PUBBLICAZIONI GENERALI", 19: type }));
    assert.deepEqual(Object.keys(record), ["number", "start", "end", "kind", "source"]);
    assert.equal(record.kind, kind);
    assert.doesNotMatch(JSON.stringify(record), /ROSSI|BIANCHI/i);
  }
});

test("un atto che racconta una persona non rimanda alla scheda", () => {
  const record = projectRow(row({ 2: "Mobilità volontaria del dipendente Mario Rossi", 19: "DETERMINAZIONE" }));
  assert.equal(record.topic, "personale");
  assert.equal(record.detail, undefined);
  assert.doesNotMatch(JSON.stringify(record), /Rossi/i);
});

test("un ente esterno non presta il suo numero agli atti del Comune", () => {
  const record = projectRow(row({ 13: "Prefettura", 19: "ORDINANZA SERVIZI CIMITERIALI", 2: "Ordinanza cimiteriale" }));
  assert.equal(record.office, "altro-ente");
  assert.equal(record.act, undefined);
});

test("un numero già visto resta anche quando il Comune toglie l’atto", () => {
  const old = projectRow(row({ 6: "4000", 22: "01/12/2026", 23: "16/12/2026" }));
  const fresh = projectRow(row());
  const next = mergeRegister("2026-12-25T10:00:00.000Z", [old], [fresh]);
  assert.deepEqual(next.records.map((r) => r.number), ["2026/4280", "2026/4000"]);
  assert.deepEqual(requireSafeRegister(JSON.parse(serialise(next))), next);
});

test("un campo fuori dal vocabolario ferma il salvataggio", () => {
  const safe = projectRow(row());
  for (const bad of [
    { ...safe, subject: "testo" },
    { ...safe, topic: "inventato" },
    { ...safe, office: "Mario Rossi" },
    { ...safe, kind: "notifica" },
    { ...safe, end: "2026-12-01" },
    { ...safe, act: { number: "57", date: "2026-12-24", note: "x" } },
  ])
    assert.throws(() => mergeRegister("2026-12-25T10:00:00.000Z", [bad]), /albo-registro/);
});

test("la storia recupera solo ciò che era ancora pubblico", () => {
  const item = {
    publication_number: "2026/2800",
    publication_start: "2026-08-28",
    publication_end: "2026-09-12",
    act_type: "DETERMINAZIONE DIRIGENZIALE",
    office: "SETTORE TECNICO",
    act_number: "1400",
    act_date: "2026-08-27",
    subject: "Liquidazione asilo nido",
    public_visibility: "publishable",
  };
  assert.equal(fromEdition(item).topic, "asilo");
  assert.equal(fromEdition({ ...item, public_visibility: "publishable_with_minimisation" }).topic, undefined);
  const hidden = { ...item, act_type: null, classification: { act_category: { id: "stato_civile" } } };
  assert.deepEqual(Object.keys(fromEdition(hidden)), ["number", "start", "end", "kind", "source"]);
});

test("il vocabolario è chiuso: identificativi unici, temi noti, regole valide", () => {
  const themes = new Set(voci.temi.map((t) => t.id));
  for (const list of [voci.tipi, voci.uffici, voci.temi, voci.argomenti])
    assert.equal(new Set(list.map((x) => x.id)).size, list.length);
  for (const topic of voci.argomenti) {
    assert.ok(themes.has(topic.tema), topic.id);
    assert.doesNotThrow(() => new RegExp(topic.regola));
  }
  assert.equal(classify({ type: "Delibera di Giunta" }).kind, "delibera-giunta");
});

test("una parola dentro un’altra non decide l’argomento", () => {
  const topic = (subject, type = "DETERMINAZIONE") => classify({ type, subject }).topic;
  assert.equal(topic("Approvazione piano attuativo denominato P.A.U. Esempio, via San Basilio"), "urbanistica");
  assert.notEqual(topic("Procedura di selezione pubblica"), "elezioni");
  assert.notEqual(topic("Regione Basilicata, presa d'atto"), "asilo");
  assert.equal(topic("Noleggio luminarie per le feste patronali"), "eventi");
  assert.equal(topic("Noleggio luminarie"), "natale");
  assert.equal(topic("Ricorso c/ Agenzia delle entrate riscossione. Costituzione in giudizio"), "contenzioso");
  assert.equal(topic("Carta dei servizi del Settore Avvocatura"), "carta-servizi");
  assert.equal(topic("Ricorso alla procedura di riequilibrio finanziario"), "bilancio");
  assert.equal(topic("Convocazione IV Commissione. Calendario lavori", "Convocazione Commissione Consiliare"), "organi");
});

test("il riepilogo per il vocabolario non riporta oggetti né nomi isolati", () => {
  const rows = [row({ 2: "Qwertyuiop Rossi", 19: "DETERMINAZIONE" }), row()];
  const report = vocabularyGaps(rows);
  assert.equal(report.withoutTopic, 1);
  assert.doesNotMatch(JSON.stringify(report), /rossi|qwerty/i);
});

test("il registro pubblicato è valido", () => {
  requireSafeRegister(
    JSON.parse(readFileSync(new URL("../data/public/albo/registro.json", import.meta.url), "utf8")),
  );
});


test("la sola scadenza verificata aggiorna la lettura senza rimuovere atti", () => {
  const expired = projectRow(row({6: "4281", 22: "13/12/2026", 23: "28/12/2026"}));
  const current = projectRow(row());
  const saved = mergeRegister("2026-12-28T15:42:03.231Z", [expired, current]);
  // In Rome this instant is already 29 December; the inclusive end day is gone.
  const next = mergeRegister("2026-12-28T23:05:00.000Z", saved.records, [current]);
  assert.deepEqual(next.records, saved.records);
  assert.equal(shouldReplaceRegister(saved, next, [current]), true);
  const later = mergeRegister("2026-12-29T08:00:00.000Z", next.records, [current]);
  assert.equal(shouldReplaceRegister(next, later, [current]), false);
  const sameDay = mergeRegister("2026-12-28T20:00:00.000Z", saved.records, [expired, current]);
  assert.equal(shouldReplaceRegister(saved, sameDay, [expired, current]), false);
  // A silent early withdrawal on the same Rome day is not an unchanged source.
  assert.throws(() => shouldReplaceRegister(saved, sameDay, [current]), /finestra non riconciliata/);
  assert.throws(() => shouldReplaceRegister(next, later, [expired]), /finestra non riconciliata/);
  assert.throws(() => shouldReplaceRegister(saved, next, []), /finestra non riconciliata/);
  assert.throws(() => shouldReplaceRegister(saved, next, [expired]), /finestra non riconciliata/);
  assert.throws(() => shouldReplaceRegister(saved, next, [current, current]), /finestra non riconciliata/);
  assert.throws(() => shouldReplaceRegister(next, saved, [current]), /lettura non successiva/);
  const addition = projectRow(row({6:"4282"}));
  const added = mergeRegister("2026-12-29T08:00:00.000Z", next.records, [current, addition]);
  assert.equal(shouldReplaceRegister(next, added, [current, addition]), true);
});

test("una nuova riga non nasconde un atto ancora attivo mancante", () => {
  const prior = projectRow(row());
  const addition = projectRow(row({6: "4282"}));
  const saved = mergeRegister("2026-12-29T08:00:00.000Z", [prior]);
  const next = mergeRegister("2026-12-29T09:00:00.000Z", saved.records, [addition]);
  assert.throws(() => shouldReplaceRegister(saved, next, [addition]), /finestra non riconciliata/);
  assert.throws(() => shouldReplaceRegister(saved, next, [prior, addition, addition]), /finestra non riconciliata/);
  assert.equal(shouldReplaceRegister(saved, next, [prior, addition]), true);
});

test("una riga nuova fuori finestra non diventa una lettura riconciliata", () => {
  const prior = projectRow(row());
  const expired = projectRow(row({6: "4282", 22: "13/12/2026", 23: "28/12/2026"}));
  const saved = mergeRegister("2026-12-29T08:00:00.000Z", [prior]);
  const next = mergeRegister("2026-12-29T09:00:00.000Z", saved.records, [prior, expired]);
  assert.throws(() => shouldReplaceRegister(saved, next, [prior, expired]), /finestra non riconciliata/);
});

test("una rettifica durante una lettura completa resta proponibile", () => {
  const prior = projectRow(row());
  const corrected = {...prior, end: "2027-01-09"};
  const saved = mergeRegister("2026-12-29T08:00:00.000Z", [prior]);
  const next = mergeRegister("2026-12-29T09:00:00.000Z", saved.records, [corrected]);
  assert.equal(shouldReplaceRegister(saved, next, [corrected]), true);
});
