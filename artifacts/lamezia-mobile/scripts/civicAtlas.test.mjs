import test from "node:test";
import assert from "node:assert/strict";
import mobile from "../lib/civicAtlas.ts";
import { filterAtlas } from "../../../lib/civic-atlas/src/query.ts";

const { atlasLink, atlasRows, searchAtlas, territoryComparisonUrl } = mobile;
const place = (kind, label, parentId) => ({ kind, label, parentId });
const district = "quartiere:sambiase";
const building = "edificio:test";
const section = "sez:0791600000001";
const sheet = "foglio:12";
const index = {
  version: "1+test",
  places: {
    [district]: place("quartiere", "Sambiase"),
    [building]: {
      ...place("edificio", "Teatro", district),
      street: { id: "anncsu:101" },
      lat: 38.96,
      lon: 16.28,
    },
    "anncsu:101": place("strada", "Via dell'Unità"),
    "anncsu:102": place("strada", "Via di prova"),
    "loc:test": place("localita", "Località di prova"),
    "sez:0791600000011": place("microarea", "Sezione censuaria 11", district),
    [section]: {
      ...place("microarea", "Sezione censuaria 1", district),
      bounds: [[38.94, 16.27], [38.98, 16.29]],
    },
    [sheet]: place("microarea", "Foglio catastale 12"),
  },
  records: [
    { id: "a", placeIds: [district, building], themes: [{ id: "t", label: "Cultura" }] },
    { id: "b", placeIds: [district], themes: [] },
  ],
};

test("keeps the web counts and makes empty places independently searchable", () => {
  const { luogo, unreferenced, argomento } = atlasRows(index);
  const all = [...luogo, ...unreferenced];
  assert.equal(all.length, Object.keys(index.places).length);
  assert.equal(new Set(all.map(({ id }) => id)).size, all.length);
  for (const { id, count } of all) {
    const query = new URLSearchParams({ luogo: id });
    assert.equal(count, filterAtlas(index, query).length);
  }
  assert.equal(luogo.find((item) => item.id === district).count, 2);
  assert.ok(luogo.every(({ count }) => count > 0));
  assert.ok(unreferenced.every(({ count }) => count === 0));
  assert.equal(unreferenced.find((item) => item.id === section).map, true);
  assert.equal(unreferenced.find((item) => item.id === sheet).map, false);
  assert.equal(argomento[0].count, 1);
  assert.equal(argomento[0].map, true);
  assert.equal(searchAtlas(luogo, "sezione").length, 0);
  assert.deepEqual(searchAtlas(all, "sezione 1").map(({ id }) => id), [section]);
  assert.deepEqual(searchAtlas(all, "0791600000001").map(({ id }) => id), [section]);
  assert.equal(searchAtlas(all, "foglio 12")[0].id, sheet);
  assert.equal(searchAtlas(all, "via unita")[0].id, "anncsu:101");
});

test("opens only the official memory, comparison and map routes and encodes place ids", () => {
  const site = "https://lamezia-trasparente.pages.dev";
  assert.equal(territoryComparisonUrl, site + "/temi?vista=territori");
  assert.equal(atlasLink("luogo", sheet), site + "/temi?luogo=foglio%3A12");
  assert.equal(
    atlasLink("luogo", "x&anno=2025", true),
    site + "/atlante-territoriale?menzioni=1&luogo=x%26anno%3D2025",
  );
  assert.equal(atlasLink("argomento", "t"), site + "/temi?argomento=t");
});
