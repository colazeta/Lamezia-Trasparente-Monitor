import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";

import {
  CURRENT_COUNCIL_SOURCE,
  CURRENT_GIUNTA_SOURCE,
  INSTITUTIONAL_POLITICI_SOURCE,
} from "../lib/db/src/institutional-officials-data";

import {
  parseOrganoMembers,
  parsePolitici,
} from "./institutional-roster-parser";

function politiciCard(tag: "p" | "h3" | "h4", name: string, role: string): string {
  return `
    <a href="https://www.comune.lamezia-terme.cz.it/it/persone/esempio"
       class="custom-link-reference">
      <${tag} class="card-title h5  ">
        ${name}
      </${tag}>
    </a>
    <div class="card-text text-sans-serif">
      <p>${role}</p>
    </div>
  `;
}

function organoPage(tag: "p" | "h3" | "h4", name: string): string {
  return `
    <h2>Persone che compongono la struttura </h2>
    <a href="https://www.comune.lamezia-terme.cz.it/it/persone/murone-mario"
       class="custom-link-reference">
      <${tag} class="card-title h5  pnrr-title   no-bold ">
        ${name}
      </${tag}>
    </a>
    <h2>Sede principale </h2>
  `;
}

test("parses Politici cards with legacy p.card-title markup", () => {
  const parsed = parsePolitici(
    politiciCard("p", "Branca Oscar", "Consigliere comunale"),
  );
  assert.deepEqual(parsed, [
    {
      profileUrl: "https://www.comune.lamezia-terme.cz.it/it/persone/esempio",
      name: "Branca Oscar",
      roleTitle: "Consigliere comunale",
    },
  ]);
});

test("parses Politici cards with current h4.card-title markup", () => {
  const parsed = parsePolitici(
    politiciCard("h4", "Gatto Rachele Vanessa", "Assessore"),
  );
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0]?.name, "Gatto Rachele Vanessa");
  assert.equal(parsed[0]?.roleTitle, "Assessore");
});

test("parses Giunta and Consiglio cards with current h3.card-title markup", () => {
  const parsed = parseOrganoMembers(organoPage("h3", "Mario  Murone"));
  assert.deepEqual(parsed, [
    {
      profileUrl:
        "https://www.comune.lamezia-terme.cz.it/it/persone/murone-mario",
      name: "Mario Murone",
    },
  ]);
});

test("still parses organo cards that keep the legacy p.card-title markup", () => {
  const parsed = parseOrganoMembers(organoPage("p", "Mario Murone"));
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0]?.name, "Mario Murone");
});

// The current roster and its visible consultation date describe the same
// retained official evidence, rather than a separate individual profile.
test("current roster source dates match the retained official snapshot", async () => {
  const snapshot = JSON.parse(
    await readFile(
      new URL("../data/sources/organi-istituzionali-source-snapshot.json", import.meta.url),
      "utf8",
    ),
  ) as { checkedAt: string };
  assert.deepEqual(
    [
      INSTITUTIONAL_POLITICI_SOURCE.checkedAt,
      CURRENT_COUNCIL_SOURCE.checkedAt,
      CURRENT_GIUNTA_SOURCE.checkedAt,
    ],
    [snapshot.checkedAt, snapshot.checkedAt, snapshot.checkedAt],
  );
});
