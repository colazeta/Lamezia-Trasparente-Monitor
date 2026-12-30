import assert from "node:assert/strict";
import { test } from "node:test";
import {
  normalizePersonName,
  parseOrganoMembers,
  parsePolitici,
} from "./check-institutional-roster";

test("parsePolitici accepts current headings and legacy paragraphs", () => {
  for (const tag of ["p", "h3", "h4"]) {
    const html = `
      <a href="https://example.test/branca-oscar" class="custom-link-reference">
        <${tag} class="card-title h5"> Branca Oscar </${tag}>
      </a>
      <div class="card-text text-sans-serif"><p>Consigliere comunale</p></div>
    `;
    assert.deepEqual(parsePolitici(html), [
      {
        profileUrl: "https://example.test/branca-oscar",
        name: "Branca Oscar",
        roleTitle: "Consigliere comunale",
      },
    ]);
  }
});

test("parseOrganoMembers accepts current headings and legacy paragraphs", () => {
  for (const tag of ["p", "h3", "h4"]) {
    const html = `
      <h2>Persone che compongono la struttura </h2>
      <a href="https://example.test/mario-murone" class="custom-link-reference">
        <${tag} class="card-title h5"> Mario  Murone </${tag}>
      </a>
      <h2>Sede principale</h2>
    `;
    assert.deepEqual(parseOrganoMembers(html), [
      {
        profileUrl: "https://example.test/mario-murone",
        name: "Mario Murone",
        slug: null,
      },
    ]);
  }
});

test("normalizePersonName ignores display order but preserves identity tokens", () => {
  assert.equal(
    normalizePersonName("Colosimo Adelaide"),
    normalizePersonName("Adelaide Colosimo"),
  );
  assert.notEqual(
    normalizePersonName("Adelaide Colosimo"),
    normalizePersonName("Adelaide Colosimo Rossi"),
  );
});

test("parseOrganoMembers preserves the required section guard", () => {
  assert.throws(
    () => parseOrganoMembers("<h2>Contenuto assente</h2>"),
    /Missing 'Persone che compongono la struttura' section/,
  );
});
