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
    expect(within(section).getByText("2 giorni su 31")).toBeVisible();
    expect(within(section).getByText("2/31 · parziale")).toBeInTheDocument();
    expect(within(section).getByRole("radio",{name:"Dicembre: 3,5 mm, 2 giorni con dato su 31"})).toBeChecked();
    fireEvent.click(within(section).getByRole("button", { name: "Giorni" }));
    expect(within(section).getByText("3,5 mm · 2 giorni con dato su 31")).toBeVisible();
    expect(within(section).queryByText(/in tutto il mese/)).not.toBeInTheDocument();
    expect(within(section).getByLabelText("Mese delle precipitazioni")).toHaveValue("12");
    const days = within(section).getByRole("group", { name: "Precipitazioni giornaliere del mese" });
    // Zero è un dato; un giorno senza misura non è una colonna a zero.
    expect(within(days).getAllByRole("radio")).toHaveLength(2);
    expect(within(days).getByRole("radio", { name: "1 dicembre: 0 mm" })).not.toBeChecked();
    expect(within(days).getByRole("radio", { name: "2 dicembre: 3,5 mm" })).toBeChecked();
    expect(days.querySelectorAll("[data-empty]")).toHaveLength(29);
  });

  it("keeps the first observed day of a new year distinct from a complete month", () => {
    render(<PrecipitationSeries year={2027} records={[{date:"2027-01-01",precipitation:0}]} />);
    const section=screen.getByRole("region",{name:"Precipitazioni · 2027"});
    expect(within(section).getByRole("radio",{name:"Gennaio: 0 mm, 1 giorno con dato su 31"})).toBeChecked();
    expect(within(section).getByText("1 giorno su 31")).toBeVisible();
    expect(within(section).getByText(/0 mm · 1 giorno con dato su 365/)).toBeVisible();
    fireEvent.click(within(section).getByRole("button",{name:"Giorni"}));
    expect(within(section).getByText("0 mm · 1 giorno con dato su 31")).toBeVisible();
    expect(within(section).queryByText(/in tutto il mese/)).not.toBeInTheDocument();
    fireEvent.change(within(section).getByLabelText("Mese delle precipitazioni"),{target:{value:"2"}});
    expect(within(section).queryByText(/in tutto il mese/)).not.toBeInTheDocument();
    expect(within(section).queryByText("0 mm · 1 giorno con dato su 31")).not.toBeInTheDocument();
  });

  it("still describes a completed month as the full monthly total",()=>{
    render(<PrecipitationSeries year={2026} records={monthRecords(2026,1,1)} />);
    const section=screen.getByRole("region",{name:"Precipitazioni · 2026"});
    fireEvent.click(within(section).getByRole("button",{name:"Giorni"}));
    expect(within(section).getByText("31 mm in tutto il mese")).toBeVisible();
  });

  it("uses a single scale for observed and reference bars across months", () => {
    const reference = Array.from({ length: 30 }, (_, i) => monthRecords(1991 + i, 1, 1)).flat();
    render(<PrecipitationSeries year={2026} records={[...reference, ...monthRecords(2026, 1, 2)]} />);
    const section = screen.getByRole("region", { name: "Precipitazioni · 2026" });
    const january = within(section).getByRole("radio", { name: "Gennaio: 62 mm, di solito 31 mm" });
    const column = january.parentElement!;
    const observed = column.querySelector<HTMLElement>(".ds-stack i")!;
    const normal = column.querySelector<HTMLElement>(".ds-before")!;
    // Stessa scala: la media, metà della pioggia caduta, sta a metà colonna.
    const height = Number.parseFloat(observed.style.height.replace("calc(", ""));
    expect(Number.parseFloat(normal.style.bottom) * 2).toBeCloseTo(height, 3);
  });

  it("shows the precipitation series in the actual climate card and follows its year selector", () => {
    render(<ClimateTerritoryDatasetCard />);
    expect(screen.getByRole("region", { name: /Precipitazioni ·/ })).toBeVisible();
    fireEvent.change(screen.getByLabelText("Anno del dataset climatico"), { target: { value: "2024" } });
    expect(screen.getByRole("region", { name: "Precipitazioni · 2024" })).toBeVisible();
  });
});
