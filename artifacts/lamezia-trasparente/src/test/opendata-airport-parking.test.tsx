import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MobilityTravelInformation } from "@/components/opendata/MobilityTravelInformation";

describe("airport parking guidance in Open Data Mobility", () => {
  it("distinguishes the gate allowance, blue bays, and paid parking", () => {
    render(<MobilityTravelInformation />);
    const parking = document.querySelector<HTMLElement>("#opendata-airport-parking")!;
    expect(within(parking).getByRole("heading", { name: "Sosta all’aeroporto di Lamezia" })).toBeVisible();
    expect(within(parking).getByText(/stalli blu Kiss & Fly/)).toHaveTextContent(
      /20 minuti gratuiti, per non più di tre accessi al giorno per veicolo/,
    );
    expect(within(parking).getByText(/stalli blu Kiss & Fly/)).toHaveTextContent(/paga in anticipo/);
    expect(within(parking).getByText(/parcheggi a pagamento P1 o P2/)).toBeVisible();
    expect(parking).not.toHaveTextContent(/23:59|24 ore|105/);
  });

  it("links to the authorities without collecting or passing a plate", () => {
    render(<MobilityTravelInformation />);
    expect(screen.getByRole("link", { name: "Indicazioni SACAL sulla sosta" })).toHaveAttribute(
      "href", "https://sacal.it/it/services/parcheggio-lamezia-terme/",
    );
    expect(screen.getByRole("link", { name: "Tariffe e assistenza P1/P2" })).toHaveAttribute(
      "href", "https://www.apcoa.it/sosta-breve/sedi/lamezia-terme-airport",
    );
    expect(screen.getByRole("link", { name: "Verifica il transito su APCOA" })).toHaveAttribute(
      "href", "https://pagatransiti.lamezia.apcoa.it/it/",
    );
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Consulta gli orari del gestore" })).toBeVisible();
  });
});

describe("dated holiday notice for the airport shuttle", () => {
  it("shows the two holidays, verification date and operator caveat", () => {
    render(<MobilityTravelInformation now={new Date("2026-12-08T11:00:00Z")} />);
    const notice = screen.getByText(/per il 25 dicembre 2026 e il 1° gennaio 2027/);
    expect(notice).toHaveTextContent(/8 dicembre 2026.*07:15 alle 20:15/);
    expect(notice).toHaveTextContent(/verifica gli avvisi del gestore e la singola corsa nel PDF/);
    expect(within(notice).getByText("8 dicembre 2026")).toHaveAttribute("datetime", "2026-12-08");
  });

  it("hides the excerpt at Rome midnight but keeps the official timetable", () => {
    const { rerender } = render(<MobilityTravelInformation now={new Date("2027-01-01T22:59:59Z")} />);
    expect(screen.getByText(/per il 25 dicembre 2026 e il 1° gennaio 2027/)).toBeVisible();
    rerender(<MobilityTravelInformation now={new Date("2027-01-01T23:00:00Z")} />);
    expect(screen.queryByText(/per il 25 dicembre 2026 e il 1° gennaio 2027/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Orari navetta 90 (PDF)" })).toBeVisible();
  });
});
