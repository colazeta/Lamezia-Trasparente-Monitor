import type { CivicSource } from "./types";

/**
 * ISTAT census sections, 2021 geography. Counts cover only the sections
 * with data in the stated edition. A missing count is never an observed zero.
 */
export type PopulationArea = {
  /** All geographical sections, including those with no published counts. */
  sections: number;
  /** Sections contributing to the 2023 / 2021 counts respectively. */
  covered: number;
  previousCovered: number;
  population: number | null;
  previous: number | null;
  /** 2023 residents aged 0–14 and 65+. */
  children: number | null;
  seniors: number | null;
  /** Use only this common perimeter when comparing the two editions. */
  matched: number;
  comparablePopulation: number | null;
  comparablePrevious: number | null;
};

export type PopulationContext = {
  /** Keys are census sections and named ISTAT localities only. */
  byPlace: Record<string, PopulationArea>;
  /** All sections, including scattered dwellings. Not the civil registry. */
  city: PopulationArea;
  source: CivicSource;
};
