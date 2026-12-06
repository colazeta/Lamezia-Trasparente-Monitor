import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useQuery } from "@tanstack/react-query";

import { PopulationHistoryPanel } from "@/components/demographics/PopulationHistoryPanel";
import istatReference from "@/data/generated/lameziaIstatResidentsReference.json";

vi.mock("@tanstack/react-query", () => ({ useQuery: vi.fn() }));
vi.mock("recharts", () => ({
  ResponsiveContainer: () => null, AreaChart: () => null, Area: () => null,
  CartesianGrid: () => null, Tooltip: () => null, XAxis: () => null, YAxis: () => null,
}));

function query(result: object) {
  vi.mocked(useQuery).mockReturnValue(result as ReturnType<typeof useQuery>);
}

describe("dated ISTAT population reference", () => {
  it.each([true, false])("shows the real dated extract when the canonical series is unavailable or empty (%s)", (isError) => {
    query({ data: isError ? undefined : { current: [] }, isLoading: false, isError });
    render(<PopulationHistoryPanel />);

    const latest = istatReference.observations.at(-1)!;
    const table = screen.getByRole("table", { hidden: true });
    const row = table.querySelector("tbody tr:last-child") as HTMLElement;
    expect(within(row).getByText(String(latest.year))).toBeInTheDocument();
    expect(within(row).getByText(new Intl.NumberFormat("it-IT").format(latest.residents))).toBeInTheDocument();
    const status = latest.observationStatus === "e" ? "Stima ISTAT"
      : latest.observationStatus === "p" ? "Provvisorio" : "Stato non indicato nella fonte";
    expect(within(row).getByText(status)).toBeInTheDocument();
    expect(screen.getByText(/non include la cronologia delle revisioni/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ISTAT, IstatData" })).toHaveAttribute("href", istatReference.sourceUrl);
    expect(screen.getByRole("link", { name: "CC BY 4.0" })).toHaveAttribute("href", istatReference.licenceUrl);
    expect(screen.queryByRole("heading", { name: "Lamezia nel tempo" })).not.toBeInTheDocument();
  });

  it("shows the dated extract immediately, then replaces it only with valid canonical observations", () => {
    query({ data: undefined, isLoading: true, isError: false });
    const { rerender } = render(<PopulationHistoryPanel />);
    expect(screen.getByText(/verifica dell’archivio delle revisioni in corso/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ISTAT, IstatData" })).toHaveAttribute("href", istatReference.sourceUrl);
    expect(screen.queryByText(/non è raggiungibile/i)).not.toBeInTheDocument();

    query({
      isLoading: false, isError: false,
      data: {
        current: [{ period: "2025", value: 12345, sourceStatus: "final", revisionCount: 0 }],
        releases: [],
        series: { source: "ISTAT", sourceDataset: "22_289" },
        methodology: { breaks: [], versioning: "", referencePeriod: "" },
      },
    });
    rerender(<PopulationHistoryPanel />);
    expect(screen.getByRole("heading", { name: "Lamezia nel tempo" })).toBeInTheDocument();
    expect(screen.queryByText(/non include la cronologia delle revisioni/i)).not.toBeInTheDocument();
  });
});
