import { describe, expect, it } from "vitest";
import {
  LAMEZIA_FOREIGN_RESIDENTS_DATA,
  LAMEZIA_FOREIGN_RESIDENTS_LATEST_YEAR,
  LAMEZIA_FOREIGN_RESIDENTS_SUMMARY,
  getLameziaForeignResidentsAgeRecord,
} from "../data/lameziaForeignResidents";

describe("Lamezia foreign residents OpenData dataset", () => {
  it("keeps the generated age-sex distribution source traceable", () => {
    const { age, metadata } = LAMEZIA_FOREIGN_RESIDENTS_DATA;

    expect(metadata.source).toContain("Comune di Lamezia Terme");
    expect(metadata.organization).toBe("comune-di-lamezia-terme");
    expect(metadata.holder_identifier).toBe("c_m208");
    expect(metadata.license_title).toContain("CC BY 4.0");
    expect(metadata.source_csv_url).toContain("stranieri-per-sesso-ed-eta.csv");
    expect(metadata.latest_year).toBe(Math.max(...age.map((row) => row.year)));
    expect(metadata.rows).toBe(age.length);
    expect(LAMEZIA_FOREIGN_RESIDENTS_LATEST_YEAR).toBe(metadata.latest_year);
  });

  it("matches the latest municipal CSV totals and largest age class", () => {
    const { age, metadata } = LAMEZIA_FOREIGN_RESIDENTS_DATA;
    const latest = age.filter((row) => row.year === metadata.latest_year);
    const total = latest.reduce((sum, row) => sum + row.total, 0);
    const byGroup = (group: (typeof latest)[number]["age_group"]) =>
      latest.filter((row) => row.age_group === group).reduce((sum, row) => sum + row.total, 0);
    const round = (value: number) => Number(value.toFixed(4));
    expect(latest).toHaveLength(19);
    expect(new Set(latest.map((row) => row.age_class)).size).toBe(latest.length);
    expect(total).toBe(metadata.latest_total);
    for (const row of latest) {
      expect(row.total).toBe(row.male + row.female);
      expect(row.share_of_year).toBe(round(row.total / total));
    }
    const male = latest.reduce((sum, row) => sum + row.male, 0);
    const female = latest.reduce((sum, row) => sum + row.female, 0);
    expect([male, female]).toEqual([metadata.latest_male_total, metadata.latest_female_total]);
    expect([byGroup("0-14"), byGroup("15-64"), byGroup("65+")]).toEqual([
      metadata.latest_children_total, metadata.latest_working_age_total, metadata.latest_senior_total,
    ]);
    expect(LAMEZIA_FOREIGN_RESIDENTS_SUMMARY).toMatchObject({
      total, male, female,
      children: byGroup("0-14"), workingAge: byGroup("15-64"), senior: byGroup("65+"),
      male_share: round(male / total), female_share: round(female / total),
    });
    const largest = latest.reduce((best, row) => row.total > best.total ? row : best);
    expect(LAMEZIA_FOREIGN_RESIDENTS_SUMMARY.largest_age_class).toEqual(largest);
    expect(getLameziaForeignResidentsAgeRecord("90 e piu")).toMatchObject({
      year: metadata.latest_year,
      age_group: "65+",
    });
  });
});
