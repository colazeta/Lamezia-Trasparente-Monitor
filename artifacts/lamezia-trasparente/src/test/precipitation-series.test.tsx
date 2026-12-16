import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { summarizePrecipitation, type PrecipitationObservation } from "@/lib/precipitationSeries";
import { PrecipitationSeries } from "@/components/opendata/PrecipitationSeries";
import { ClimateTerritoryDatasetCard } from "@/components/opendata/ClimateTerritoryDatasetCard";

const monthRecords = (year: number, month: number, value: number): PrecipitationObservation[] =>
  Array.from({ length: new Date(Date.UTC(year, month, 0)).getUTCDate() }, (_, i) => ({
    date: `${year}-${String(month).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`,
    precipitation: value,
  }));

describe("precipitation series", () => {
  it("uses the mean of 30 complete calendar-month sums and respects leap years", () => {
    const reference = Array.from({ length: 30 }, (_, i) => monthRecords(1991 + i, 2, 1)).flat();
    const [_, february] = summarizePrecipitation([...reference, ...monthRecords(2024, 2, 2)], 2024);
    expect(february.total).toBe(58);
    expect(february.observedDays).toBe(29);
    expect(february.normal).toBeCloseTo(reference.length / 30);
  });

  it("never equates missing, negative, nonfinite or duplicate observations with zero", () => {
    const values = [
      { date: "2026-01-01", precipitation: 0 },
      { date: "2026-01-02", precipitation: 12 },
      { date: "2026-01-02", precipitation: 12 },
      { date: "2026-01-03", precipitation: -1 },
      { date: "2026-01-04", precipitation: NaN },
      { date: "2026-01-05", precipitation: null },
    ];
    const [january, february] = summarizePrecipitation(values, 2026);
    expect(january.total).toBe(0);
    expect(january.observedDays).toBe(1);
    expect(january.days.slice(0, 5).map((day) => day.millimeters)).toEqual([0, null, null, null, null]);
    expect(january.normal).toBeNull();
    expect(february.total).toBeNull();
  });

  it("suppresses the comparison if either the observed month or the reference is incomplete", () => {
    const reference = Array.from({ length: 30 }, (_, i) => monthRecords(1991 + i, 1, 1)).flat();
    expect(summarizePrecipitation([...reference, { date: "2026-01-01", precipitation: 2 }], 2026)[0].normal).toBeNull();
    expect(summarizePrecipitation([...reference.slice(1), ...monthRecords(2026, 1, 2)], 2026)[0].normal).toBeNull();
  });

  it("exposes a partial total and exact daily values, including zero and missing", () => {
    render(<PrecipitationSeries year={2026} records={[
      { date: "2026-12-01", precipitation: 0 },
      { date: "2026-12-02", precipitation: 3.5 },
    ]} />);
    const section = screen.getByRole("region", { name: "Precipitazioni · 2026" });
    expect(within(section).getByText(/Totale parziale/)).toBeVisible();
    expect(within(section).getByText("2/31 giorni · parziale")).toBeVisible();
    fireEvent.click(within(section).getByRole("button", { name: "Giornaliera" }));
    expect(within(section).getByLabelText("Mese delle precipitazioni")).toHaveValue("12");
    const list = within(section).getByRole("list", { name: "Precipitazioni giornaliere del mese" });
    expect(within(list).getByText("0 mm")).toBeVisible();
    expect(within(list).getByText("3,5 mm")).toBeVisible();
    expect(within(list).getAllByText("Non disponibile")).toHaveLength(29);
  });

  it("uses a single scale for observed and reference bars across months", () => {
    const reference = Array.from({ length: 30 }, (_, i) => monthRecords(1991 + i, 1, 1)).flat();
    render(<PrecipitationSeries year={2026} records={[...reference, ...monthRecords(2026, 1, 2)]} />);
    const section = screen.getByRole("region", { name: "Precipitazioni · 2026" });
    const tracks = within(section).getByRole("list", { name: "Totali mensili delle precipitazioni" })
      .querySelectorAll("[data-precipitation-track]");
    const observed = tracks[0];
    const normal = tracks[1];
    expect(observed.firstElementChild).toHaveStyle({ width: "100%" });
    expect(normal.firstElementChild).toHaveStyle({ width: "50%" });
    expect(observed.parentElement?.className).toContain("grid-cols-[minmax(0,1fr)_8.5rem]");
    expect(normal.parentElement?.className).toBe(observed.parentElement?.className);
  });

  it("shows the precipitation series in the actual climate card and follows its year selector", () => {
    render(<ClimateTerritoryDatasetCard />);
    expect(screen.getByRole("region", { name: /Precipitazioni ·/ })).toBeVisible();
    fireEvent.change(screen.getByLabelText("Anno del dataset climatico"), { target: { value: "2024" } });
    expect(screen.getByRole("region", { name: "Precipitazioni · 2024" })).toBeVisible();
  });
});
