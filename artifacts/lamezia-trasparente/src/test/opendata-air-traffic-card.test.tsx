import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AirTrafficDatasetCard } from "../components/opendata/AirTrafficDatasetCard";
import { LAMEZIA_AIR_TRAFFIC_LATEST_YEAR, getLatestLameziaAirTrafficRecord } from "../data/lameziaAirTraffic";

const latest = getLatestLameziaAirTrafficRecord();
const monthLabel = new Intl.DateTimeFormat("it-IT", {month:"long", year:"numeric"}).format(new Date(latest.month+"-01T12:00Z"));
const credit = "Fonte: Assaeroporti, Associazione Italiana Gestori Aeroporti";

describe("AirTrafficDatasetCard year-over-year comparison", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("links to current ENAC figures separately from the Assaeroporti series", () => {
    render(<AirTrafficDatasetCard />);

    expect(
      screen.getByRole("link", { name: "dashboard ufficiale ENAC" }),
    ).toHaveAttribute(
      "href",
      "https://www.enac.gov.it/aeroporti/statistiche/dashboarddatiditraffico/",
    );
    expect(
      screen.getByText(/non sono usate per prolungare il grafico Assaeroporti/),
    ).toBeInTheDocument();
  });

  it("shows only comparable previous-year months for the partial latest year", () => {
    render(<AirTrafficDatasetCard />);

    const chart = screen.getByRole("img", {
      name: /Grafico del traffico aeroportuale mensile/i,
    });
    expect(
      screen.getByRole("link", {
        name: "Fonte: Assaeroporti, Associazione Italiana Gestori Aeroporti",
      }),
    ).toHaveAttribute("href", "https://assaeroporti.com/");
    const previousYear = LAMEZIA_AIR_TRAFFIC_LATEST_YEAR - 1;

    expect(screen.getByText(`Totale ${previousYear}`)).toBeInTheDocument();
    expect(
      within(chart).getByText(
        `barre ${LAMEZIA_AIR_TRAFFIC_LATEST_YEAR} · linea ${previousYear}`,
      ),
    ).toBeInTheDocument();
    expect(chart.querySelectorAll("circle")).toHaveLength(latest.month_number);
    fireEvent.change(screen.getByLabelText("Anno del dataset sul traffico aeroportuale"), {target:{value:"2026"}});
    expect(
      within(chart).getByRole("group", {
        name: /ottobre 2026: 316\.447 passeggeri; 268\.676 nello stesso mese dell'anno precedente; variazione \+17,8%/i,
      }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Anno del dataset sul traffico aeroportuale"), {target:{value:String(latest.year)}});
    expect(screen.getByRole("link", { name: "Scarica JSON" })).toHaveAttribute(
      "href",
      "/data/public/opendata/lamezia-traffico-aeroportuale-mensile.json",
    );
    fireEvent.click(screen.getByText("Dettagli del dataset"));
    expect(
      screen.getByText(new RegExp(monthLabel + " · .*" + previousYear, "i")),
    ).toBeInTheDocument();
    expect(screen.getAllByText(new RegExp("sullo stesso periodo del "+previousYear,"i"))).toHaveLength(
      3,
    );
  });

  it("defaults to a readable table on a phone and keeps manual view on year change", () => {
    vi.stubGlobal("innerWidth", 390);
    render(<AirTrafficDatasetCard />);

    const latestYear = LAMEZIA_AIR_TRAFFIC_LATEST_YEAR;
    const table = screen.getByRole("table", {
      name: `Passeggeri per mese · ${latestYear}`,
    });
    expect(screen.getByRole("button", { name: "Tabella" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      screen.queryByRole("img", { name: /Grafico del traffico/i }),
    ).not.toBeInTheDocument();
    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(latest.month_number + 1);
    expect(rows[1]).toHaveTextContent(latest.passengers.total!.toLocaleString("it-IT", { useGrouping: "always" }));
    expect(rows[1].querySelector("time")).toHaveAttribute(
      "datetime",
      latest.month,
    );
    const period = screen.getByRole("region", {
      name: "Ultimo mese dell’anno selezionato",
    });
    expect(period).toHaveAccessibleDescription(credit);
    expect(within(period).getByText(credit)).toBeVisible();
    const passengers = within(period).getByText("Passeggeri totali");
    expect(passengers.nextElementSibling).toHaveTextContent(latest.passengers.total!.toLocaleString("it-IT", { useGrouping: "always" }));
    const movements = within(period).getByText("Movimenti totali");
    expect(movements.nextElementSibling).toHaveTextContent(latest.movements.total!.toLocaleString("it-IT", { useGrouping: "always" }));

    expect(within(period).getByText(latest.cargo_tons.total!.toLocaleString("it-IT"))).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Grafico" }));
    expect(screen.getByRole("button", { name: "Grafico" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.change(
      screen.getByLabelText("Anno del dataset sul traffico aeroportuale"),
      {
        target: { value: "2000" },
      },
    );

    expect(
      screen.getByRole("img", { name: /Grafico del traffico/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Dati fino a")).toHaveTextContent(monthLabel);
    expect(period).toHaveAccessibleDescription(credit);
    expect(within(period).getByText(credit)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Tabella" }));
    const firstYearTable = screen.getByRole("table", {
      name: "Passeggeri per mese · 2000",
    });
    expect(within(firstYearTable).getAllByRole("row")).toHaveLength(13);
    expect(within(firstYearTable).getAllByText("n.d.")).toHaveLength(12);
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
