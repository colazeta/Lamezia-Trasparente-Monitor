import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AirTrafficDatasetCard } from "../components/opendata/AirTrafficDatasetCard";
import { LAMEZIA_AIR_TRAFFIC_LATEST_YEAR, getLatestLameziaAirTrafficRecord } from "../data/lameziaAirTraffic";

const latest = getLatestLameziaAirTrafficRecord();
const year = LAMEZIA_AIR_TRAFFIC_LATEST_YEAR;
const integer = (value: number) => value.toLocaleString("it-IT", { useGrouping: "always" });
const yearSelect = () => screen.getByLabelText("Anno del dataset sul traffico aeroportuale");

describe("AirTrafficDatasetCard year-over-year comparison", () => {
  it("credits Assaeroporti beside the chart and keeps ENAC as a separate source", () => {
    render(<AirTrafficDatasetCard />);

    expect(
      screen.getByRole("link", { name: "Fonte: Assaeroporti, Associazione Italiana Gestori Aeroporti" }),
    ).toHaveAttribute("href", "https://assaeroporti.com/");
    fireEvent.click(screen.getByText("Copertura e metodo"));
    expect(screen.getByRole("link", { name: "Dati ufficiali ENAC" })).toHaveAttribute(
      "href",
      "https://www.enac.gov.it/aeroporti/statistiche/dashboarddatiditraffico/",
    );
    expect(
      screen.getByText(/non sono usate per prolungare il grafico Assaeroporti/),
    ).toBeInTheDocument();
  });

  it("opens on the latest month and compares it with the same month a year earlier", () => {
    render(<AirTrafficDatasetCard />);

    const chart = screen.getByRole("group", { name: `Passeggeri per mese, ${year}` });
    const months = within(chart).getAllByRole("radio");
    // I mesi che mancano non sono colonne a zero: non si possono scegliere.
    expect(months).toHaveLength(latest.month_number);
    expect(months.at(-1)).toBeChecked();
    expect(months.at(-1)).toHaveAccessibleName(
      new RegExp(`${integer(latest.passengers.total!)} passeggeri; .* nello stesso mese del ${year - 1}`),
    );
    expect(screen.getByText(`Totale ${year - 1}`)).toBeInTheDocument();

    fireEvent.change(yearSelect(), { target: { value: "2026" } });
    fireEvent.click(screen.getByRole("radio", {
      name: "ottobre 2026: 316.447 passeggeri; 268.676 nello stesso mese del 2025",
    }));
    expect(screen.getByText("316.447", { selector: "strong" })).toBeVisible();
    // La fonte dà 0,178: in pagina è una percentuale.
    expect(screen.getByText("+17,8% su ottobre 2025")).toBeVisible();
  });

  it("lists every available month with its own change", () => {
    render(<AirTrafficDatasetCard />);

    fireEvent.click(screen.getByText(`Tutti i mesi del ${year}`));
    const table = screen.getByRole("table", { name: `Passeggeri per mese · ${year}` });
    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(latest.month_number + 1);
    expect(rows[1]).toHaveTextContent(integer(latest.passengers.total!));
    expect(rows[1]!.querySelector("time")).toHaveAttribute("datetime", latest.month);
    expect(screen.getByRole("region", { name: /^A / })).toHaveTextContent(integer(latest.movements.total!));
  });

  it("handles the first year without drawing an artificial comparison", () => {
    render(<AirTrafficDatasetCard />);
    fireEvent.change(yearSelect(), { target: { value: "2000" } });

    expect(screen.queryByText("Totale 1999")).not.toBeInTheDocument();
    expect(document.querySelectorAll(".ds-before")).toHaveLength(0);
    fireEvent.click(screen.getByText("Tutti i mesi del 2000"));
    const table = screen.getByRole("table", { name: "Passeggeri per mese · 2000" });
    expect(within(table).getAllByRole("row")).toHaveLength(13);
    expect(within(table).getAllByText("n.d.").length).toBeGreaterThanOrEqual(12);
  });
});
