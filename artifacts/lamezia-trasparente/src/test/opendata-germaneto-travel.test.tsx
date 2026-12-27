import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MobilityTravelInformation } from "@/components/opendata/MobilityTravelInformation";

describe("Mobility information for Campus and Cittadella", () => {
  it("distinguishes the railway stops and does not guarantee a connection", () => {
    render(<MobilityTravelInformation now={new Date("2026-12-11T12:00:00Z")} />);
    const section = screen.getByRole("region", { name: "Da Lamezia verso Campus e Cittadella" });
    expect(section).toHaveTextContent("Catanzaro RFI (non Catanzaro Lido)");
    expect(section).toHaveTextContent(/Germaneto.*adiacente.*Cittadella e Campus/);
    expect(section).toHaveTextContent("nei giorni feriali");
    expect(section).toHaveTextContent(/non garantisce la coincidenza.*accessibilità non sono stati verificati/);
    expect(within(section).getByText("9 dicembre 2026")).toHaveAttribute("datetime", "2026-12-09");
    const links = within(section).getAllByRole("link");
    expect(links).toHaveLength(3);
    links.forEach((link) => expect(link).toHaveClass("min-h-11"));
    expect(links[0]).toHaveAttribute("href", expect.stringContaining("rfi.it/ArriviPartenze/"));
    expect(links[1]).toHaveAttribute("href", "https://web.ferroviedellacalabria.it/file/orari/czsala-germaneto09122026.pdf");
    expect(links[2]).toHaveAttribute("href", expect.stringContaining("regione.calabria.it/metropolitana-di-catanzaro"));
  });
});
