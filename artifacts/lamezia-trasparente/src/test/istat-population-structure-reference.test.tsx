import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { PopulationStructurePanel } from "@/components/demographics/PopulationStructurePanel";

afterEach(() => vi.unstubAllGlobals());

describe("dated ISTAT age and sex reference", () => {
  it("keeps the three reconciled POSAS bands accessible when the archive cannot serve the series", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 503 })));
    render(<PopulationStructurePanel />);
    const table = await screen.findByRole("table", { name: /residenti per fascia d’età e sesso/i });
    expect(screen.getByText("67.020 residenti")).toBeInTheDocument();
    expect(screen.getByText(/estratto ISTAT per Lamezia Terme.*non indica se il dato è definitivo/i)).toBeInTheDocument();
    expect(within(table).getAllByRole("row")).toHaveLength(4);
    const formatPeople = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0, useGrouping: "always" });
    for (const total of [8649, 43004, 15367]) {
      expect(within(table).getByText(formatPeople.format(total), { exact: true })).toBeInTheDocument();
    }
    const detailed = screen.getByRole("link", { name: /dati per singola età.*Cruscotto Italia.*JSON/i });
    expect(detailed).toHaveAttribute("href", "https://cruscotto-italia.dati.gov.it/data/demografia/079160.json");
    expect(detailed.closest("#chi-vive")).toHaveAttribute("tabindex", "-1");
    expect(screen.getByRole("link", { name: /ISTAT, Demo.*POSAS/ })).toHaveAttribute("href", "https://demo.istat.it/app/?a=2026&i=POS&l=it");
  });
});
