import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import history from "@/data/istat-storico.json";
import { LAMEZIA_DEMOGRAPHIC_TREND_DATA } from "@/data/lameziaDemographicTrend";
import { MunicipalHistory } from "./MunicipalHistory";

describe("MunicipalHistory", () => {
  it("compares the harmonised census years and expresses share changes in percentage points", () => {
    render(<MunicipalHistory />);
    expect(screen.getByText(/intero comune ai confini del 2011/)).toBeVisible();
    expect(screen.getByText("+222 persone")).toBeVisible();
    fireEvent.change(screen.getByLabelText("Periodo di confronto"), {
      target: { value: "2001–2011" },
    });
    expect(screen.getByText("-165 persone")).toBeVisible();

    fireEvent.change(screen.getByLabelText("Indicatore storico"), {
      target: { value: "over75" },
    });
    expect(screen.getByText("+1,8 punti percentuali")).toBeVisible();
    expect(screen.getByText("6,2%")).toBeVisible();
    expect(screen.getByText("8%")).toBeVisible();
    expect(screen.getByRole("link", { name: history.source })).toHaveAttribute(
      "href",
      history.url,
    );
    expect(screen.getByRole("link", { name: history.license })).toHaveAttribute(
      "href",
      history.licenseUrl,
    );
  });

  it("preserves the municipal code, geography, reference years and sources in the CSV", () => {
    render(<MunicipalHistory />);
    const download = screen.getByRole("link", { name: "Serie ISTAT in CSV" });
    const data = decodeURIComponent(
      download.getAttribute("href")!.split(",")[1],
    );
    const rows = data.split("\r\n").slice(1);
    expect(rows).toHaveLength(history.indicators.length * history.years.length);
    expect(
      rows.every((row) => row.startsWith('"079160","Lamezia Terme","2011",')),
    ).toBe(true);
    expect(
      rows.some(
        (row) => row.includes('"1991","residenti"') && row.includes('"70114"'),
      ),
    ).toBe(true);
    expect(
      rows.every(
        (row) => row.includes(history.source) && row.includes(history.license),
      ),
    ).toBe(true);
  });

  it("keeps the annual municipal series separate even when the years overlap", () => {
    const { annual, metadata } = LAMEZIA_DEMOGRAPHIC_TREND_DATA;
    render(<MunicipalHistory />);
    fireEvent.click(screen.getByText(/Residenti secondo il Comune/));
    const from = screen.getByLabelText("Anno iniziale");
    const to = screen.getByLabelText("Anno finale");
    const first = annual.findIndex((item) => item.year === 2001);
    const last = annual.findIndex((item) => item.year === 2011);
    fireEvent.change(to, { target: { value: String(last) } });
    fireEvent.change(from, { target: { value: String(first) } });
    expect(screen.getByText("Differenza 2001–2011")).toHaveTextContent(
      `+${(annual[last].population_resident - annual[first].population_resident).toLocaleString("it-IT", { useGrouping: "always" })} residenti`,
    );
    expect(screen.getByText("+222 persone")).toBeVisible();
    expect(
      screen.getByRole("link", { name: /Comune di Lamezia Terme/ }),
    ).toHaveAttribute("href", metadata.source_csv_url);
  });
});
