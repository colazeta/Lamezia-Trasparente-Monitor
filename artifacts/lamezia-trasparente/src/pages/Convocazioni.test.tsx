import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Convocazioni } from "@/pages/Convocazioni";

vi.mock("@workspace/api-client-react", () => ({
  useListSedute: () => ({ data: [], isLoading: false, isError: true }),
  useListPublications: () => ({ data: [] }),
}));

describe("Convocazioni: citizen entry routes", () => {
  it("places upcoming notices and archive search ahead of API coverage", () => {
    const clock = vi
      .spyOn(Date, "now")
      .mockReturnValue(Date.parse("2026-12-08T12:00:00+01:00"));
    try {
      render(<Convocazioni />);
      const upcoming = screen.getByRole("region", {
        name: "Prossime convocazioni documentate",
      });
      const archive = screen.getByRole("region", {
        name: "Cerca nell’archivio",
      });
      const coverage = screen.getByRole("region", {
        name: "Copertura documentale nella base API",
      });
      expect(
        upcoming.compareDocumentPosition(archive) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(
        archive.compareDocumentPosition(coverage) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      const links = within(upcoming).getAllByRole("listitem");
      expect(links).toHaveLength(3);
      expect(links[0]).toHaveTextContent("9 dicembre 2026 alle ore 10:00");
      expect(links[1]).toHaveTextContent("L’avviso riguarda più date");
      expect(
        within(upcoming).getByRole("link", { name: "Cerca nell’archivio" }),
      ).toHaveAttribute("href", "#archivio-sedute");
      expect(coverage).toHaveAttribute("id", "convocazioni-elenco");
      expect(
        within(archive).getAllByRole("link", { name: "Apri scheda" }),
      ).toHaveLength(4);
    } finally {
      clock.mockRestore();
    }
  });

  it("searches source-reviewed cards despite the API being unavailable", () => {
    render(<Convocazioni />);
    const archive = screen.getByRole("region", { name: "Cerca nell’archivio" });
    const input = within(archive).getByRole("searchbox", {
      name: "Data, commissione o argomento",
    });
    fireEvent.change(input, {
      target: { value: "10 dicembre 2026 arti di strada" },
    });
    expect(within(archive).getByRole("status")).toHaveTextContent(
      "1 scheda trovata",
    );
    expect(
      within(archive).getByRole("link", { name: "Apri scheda" }),
    ).toHaveAttribute(
      "href",
      "/convocazioni/albo-2026-289929-commissione-iv-2026-12-10",
    );
    fireEvent.change(input, { target: { value: "nessuna-seduta-xyz" } });
    expect(within(archive).getByRole("status")).toHaveTextContent(
      "Nessuna scheda trovata",
    );
    fireEvent.click(within(archive).getByRole("button", { name: "Azzera" }));
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    fireEvent.click(
      within(archive).getByRole("button", { name: "Mostra altre schede" }),
    );
    expect(
      within(archive).getAllByRole("link", { name: "Apri scheda" }),
    ).toHaveLength(8);
  });
});
