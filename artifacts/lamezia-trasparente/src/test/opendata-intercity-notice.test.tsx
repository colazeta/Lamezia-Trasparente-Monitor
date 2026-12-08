import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MobilityTravelInformation } from "@/components/opendata/MobilityTravelInformation";

const headline = "Intercity delle feste: fermata annunciata a Lamezia";

describe("festive Intercity notice in Open Data Mobility", () => {
  it("distinguishes the dated regional announcement from the operator's timetable", () => {
    render(<MobilityTravelInformation now={new Date("2026-12-08T11:00:00Z")} />);
    const notice = screen.getByRole("region", { name: headline });
    expect(notice).toHaveTextContent(/annuncia gli Intercity 525 e 526/);
    expect(notice).toHaveTextContent(/fermata a Lamezia Terme Centrale in entrambe le direzioni/);
    expect(notice).toHaveTextContent(/12 corse per direzione.*non un servizio giornaliero/);
    expect(notice).not.toHaveTextContent(/\d{2}:\d{2}|biglietti in vendita/);
    expect(within(notice).getByText("24 novembre 2026")).toHaveAttribute("datetime", "2026-11-24");
    expect(within(notice).getByText("18 dicembre 2026")).toHaveAttribute("datetime", "2026-12-18");
    expect(within(notice).getByText("10 gennaio 2027")).toHaveAttribute("datetime", "2027-01-10");
    const announcement = within(notice).getByRole("link", { name: "Leggi l’annuncio della Regione" });
    const check = within(notice).getByRole("link", { name: "Verifica il viaggio su Trenitalia" });
    expect(announcement).toHaveAttribute("href", expect.stringMatching(/^https:\/\/www\.regione\.calabria\.it\//));
    expect(check).toHaveAttribute("href", "https://www.trenitalia.com/it.html");
    expect(announcement).toHaveClass("min-h-11");
    expect(check).toHaveClass("min-h-11");
  });

  it("expires at Rome midnight with the standard rail advice unaffected", () => {
    const { rerender } = render(<MobilityTravelInformation now={new Date("2027-01-10T22:59:59Z")} />);
    expect(screen.getByRole("region", { name: headline })).toBeVisible();
    rerender(<MobilityTravelInformation now={new Date("2027-01-10T23:00:00Z")} />);
    expect(screen.queryByRole("region", { name: headline })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Avvisi Trenitalia per la Calabria" })).toBeVisible();
  });
});
