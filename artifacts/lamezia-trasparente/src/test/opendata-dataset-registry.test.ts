import { describe, expect, it } from "vitest";
import climateMetadata from "../data/generated/lameziaClimateDaily.metadata.json";

import {
  buildOpenDataCatalogStatistics,
  getOpenDataDatasetFormats,
  OPEN_DATA_DATASET_REGISTRY,
  OPEN_DATA_SOURCE_REGISTRY,
  OPEN_DATA_THEME_LIBRARY,
} from "../data/openDataDatasetRegistry";

describe("OpenData canonical dataset registry", () => {
  it("keeps one structural registration for every curated dataset", () => {
    const ids = OPEN_DATA_DATASET_REGISTRY.map((dataset) => dataset.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(OPEN_DATA_DATASET_REGISTRY).toHaveLength(11);
    expect(
      OPEN_DATA_DATASET_REGISTRY.every(
        (dataset) => dataset.layer === "canonical",
      ),
    ).toBe(true);
  });

  it("links every dataset to a known theme, source and family", () => {
    const themeIds = new Set(OPEN_DATA_THEME_LIBRARY.map((theme) => theme.id));
    const sourceIds = new Set(
      OPEN_DATA_SOURCE_REGISTRY.map((source) => source.id),
    );

    for (const dataset of OPEN_DATA_DATASET_REGISTRY) {
      expect(themeIds.has(dataset.themeId)).toBe(true);
      expect(sourceIds.has(dataset.sourceId)).toBe(true);
      expect(dataset.familyId).toBeTruthy();
      expect(dataset.familyLabel).toBeTruthy();
      expect(getOpenDataDatasetFormats(dataset).length).toBeGreaterThan(0);
      expect(dataset.geographicCoverage).toBeTruthy();
    }
  });

  it("groups related household views into the same dataset family", () => {
    const householdDatasets = OPEN_DATA_DATASET_REGISTRY.filter(
      (dataset) => dataset.familyId === "households",
    );

    expect(householdDatasets.map((dataset) => dataset.id)).toEqual(
      expect.arrayContaining([
        "lamezia-household-composition-2023",
        "lamezia-families-children",
      ]),
    );
    expect(householdDatasets).toHaveLength(2);
  });

  it("keeps multiple serialisations as distributions of one canonical dataset", () => {
    const assets = OPEN_DATA_DATASET_REGISTRY.find(
      (dataset) => dataset.id === "beni-confiscati-lamezia-documentati",
    );
    const census = OPEN_DATA_DATASET_REGISTRY.find(
      (dataset) => dataset.id === "istat-census-sections-lamezia-2023",
    );
    const pnrr = OPEN_DATA_DATASET_REGISTRY.find(
      (dataset) => dataset.id === "lamezia-pnrr-projects",
    );

    expect(assets).toBeDefined();
    expect(assets?.distributions).toHaveLength(2);
    expect(assets?.distributions?.[1].metadataOnly).toBe(true);
    expect(getOpenDataDatasetFormats(assets!)).toEqual(["JSON"]);
    expect(
      assets?.distributions?.map((distribution) => distribution.url),
    ).toEqual(
      expect.arrayContaining([
        "/data/curated/territorio/beni_confiscati_lamezia_pilot.json",
        "/data/processed/territorio/beni_confiscati_lamezia.geojson",
      ]),
    );

    expect(census?.distributions).toHaveLength(4);
    expect(getOpenDataDatasetFormats(census!)).toEqual(["GeoJSON", "CSV", "XLSX", "ZIP"]);
    expect(pnrr?.distributions?.[0]?.url).toBe(
      "/data/curated/pnrr/lamezia-pnrr-projects.json",
    );
  });

  it("derives catalogue statistics without hard-coded counters", () => {
    const stats = buildOpenDataCatalogStatistics(
      new Date("2026-09-02T12:00:00.000Z"),
    );

    expect(stats.totalDatasets).toBe(OPEN_DATA_DATASET_REGISTRY.length);
    expect(stats.totalFamilies).toBe(10);
    expect(stats.publishedThemes).toBe(6);
    expect(stats.totalSources).toBe(7);
    expect(stats.totalFormats).toBe(6);
    for (const id of ["csv", "xlsx", "zip"]) {
      expect(stats.byFormat.find((entry) => entry.id === id)?.count).toBe(4);
    }
    expect(stats.documentedStatusDatasets).toBe(6);
    expect(stats.automatedDatasets).toBe(5);
    // The rolling climate archive is the longest observed canonical series.
    // Use its own published observation date, not the clock or a fixed year.
    const latestClimateYear = climateMetadata.latest_data_point.slice(0, 4);
    expect(stats.temporalCoverage).toMatchObject({
      from: "1991",
      to: latestClimateYear,
      label: `1991–${latestClimateYear}`,
    });
    expect(
      buildOpenDataCatalogStatistics(new Date("2099-01-01T00:00:00Z"))
        .temporalCoverage,
    ).toEqual(stats.temporalCoverage);
    expect(stats.recentlyUpdated.map(({ id }) => id)).toEqual([
      "lamezia-household-composition-2023",
    ]);
    expect(stats.byTheme.find((item) => item.id === "population-society"))
      .toMatchObject({ count: 6 });
    expect(stats.byTheme.find((item) => item.id === "investments-pnrr"))
      .toMatchObject({ count: 1 });
    expect(
      stats.byTheme.find((item) => item.id === "assets-confiscated-property"),
    ).toMatchObject({ count: 1 });
    expect(stats.bySource.find((item) => item.id === "istat")).toMatchObject({
      count: 4,
    });
    expect(stats.byFormat.find((item) => item.id === "json")).toMatchObject({
      count: 9,
    });
    expect(stats.byFormat.find((item) => item.id === "geojson")).toMatchObject({
      count: 1,
    });
  });

  it("does not count a source edit as a new portal copy", () => {
    const stats = buildOpenDataCatalogStatistics(
      new Date("2026-06-10T12:00:00.000Z"),
      2,
    );
    expect(stats.recentlyUpdated).toEqual([]);
  });

  it("makes missing metadata visible in the completeness statistic", () => {
    const stats = buildOpenDataCatalogStatistics(
      new Date("2026-09-02T12:00:00.000Z"),
    );

    expect(stats.metadataCompletenessPct).toBeGreaterThan(0);
    expect(stats.metadataCompletenessPct).toBeLessThan(100);
    expect(stats.missingMetadataFields).toBeGreaterThan(0);
  });
});
