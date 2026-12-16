import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { populationContext } from "./civic-population";

const source = new URL(
  "../../../data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
  import.meta.url,
);
const features: Parameters<typeof populationContext>[0] = JSON.parse(
  readFileSync(source, "utf8"),
).features;
const { byPlace, city, source: citation } = populationContext(features);

test("census counts reproduce the published coverage and compare only paired sections", () => {
  // Documented reference counts in docs/data-sources/istat-sezioni-censimento-lamezia-qa.md.
  assert.deepEqual(city, {
    sections: 317,
    covered: 246,
    previousCovered: 249,
    matched: 242,
    population: 67240,
    previous: 67409,
    children: 9010,
    seniors: 14630,
    comparablePopulation: 66833,
    comparablePrevious: 67407,
  });
  assert.equal(
    citation.url,
    "https://www.istat.it/notizia/dati-per-sezioni-di-censimento/",
  );
  const singleEdition = byPlace["sez:0791600000470"];
  assert.equal(singleEdition.population, 404);
  assert.equal(singleEdition.previous, null);
  assert.equal(singleEdition.matched, 0);
  assert.equal(singleEdition.comparablePrevious, null);
  assert.equal(singleEdition.comparablePopulation, null);
});

test("disjoint locality totals exclude scattered dwellings, without splitting historical quarters", () => {
  const localities = Object.entries(byPlace).filter(([id]) =>
    id.startsWith("loc:"),
  );
  assert.equal(localities.length, 69);
  assert.equal(
    localities.reduce((n, [, v]) => n + v.sections, 0),
    218,
  );
  assert.equal(
    localities.reduce((n, [, v]) => n + v.covered, 0),
    191,
  );
  assert.equal(
    localities.reduce((n, [, v]) => n + (v.population ?? 0), 0),
    62042,
  );
  assert.equal(byPlace["sez:0791600000078"].population, 222);
  assert(
    !Object.keys(byPlace).some(
      (id) => id.startsWith("loc:0791604") || id.startsWith("quartiere:"),
    ),
  );
  assert.deepEqual(byPlace["loc:07916010008"], {
    sections: 103,
    covered: 88,
    previousCovered: 90,
    matched: 87,
    population: 51331,
    previous: 51780,
    children: 6618,
    seniors: 11541,
    comparablePopulation: 50927,
    comparablePrevious: 51780,
  });
});

test("keeps unavailable sections separate from actual zeroes and small populations", () => {
  const areas = Object.entries(byPlace).filter(([id]) => id.startsWith("sez:"));
  assert.equal(areas.filter(([, a]) => a.population === 0).length, 22);
  assert.equal(areas.filter(([, a]) => a.population === null).length, 71);
  assert.equal(byPlace["loc:07916030003"].population, null);
  assert.equal(byPlace["loc:07916030003"].seniors, null);
  assert.equal(byPlace["loc:07916030013"].population, 0);
  assert.equal(byPlace["loc:07916030013"].children, 0);
  assert.equal(byPlace["loc:07916020248"].population, 1);
});

test("rejects duplicated, partial, unrelated or inconsistent census input", () => {
  assert.throws(
    () => populationContext([...features, features[0]]),
    /Duplicate section/,
  );
  assert.throws(
    () => populationContext(features.slice(1)),
    /Incomplete geographical coverage/,
  );
  const change = (patch: Partial<(typeof features)[number]["properties"]>) =>
    populationContext([
      { properties: { ...features[0].properties, ...patch } },
      ...features.slice(1),
    ]);
  assert.throws(() => change({ istat_municipal_code: "079161" }));
  assert.throws(
    () => change({ sezione_censimento_id: "0791609999999" }),
    /Unknown section/,
  );
  assert.throws(
    () =>
      change({ istat_location_2021: { loc21_id: "07916010001", tipo_loc: 1 } }),
    /Mismatched locality/,
  );
  assert.throws(
    () => change({ matched_istat_2023_variables: false }),
    /Invalid census count/,
  );
  assert.throws(
    () => change({ indicators_istat_2021: { pop21: -1 } }),
    /Invalid census count/,
  );
  assert.throws(
    () =>
      change({
        indicators_istat_2023: {
          p1: 5,
          popolazione_totale: 5,
          popolazione_0_14: 4,
          popolazione_65_piu: 3,
        },
      }),
    /Invalid age totals/,
  );
});
