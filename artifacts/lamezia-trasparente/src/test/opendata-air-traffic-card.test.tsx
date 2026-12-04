import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AirTrafficDatasetCard } from "../components/opendata/AirTrafficDatasetCard";
import { LAMEZIA_AIR_TRAFFIC_LATEST_YEAR } from "../data/lameziaAirTraffic";

describe("AirTrafficDatasetCard year-over-year comparison", () => {
  it("links to current ENAC figures separately from the Assaeroporti series", () => {
    render(<AirTrafficDatasetCard />);

    expect(
      screen.getByRole("link", { name: "dashboard ufficiale ENAC" }),
    ).toHaveAttribute(
      "href",
      "https://www.enac.gov.it/aeroporti/statistiche/dashboarddatiditraffico/",
    );
    expect(screen.getByText(/non sono usate per prolungare il grafico Assaeroporti/))
      .toBeInTheDocument();
  });

  it("shows only comparable previous-year months for the partial latest year", () => {
    render(<AirTrafficDatasetCard />);

    const chart = screen.getByRole("img", {
      name: /Grafico del traffico aeroportuale mensile/i,
    });
    expect(screen.getByRole("link", {
      name: "Fonte: Assaeroporti, Associazione Italiana Gestori Aeroporti",
    })).toHaveAttribute("href", "https://assaeroporti.com/dati-di-traffico/");
    const previousYear = LAMEZIA_AIR_TRAFFIC_LATEST_YEAR - 1;

    expect(screen.getByText(`Totale ${previousYear}`)).toBeInTheDocument();
    expect(
      within(chart).getByText(
        `barre ${LAMEZIA_AIR_TRAFFIC_LATEST_YEAR} · linea ${previousYear}`,
      ),
    ).toBeInTheDocument();
    expect(chart.querySelectorAll("circle")).toHaveLength(10);
    expect(
      within(chart).getByRole("group", {
        name: /ottobre 2026: 316\.447 passeggeri; 268\.676 nello stesso mese dell'anno precedente; variazione \+17,8%/i,
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText("Dettagli del dataset"));
    expect(screen.getByRole("link", { name: "Scarica JSON" })).toHaveAttribute(
      "href", "/data/public/opendata/lamezia-traffico-aeroportuale-mensile.json",
    );
    expect(
      screen.getByText(/ottobre 2026 · \+17,8% sullo stesso mese del 2025/i),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/sullo stesso periodo del 2025/i)).toHaveLength(
      3,
    );
  });

  it("handles the first year without drawing an artificial comparison", () => {
    render(<AirTrafficDatasetCard />);

    fireEvent.change(
      screen.getByLabelText("Anno del dataset sul traffico aeroportuale"),
      { target: { value: "2000" } },
    );

    const chart = screen.getByRole("img", {
      name: /Grafico del traffico aeroportuale mensile/i,
    });
    expect(within(chart).getByText("barre 2000")).toBeInTheDocument();
    expect(chart.querySelectorAll("circle")).toHaveLength(0);
    expect(
      screen.getByText("Confronto con 1999 non disponibile"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Totale 1999")).not.toBeInTheDocument();
  });
});
