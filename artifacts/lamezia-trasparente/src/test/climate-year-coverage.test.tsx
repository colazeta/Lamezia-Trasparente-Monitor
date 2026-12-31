import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { climateYearDays, ClimateTerritoryDatasetCard } from "../components/opendata/ClimateTerritoryDatasetCard";
import {
  getLameziaClimateRecordsForYear,
  LAMEZIA_CLIMATE_LATEST_YEAR,
} from "../data/lameziaClimate";

const daysInYear = (year: number) => new Date(Date.UTC(year, 2, 0)).getUTCDate() === 29 ? 366 : 365;

describe("Coverage of the selected climate year", () => {
  it("uses the full calendar denominator across New Year and leap years", () => {
    expect(climateYearDays(2026)).toBe(365);
    expect(climateYearDays(2027)).toBe(365);
    expect(climateYearDays(2028)).toBe(366);
    expect(climateYearDays(2100)).toBe(365);
  });
  it("labels the actual selected period and clears the partial label for a complete year", () => {
    render(<ClimateTerritoryDatasetCard />);
    const year = LAMEZIA_CLIMATE_LATEST_YEAR;
    const records = getLameziaClimateRecordsForYear(year);
    const heading = screen.getByRole("heading", { name: `Il ${year} in numeri` });
    const section = heading.closest("section")!;
    if (records.length < daysInYear(year)) {
      expect(screen.getByText(`${year} · periodo parziale rispetto al 1991–2020`)).toBeVisible();
      expect(within(section).getByText(`${records.length} di ${daysInYear(year)} giorni disponibili · periodo parziale`)).toBeVisible();
    } else {
      expect(within(section).queryByText(/periodo parziale/)).not.toBeInTheDocument();
    }
    const select = screen.getByLabelText("Anno del dataset climatico");
    const completeYear = 2024;
    expect(getLameziaClimateRecordsForYear(completeYear)).toHaveLength(366);
    fireEvent.change(select, { target: { value: String(completeYear) } });
    expect(screen.getByText("2024 rispetto al 1991–2020")).toBeVisible();
    const completeSection = screen.getByRole("heading", {name: "Il 2024 in numeri"}).closest("section")!;
    expect(within(completeSection).queryByText(/periodo parziale/)).not.toBeInTheDocument();
  });
});
