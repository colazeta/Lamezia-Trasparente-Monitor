import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TouristStaysDatasetCard } from "@/components/opendata/TouristStaysDatasetCard";
import csv from "@/data/lamezia-arrivi-pernottamenti-2025.csv?raw";
import data from "@/data/lameziaTouristStays2025.json";
import { OPEN_DATA_DATASET_REGISTRY, OPEN_DATA_THEME_LIBRARY } from "@/data/openDataDatasetRegistry";

describe("Lamezia tourist stays pilot", () => {
  it("uses only the official 2025 municipal totals reconciled to twelve months", () => {
    expect(data.istatCode).toBe("079160");
    expect(data.source.methodologyFlag).toBe("(f)");
    expect(data.months.map(({ period }) => period)).toEqual(
      Array.from({ length: 12 }, (_, i) => `2025-${String(i + 1).padStart(2, "0")}`),
    );
    expect(data.totals).toEqual({ arrivals: 48069, nights: 78320 });
    expect(data.months.reduce((sum, item) => sum + item.arrivals, 0)).toBe(data.totals.arrivals);
    expect(data.months.reduce((sum, item) => sum + item.nights, 0)).toBe(data.totals.nights);
    expect(OPEN_DATA_DATASET_REGISTRY.find(({ id }) => id === "lamezia-tourist-stays-2025")).toMatchObject({ themeId: "tourism-stays", sourceUrl: data.source.url });
    expect(OPEN_DATA_THEME_LIBRARY.find(({ id }) => id === "tourism-stays")?.datasets).toHaveLength(1);
  });

  it("shows clear definitions, a coverage warning and a traceable CSV", () => {
    render(<TouristStaysDatasetCard />);
    expect(screen.getByText("48.069")).toBeVisible();
    expect(screen.getByText("78.320")).toBeVisible();
    expect(screen.getByText(/non sono direttamente confrontabili/)).toBeVisible();
    const monthDisclosure = screen.getByText("Dati mese per mese");
    expect(monthDisclosure.closest("details")?.open).toBe(false);
    fireEvent.click(monthDisclosure);
    expect(monthDisclosure.closest("details")?.open).toBe(true);
    const table = screen.getByRole("table", { name: /Arrivi e pernottamenti per mese/ });
    expect(within(table).getAllByRole("row")).toHaveLength(13);
    expect(within(table).getByRole("row", { name: /agosto 7089 13\.683/ })).toBeVisible();
    const distribution = OPEN_DATA_DATASET_REGISTRY.find(({ id }) => id === "lamezia-tourist-stays-2025")?.distributions?.[0];
    expect(distribution?.downloadName).toBe("lamezia-arrivi-pernottamenti-2025.csv");
    const rows = csv.trimEnd().split("\n");
    expect(rows.slice(1).map((row) => row.split(";").slice(0, 4))).toEqual(
      data.months.map(({ period, arrivals, nights }) => [data.istatCode, period, String(arrivals), String(nights)]),
    );
    expect(rows).toHaveLength(13);
    expect(rows[1]).toContain("079160;2025-01;2398;4004;Istat");
    expect(rows[12]).toContain("079160;2025-12;2339;3913;Istat");
    expect(screen.getByRole("link", { name: /file originale istat/i }).getAttribute("href")).toBe(data.source.url);
  });
});
