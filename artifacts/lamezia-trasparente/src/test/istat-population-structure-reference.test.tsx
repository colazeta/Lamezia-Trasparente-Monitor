import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { PopulationStructurePanel } from "@/components/demographics/PopulationStructurePanel";

afterEach(() => vi.unstubAllGlobals());

describe("dated ISTAT age and sex reference", () => {
  it("keeps the three reconciled POSAS bands accessible when the archive cannot serve the series", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 503 })));
    render(<PopulationStructurePanel />);
    const bars = await screen.findByRole("list", { name: "Residenti per fascia d’età" });
    expect(bars).toHaveTextContent(/65\+ anni.*15\.367.*22,9%/);
    fireEvent.click(screen.getByText("Maschi e femmine"));
    const table = screen.getByRole("table", { name: /residenti per fascia d’età e sesso/i });
    expect(screen.getByText(/non indica se il dato è definitivo/i)).toBeInTheDocument();
    expect(within(table).getAllByRole("row")).toHaveLength(5);
    expect(within(table).getByText("67.020")).toBeInTheDocument();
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
