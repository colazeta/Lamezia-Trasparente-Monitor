import assert from "node:assert/strict";
import metadata from "../../../data/processed/territorio/istat_sezioni_censimento_lamezia.metadata.json";
import { sections } from "../../../lib/civic-atlas/src/geo-data.generated";
import { sectionAreas } from "../../../lib/civic-atlas/src/geo-sections";
import type {
  PopulationArea,
  PopulationContext,
} from "../../../lib/civic-atlas/src/population";

type Count = number | null;
type CensusFeature = {
  properties: {
    sezione_censimento_id: string;
    istat_municipal_code: string;
    istat_location_2021: { loc21_id: string; tipo_loc: number };
    matched_istat_2021_variables: boolean;
    matched_istat_2023_variables: boolean;
    indicators_istat_2021: { pop21: Count };
    indicators_istat_2023: {
      p1: Count;
      popolazione_totale: Count;
      popolazione_0_14: Count;
      popolazione_65_piu: Count;
    };
  };
};

function emptyArea(): PopulationArea {
  return {
    sections: 0,
    covered: 0,
    previousCovered: 0,
    population: null,
    previous: null,
    children: null,
    seniors: null,
    matched: 0,
    comparablePopulation: null,
    comparablePrevious: null,
  };
}

function checkCount(value: Count, matched: boolean, id: string) {
  assert(
    matched === true
      ? value !== null && Number.isSafeInteger(value) && value >= 0
      : matched === false && value === null,
    "Invalid census count or coverage flag for " + id,
  );
}

// The source explicitly distinguishes an unmatched row from a true zero.
// Do not fill missing sections from the municipality's separate annual series.
function accumulate(area: PopulationArea, row: CensusFeature["properties"]) {
  const { pop21 } = row.indicators_istat_2021;
  const { p1, popolazione_0_14, popolazione_65_piu } =
    row.indicators_istat_2023;
  area.sections++;
  if (pop21 !== null) {
    area.previousCovered++;
    area.previous = (area.previous ?? 0) + pop21;
  }
  if (p1 !== null && popolazione_0_14 !== null && popolazione_65_piu !== null) {
    area.covered++;
    area.population = (area.population ?? 0) + p1;
    area.children = (area.children ?? 0) + popolazione_0_14;
    area.seniors = (area.seniors ?? 0) + popolazione_65_piu;
    if (pop21 !== null) {
      area.matched++;
      area.comparablePopulation = (area.comparablePopulation ?? 0) + p1;
      area.comparablePrevious = (area.comparablePrevious ?? 0) + pop21;
    }
  }
}

/** Reuse the same 2021 section identities as the geographic index.
 * A location of type 4 is counted at section and city level only. No totals
 * are copied to a school, a street or either half of Nicastro–Sambiase.
 */
export function populationContext(
  features: readonly CensusFeature[],
): PopulationContext {
  const city = emptyArea();
  const byPlace: PopulationContext["byPlace"] = {};
  assert.equal(metadata.istatMunicipalCode, "079160");
  assert.equal(metadata.sourceYearDetails.geometries, 2021);
  assert.equal(metadata.sourceYearDetails.variables2021, 2021);
  assert.equal(metadata.sourceYearDetails.variables, 2023);
  for (const { properties: row } of features) {
    const id = row.sezione_censimento_id;
    const { loc21_id: loc, tipo_loc: kind } = row.istat_location_2021;
    assert.equal(row.istat_municipal_code, metadata.istatMunicipalCode);
    assert(
      typeof id === "string" && Object.hasOwn(sections, id),
      "Unknown section " + id,
    );
    assert(!byPlace["sez:" + id], "Duplicate section " + id);
    assert(
      typeof loc === "string" && /^079160[1-4]\d{4}$/.test(loc),
      "Invalid locality for " + id,
    );
    assert.equal(kind, Number(loc[6]), "Invalid locality type for " + id);
    assert.equal(
      sections[id][0],
      kind === 4 ? null : loc,
      "Mismatched locality for " + id,
    );

    const { p1, popolazione_totale, popolazione_0_14, popolazione_65_piu } =
      row.indicators_istat_2023;
    checkCount(
      row.indicators_istat_2021.pop21,
      row.matched_istat_2021_variables,
      id,
    );
    for (const n of [p1, popolazione_0_14, popolazione_65_piu])
      checkCount(n, row.matched_istat_2023_variables, id);
    assert.equal(p1, popolazione_totale, "Mismatched population for " + id);
    if (p1 !== null && popolazione_0_14 !== null && popolazione_65_piu !== null)
      assert(
        popolazione_0_14 + popolazione_65_piu <= p1,
        "Invalid age totals for " + id,
      );

    accumulate(city, row);
    for (const key of sectionAreas(id))
      accumulate((byPlace[key] ??= emptyArea()), row);
  }
  assert.equal(
    city.sections,
    Object.keys(sections).length,
    "Incomplete geographical coverage",
  );
  assert.equal(city.sections, metadata.counts.outputFeatures);
  assert.equal(city.covered, metadata.counts.matchedVariables);
  assert.equal(city.previousCovered, metadata.counts.matched2021);
  assert.equal(city.matched, metadata.counts.matchedBoth);
  return {
    city,
    byPlace,
    source: {
      label: "ISTAT · sezioni di censimento 2021 e 2023, geografie 2021",
      url: metadata.sourcePages.variables,
    },
  };
}

/** The same count over any group of whole sections, such as an analysis zone. */
export function populationOf(rows: readonly CensusFeature[]) {
  const area = emptyArea();
  for (const { properties } of rows) accumulate(area, properties);
  return area;
}
export type { CensusFeature };
