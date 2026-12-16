import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MobilityTravelInformation } from "@/components/opendata/MobilityTravelInformation";

const headline = "Acquafredda: concluso l’intervento in via Borboni di Napoli";
const document = "Leggi la determina comunale n. 2012/2026";

describe("The documented Acquafredda road works", () => {
  it("keeps the approved final account separate from current road restrictions", () => {
    render(<MobilityTravelInformation now={new Date("2026-12-11T18:00:00Z")} />);
    const summary = screen.getByText(headline, { selector: "summary" });
    const details = summary.closest("details")!;
    expect(details).not.toHaveAttribute("open");
    expect(summary).toHaveClass("min-h-11");
    fireEvent.click(summary);
    expect(details).toHaveAttribute("open");
    expect(details).toHaveTextContent(/certificati di ultimazione e regolare esecuzione/);
    expect(details).toHaveTextContent("97.977,29 euro IVA inclusa");
    expect(details).toHaveTextContent("Non è un avviso sulla circolazione attuale");
    const link = within(details).getByRole("link", { name: document });
    expect(link).toHaveAttribute("href", "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292392?p_p_state=pop_up");
    expect(link).toHaveClass("min-h-11");
  });

  it("shows only during the official publication window in Rome", () => {
    const { rerender } = render(<MobilityTravelInformation now={new Date("2026-12-10T22:59:59Z")} />);
    expect(screen.queryByText(headline)).not.toBeInTheDocument();
    rerender(<MobilityTravelInformation now={new Date("2026-12-10T23:00:00Z")} />);
    expect(screen.getByText(headline)).toBeVisible();
    rerender(<MobilityTravelInformation now={new Date("2026-12-26T22:59:59Z")} />);
    expect(screen.getByText(headline)).toBeVisible();
    rerender(<MobilityTravelInformation now={new Date("2026-12-26T23:00:00Z")} />);
    expect(screen.queryByText(headline)).not.toBeInTheDocument();
  });
});
