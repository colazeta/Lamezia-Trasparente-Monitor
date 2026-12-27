import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const { lessons, sources } = JSON.parse(readFileSync(new URL("../src/data/grammatica.json", import.meta.url), "utf8"));
const unique = values => new Set(values.map(v => v.toLowerCase().trim())).size === values.length;
const filled = str => typeof str === "string" && str.trim().length > 0;
assert(lessons.length >= 9 && unique(lessons.map(l => l.id)) && unique(lessons.map(l => l.question)));
for (const l of lessons) {
  const s = sources[l.source];
  assert(/^[a-z0-9-]+$/.test(l.id) && s && [s.area, s.credit, s.url].every(filled), l.id);
  assert.equal(new URL(s.url).protocol, "https:");
  assert([l.topic, l.title, l.quote, l.translation, l.question, l.feedback].every(filled), l.id);
  assert(l.quote.split("*").length % 2 === 1 && !/[<>]/.test(l.quote), l.id);
  assert(Array.isArray(l.notes) && l.notes.length && l.notes.every(filled), l.id);
  assert(Array.isArray(l.options) && l.options.length >= 2 && l.options.every(filled) && unique(l.options), l.id);
  assert(Number.isInteger(l.answer) && l.answer >= 0 && l.answer < l.options.length, l.id);
}
console.log(lessons.length, "lezioni verificate");
