import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MobilityTravelInformation } from "@/components/opendata/MobilityTravelInformation";

const headline = "Intercity delle feste: fermata a Lamezia Centrale";

describe("festive Intercity notice in Open Data Mobility", () => {
  it("shows direction-specific service days from the operator, not preliminary regional train numbers", () => {
    render(<MobilityTravelInformation now={new Date("2026-12-11T11:00:00Z")} />);
    const notice = screen.getByRole("region", { name: headline });
    expect(notice).toHaveTextContent(/Fermata a Lamezia Terme Centrale in entrambe le direzioni/);
    expect(notice).toHaveTextContent(/IC 539 verso Reggio Calabria: giorni pari dal 18 al 30 dicembre, dispari dal 1° al 9 gennaio/);
    expect(notice).toHaveTextContent(/IC 538 verso Roma Termini: giorni dispari dal 19 al 31 dicembre, pari dal 2 al 10 gennaio/);
    expect(notice).toHaveTextContent(/verifica la singola corsa prima di partire/);
    expect(notice).not.toHaveTextContent(/525|526|\d{2}:\d{2}|biglietti in vendita/);
    expect(within(notice).getByText("18 dicembre 2026")).toHaveAttribute("datetime", "2026-12-18");
    expect(within(notice).getByText("10 gennaio 2027")).toHaveAttribute("datetime", "2027-01-10");
    const calendar = within(notice).getByRole("link", { name: "Calendario Intercity su Trenitalia" });
    const check = within(notice).getByRole("link", { name: "Cerca la tua corsa" });
    expect(calendar).toHaveAttribute("href", "https://www.trenitalia.com/it/intercity/collegamenti/intercity-roma-calabria.html");
    expect(check).toHaveAttribute("href", "https://www.trenitalia.com/it.html");
    expect(calendar).toHaveClass("min-h-11");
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

describe("regional mobility project statuses", () => {
  it("keeps funded pedestrian works distinct from the pending interchange proposal", () => {
    render(<MobilityTravelInformation now={new Date("2026-12-17T11:00:00Z")} />);
    const details = screen.getByText("Progetti di mobilità: a che punto sono").closest("details")!;
    expect(details).not.toHaveAttribute("open");
    expect(details).toHaveTextContent(/contratto di programma firmato.*17 dicembre 2026.*159 milioni.*100 milioni/);
    expect(details).toHaveTextContent(/decreto interministeriale di approvazione non è stato verificato/);
    expect(details).not.toHaveTextContent(/239 milioni/);
    expect(within(details).getByText("17 dicembre 2026")).toHaveAttribute("datetime", "2026-12-17");
    expect(within(details).getByText("Comunicato ENAC n. 65/2026")).toHaveAttribute("href", "https://comunicati.enac.gov.it/it/announcement/show/enac-e-sacal-firmano-i-contratti-di-programma-2025-2028-per-gli-aeroporti-di-lamezia-terme-e-reggio-calabria-investimenti-per-adeguamenti-infrastrutturali-e-generale-miglioramento-operativo");
    expect(details).toHaveTextContent(/4 milioni.*400\.000.*C85I26000050006.*non attesta l.incasso o l.avvio dei lavori/);
    expect(details).toHaveTextContent(/proposta in valutazione.*5,4 milioni.*non un finanziamento già assegnato/);
    expect(within(details).getByText("Decreto regionale n. 14928")).toHaveAttribute("href", expect.stringContaining("#page=9"));
    expect(within(details).getByText("Scheda del progetto su Calabria Europa")).toHaveAttribute("href", expect.stringContaining("calabriaeuropa.regione.calabria.it"));
  });
});
