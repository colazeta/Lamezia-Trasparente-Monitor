import { describe, expect, it } from "vitest";
import { fuelYearCoverage } from "../lib/fuelYearCoverage";

describe("annual fuel archive coverage", () => {
  const now=Date.parse("2027-01-01T23:10:00Z"); // 2 January in Rome
  it("uses elapsed civil days for the current year, not a 365-day denominator or forecast", () => {
    expect(fuelYearCoverage("2027", ["2027-01-01","2027-01-01","2027-01-03","2026-12-31"],now))
      .toEqual({ observed:1, elapsed:2, through:"2027-01-02", current:true });
    expect(fuelYearCoverage("2027", ["2027-01-01","2027-01-02"],now)?.observed).toBe(2);
  });
  it("uses the full past calendar year, including leap day and missing dates", () => {
    expect(fuelYearCoverage("2024",["2024-02-29","2024-02-30","2024-12-31"],now))
      .toEqual({observed:2,elapsed:366,through:"2024-12-31",current:false});
    expect(fuelYearCoverage("2026",["2026-12-30"],now)?.elapsed).toBe(365);
  });
  it("does not interpret a future archive, invalid date or empty list as complete", () => {
    expect(fuelYearCoverage("2028",["2028-01-01"],now)).toBeNull();
    expect(fuelYearCoverage("2027",["2027-01-33"],now)?.observed).toBe(0);
    expect(fuelYearCoverage("2026",[],now)).toMatchObject({observed:0,elapsed:365});
  });
});
