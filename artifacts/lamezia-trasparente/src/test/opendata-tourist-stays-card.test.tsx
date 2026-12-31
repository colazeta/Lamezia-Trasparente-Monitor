import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TouristStaysDatasetCard } from "@/components/opendata/TouristStaysDatasetCard";
import { ProposalDossierCard } from "@/components/ProposalDossierCard";
import { PUBLIC_PROPOSALS } from "@/data/propostePubbliche";
import { TOURISM_DISCLOSURE_PROPOSAL_ID } from "@/data/tourismDataContext";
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

  it("links only the matching dossier without implying a municipal response", () => {
    const proposal = PUBLIC_PROPOSALS.find(({ id }) => id === TOURISM_DISCLOSURE_PROPOSAL_ID);
    expect(proposal?.promoter).toBe("ACU Calabria");
    expect(proposal?.events.some(({ sourceUrl }) => sourceUrl.includes("/display/288051"))).toBe(true);
    render(<><TouristStaysDatasetCard /><ProposalDossierCard proposal={proposal!} focused /></>);

    expect(screen.getByRole("link", { name: "Vedi la richiesta di dati pubblici sul turismo" })).toHaveAttribute(
      "href", "/proposte-civiche?proposta=turismo-imposta-soggiorno-trasparenza-acu-calabria-2026",
    );
    expect(screen.getByRole("link", { name: "Consulta arrivi e pernottamenti Istat 2025" })).toHaveAttribute(
      "href", "/opendata/?tema=tourism-stays&dataset=lamezia-tourist-stays-2025",
    );
    expect(screen.getByText("Il dataset è di Istat, non dell’Osservatorio comunale.")).toBeVisible();
    expect(screen.getByText("Statistica Istat, non una risposta del Comune alla richiesta.")).toBeVisible();
  });

  it("displays the peak night count and lets readers select any other month", () => {
    render(<TouristStaysDatasetCard />);
    expect(screen.getAllByRole("radio")).toHaveLength(data.months.length);
    expect(screen.getByRole("radio", { name: /agosto, 7\.089 arrivi, 13\.683 notti/ })).toBeChecked();
    const january = screen.getByRole("radio", { name: /gennaio, 2\.398 arrivi, 4\.004 notti/ });
    fireEvent.click(january);
    expect(january).toBeChecked();
    expect(screen.getByText("4.004", { selector: "strong" })).toHaveTextContent("4.004 notti");
    expect(screen.getByText("2.398 arrivi")).toBeVisible();
  });

  it("shows clear definitions, a coverage warning and a traceable CSV", () => {
    render(<TouristStaysDatasetCard />);
    expect(screen.getByText("48.069")).toBeVisible();
    expect(screen.getByText("78.320")).toBeVisible();
    expect(screen.getByText(/non sono direttamente confrontabili/)).toBeVisible();
    const monthDisclosure = screen.getByText("Tutti i mesi");
    expect(monthDisclosure.closest("details")?.open).toBe(false);
    fireEvent.click(monthDisclosure);
    expect(monthDisclosure.closest("details")?.open).toBe(true);
    const table = screen.getByRole("table", { name: /Arrivi e pernottamenti per mese/ });
    expect(within(table).getAllByRole("row")).toHaveLength(13);
    expect(within(table).getByRole("row", { name: /agosto\s*7\.089\s*13\.683/ })).toBeVisible();
    const distribution = OPEN_DATA_DATASET_REGISTRY.find(({ id }) => id === "lamezia-tourist-stays-2025")?.distributions?.[0];
    expect(distribution?.downloadName).toBe("lamezia-arrivi-pernottamenti-2025.csv");
    const rows = csv.trimEnd().split("\n");
    expect(rows.slice(1).map((row) => row.split(";").slice(0, 4))).toEqual(
      data.months.map(({ period, arrivals, nights }) => [data.istatCode, period, String(arrivals), String(nights)]),
    );
    expect(rows).toHaveLength(13);
    expect(rows[1]).toContain("079160;2025-01;2398;4004;Istat");
    expect(rows[12]).toContain("079160;2025-12;2339;3913;Istat");
    fireEvent.click(screen.getByText("Copertura e metodo"));
    expect(screen.getByRole("link", { name: /file originale istat/i }).getAttribute("href")).toBe(data.source.url);
  });
});
