import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MobilityTravelInformation } from "@/components/opendata/MobilityTravelInformation";

const headline = "Paola–Cosenza: bus al posto dei treni";

describe("The Paola–Cosenza railway works notice", () => {
  it("offers a date-based search and a live board ahead of service notices", () => {
    render(<MobilityTravelInformation now={new Date("2026-12-13T12:00:00Z")} />);
    const shortcuts = screen.getByRole("list", { name: "Orari ferroviari e avvisi ufficiali" });
    const links = within(shortcuts).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "https://www.trenitalia.com/it.html",
      "https://iechub.rfi.it/ArriviPartenze/ArrivalsDepartures/Monitor?Arrivals=False&PlaceId=75&Search=",
      "https://www.trenitalia.com/it/informazioni/lavori-programmati.html?region-lp=calabria",
    ]);
    expect(links[0]).toHaveAccessibleName("Cerca un treno per data");
    expect(links[1]).toHaveAccessibleName("Partenze in tempo reale da Lamezia Centrale");
    expect(links.every((link) => link.classList.contains("min-h-11"))).toBe(true);
    expect(shortcuts.compareDocumentPosition(screen.getByRole("region", { name: headline })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("shows scope, dates, actual transfer stop and official links in the advance notice", () => {
    render(<MobilityTravelInformation now={new Date("2026-12-10T12:00:00Z")} />);
    const notice = screen.getByRole("region", { name: headline });
    expect(notice).toHaveTextContent("la tratta ferroviaria Paola–Cosenza è sospesa per lavori");
    expect(notice).toHaveTextContent(/via Nuova del Porto, davanti alla Capitaneria di Porto, a circa 200 m/);
    expect(notice).toHaveTextContent("verifica la corsa per il giorno del viaggio");
    expect(within(notice).getByText("13 dicembre 2026")).toHaveAttribute("datetime", "2026-12-13");
    expect(within(notice).getByText("27 gennaio 2027")).toHaveAttribute("datetime", "2027-01-27");
    const rfi = within(notice).getByRole("link", { name: "Fermate e orari dei bus (RFI)" });
    const planner = within(notice).getByRole("link", { name: "Controlla la corsa su Trenitalia" });
    expect(rfi).toHaveAttribute("href", "https://www.rfi.it/it/news-e-media/infomobilita/avvisi/2026/12/13/linea-paola---cosenza-.html");
    expect(planner).toHaveAttribute("href", "https://www.trenitalia.com/it.html");
    expect(rfi).toHaveClass("min-h-11");
    expect(planner).toHaveClass("min-h-11");
    const airportBus = within(notice).getByRole("link", { name: "Orari aeroporto–Cosenza (FdC, PDF)" });
    expect(airportBus).toHaveAttribute("href", "https://web.ferroviedellacalabria.it/file/orari/sacal-cosenza.pdf");
    expect(airportBus).toHaveClass("min-h-11");
    expect(notice).toHaveTextContent(/Parti dall’aeroporto di Lamezia\?.*senza cambio a Paola/);
    expect(notice).toHaveTextContent("Controlla il giorno e la fermata di arrivo.");
  });

  it("does not display before verification or after the last day in Rome", () => {
    const { rerender } = render(<MobilityTravelInformation now={new Date("2026-12-09T22:59:59Z")} />);
    expect(screen.queryByRole("region", { name: headline })).not.toBeInTheDocument();
    rerender(<MobilityTravelInformation now={new Date("2026-12-09T23:00:00Z")} />);
    expect(screen.getByRole("region", { name: headline })).toBeVisible();
    rerender(<MobilityTravelInformation now={new Date("2027-01-27T22:59:59Z")} />);
    expect(screen.getByRole("region", { name: headline })).toBeVisible();
    rerender(<MobilityTravelInformation now={new Date("2027-01-27T23:00:00Z")} />);
    expect(screen.queryByRole("region", { name: headline })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Avvisi Trenitalia per la Calabria" })).toBeVisible();
  });
});
