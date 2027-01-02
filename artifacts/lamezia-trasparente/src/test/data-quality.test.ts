import { describe, expect, it } from "vitest";

import { DATA_SOURCES } from "@/data/dataSources";
import {
  DATA_QUALITY_EXCLUDED_SOURCE_NAMES,
  DATA_QUALITY_MATRIX,
} from "@/data/dataQuality";

describe("data quality matrix coverage", () => {
  it("keeps the registered statistical sources and their data-quality notes exhaustive", () => {
    const names = DATA_SOURCES.map(source => source.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names).toEqual(expect.arrayContaining([
      "Albo Pretorio corrente — JCityGov", "Albo Pretorio storico — Tinnvision",
      "ISTAT — Demo demografia e popolazione residente", "ISTAT — Bilancio demografico mensile (D7B)",
      "Assaeroporti — Traffico aeroportuale mensile", "ISPRA — Catasto dei rifiuti comunali",
      "ISPRA — Rapporto Rifiuti Urbani (confronto territoriale)",
      "MIMIT — Prezzi carburanti e anagrafica impianti", "Open-Meteo — Serie climatica giornaliera (ERA5)",
    ]));
    const airport = DATA_QUALITY_MATRIX.find(row => row.sourceName === "Assaeroporti — Traffico aeroportuale mensile")!;
    expect(airport.lastKnownUpdate).toContain("non prova di un controllo dell’ultima edizione");
    const mimit = DATA_QUALITY_MATRIX.find(row => row.sourceName === "MIMIT — Prezzi carburanti e anagrafica impianti")!;
    expect(mimit.lastKnownUpdate).toContain("non attesta l’orario");
    expect(DATA_QUALITY_MATRIX.find(row => row.sourceName === "Albo Pretorio storico — Tinnvision")?.lastKnownUpdate).toContain("non è la rilevazione corrente");
  });

  it("covers every censused data source or documents an explicit exclusion", () => {
    const sourceNames = DATA_SOURCES.map((source) => source.name);
    const matrixNames = DATA_QUALITY_MATRIX.map((row) => row.sourceName);
    const excludedNames = [...DATA_QUALITY_EXCLUDED_SOURCE_NAMES];
    const representedNames = new Set([...matrixNames, ...excludedNames]);

    const missingNames = sourceNames.filter(
      (name) => !representedNames.has(name),
    );
    const unknownMatrixNames = matrixNames.filter(
      (name) => !sourceNames.includes(name),
    );
    const unknownExcludedNames = excludedNames.filter(
      (name) => !sourceNames.includes(name),
    );
    const duplicateMatrixNames = matrixNames.filter(
      (name, index) => matrixNames.indexOf(name) !== index,
    );
    const excludedButCoveredNames = excludedNames.filter((name) =>
      matrixNames.includes(name),
    );

    expect(
      missingNames,
      "Sources without a quality row or explicit exclusion",
    ).toEqual([]);
    expect(
      unknownMatrixNames,
      "Quality rows not present in DATA_SOURCES",
    ).toEqual([]);
    expect(
      unknownExcludedNames,
      "Exclusions not present in DATA_SOURCES",
    ).toEqual([]);
    expect(duplicateMatrixNames, "Duplicate quality rows").toEqual([]);
    expect(
      excludedButCoveredNames,
      "Sources must be either covered or excluded, not both",
    ).toEqual([]);
  });
});
