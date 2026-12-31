import assert from "node:assert/strict";
import test from "node:test";
import { entries } from "../src/data/vocabolario";
import { civicKnowledge, committeeNumeral, executiveAct, lessonWords } from "./civic-knowledge";

test("numero e data di una delibera si leggono solo dalla forma attesa", () => {
  assert.deepEqual(executiveAct("Deliberazione di Giunta comunale n. 76 del 10 marzo 2022"), {
    number: "76",
    date: "2022-03-10",
  });
  assert.equal(executiveAct("Deliberazione di Giunta comunale n. 76 del 2022"), null);
  assert.equal(executiveAct("Deliberazione di Giunta comunale n. 76 del 10 brumaio 2022"), null);
  assert.equal(executiveAct(undefined), null);
});

test("una seduta di due commissioni non ha un solo numero", () => {
  assert.equal(committeeNumeral("IV Commissione consiliare permanente — seduta del 1° ottobre 2026"), "IV");
  assert.equal(committeeNumeral("III e IV Commissioni consiliari — seduta del 7 settembre 2026"), undefined);
});

test("una lezione prende le parole dallo stesso documento, non da grafie uguali altrove", () => {
  const url = "https://www.sambiase.com/documenti/proverbi.pdf#page=1";
  assert.deepEqual(
    lessonWords("*A gallina* chi camina porta *la vozza chjina*.", url).sort(),
    ["gallina", "vozza-gozzo"],
  );
  assert.deepEqual(lessonWords("A gallina chi camina", "https://example.org/altro.pdf"), []);
});

test("ogni archivio porta schede con una fonte e rimandi che esistono", async () => {
  const k = await civicKnowledge([
    { id: "x", kind: "council", day: "2026-07-21", title: "Consiglio comunale", evidence: null },
  ] as unknown as Parameters<typeof civicKnowledge>[0]);
  assert.equal(k.bodies.length, 9);
  assert.equal(new Set(k.bodies.map((b) => b.numeral).filter(Boolean)).size, 7);
  for (const { source } of [...k.bodies, ...k.assets, ...k.words, ...k.texts, ...k.lessons, ...k.products])
    assert.match(source, /^https?:\/\//);
  const words = new Set(entries.map((e) => e.id));
  for (const t of k.texts) for (const id of t.words) assert.ok(words.has(id), id);
  const publishers = new Set(k.sources.map((s) => s.id));
  for (const d of k.datasets) assert.ok(publishers.has(d.source), d.id);
  assert.equal(new Set(k.traditions.map((t) => t.href)).size, k.traditions.length);
  for (const t of k.traditions) assert.ok(t.sources.length, t.id);
  // Only titles leave the collections: never a verse or a testimony.
  assert.deepEqual(
    Object.keys(k.texts[0]).sort(),
    ["attested", "genre", "href", "id", "source", "title", "words"],
  );
});
