import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Convocazioni } from "@/pages/Convocazioni";

const { useListSedute } = vi.hoisted(() => ({ useListSedute: vi.fn() }));

vi.mock("@workspace/api-client-react", () => ({
  useListSedute,
  useListPublications: () => ({ data: [] }),
}));

const extraSession = {
  id: 123,
  date: "2026-12-01",
  agenda: "Ordine del giorno di test",
  organo: null,
  hasReport: false,
  odgMacrotemi: [],
};

describe("Convocazioni: citizen entry routes", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/convocazioni");
    useListSedute.mockReturnValue({ data: undefined, isLoading: false, isError: true });
  });
  afterEach(() => window.history.replaceState(null, "", "/"));
  it("places upcoming notices and archive search ahead of the additional list", () => {
    useListSedute.mockReturnValue({ data: [extraSession], isLoading: false, isError: false });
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
        name: "Documenti delle sedute aggiuntive",
      });
      expect(
        within(archive).getByRole("searchbox").compareDocumentPosition(upcoming) &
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
      expect(coverage).toHaveAttribute("id", "convocazioni-elenco");
      expect(
        within(archive).getAllByRole("link", { name: "Apri scheda" }),
      ).toHaveLength(4);
    } finally {
      clock.mockRestore();
    }
  });

  it("shows a clear fallback instead of zero counters or dead filters", () => {
    render(<Convocazioni />);
    expect(screen.getByText(/L’elenco aggiuntivo delle sedute non è disponibile/)).toBeVisible();
    expect(screen.queryByText("0 sedute visibili")).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Filtri convocazioni" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Filtri e documenti delle sedute aggiuntive" })).not.toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toBeVisible();
  });

  it("distinguishes a successful empty list from an unavailable feed", () => {
    useListSedute.mockReturnValue({ data: [], isLoading: false, isError: false });
    render(<Convocazioni />);
    expect(screen.getByText(/Non ci sono schede nell’elenco aggiuntivo/)).toBeVisible();
    expect(screen.queryByText(/non è disponibile/)).not.toBeInTheDocument();
    expect(screen.queryByText("0 sedute visibili")).not.toBeInTheDocument();
  });

  it("retains previously loaded cards and usable filters if a refresh fails", () => {
    useListSedute.mockReturnValue({ data: [extraSession], isLoading: false, isError: true });
    render(<Convocazioni />);
    expect(screen.getByText(/Vedi le ultime schede disponibili/)).toBeVisible();
    expect(screen.getByText(extraSession.agenda)).toBeVisible();
    expect(screen.getByRole("combobox", { name: "Filtra per organo" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Filtri e documenti delle sedute aggiuntive" })).toBeVisible();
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
    expect(new URLSearchParams(location.search).get("q"))
      .toBe("10 dicembre 2026 arti di strada");
    expect(screen.queryByRole("region", {
      name: "Prossime convocazioni documentate",
    })).not.toBeInTheDocument();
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
    expect(new URLSearchParams(location.search).has("q")).toBe(false);
    fireEvent.click(
      within(archive).getByRole("button", { name: "Mostra altre schede" }),
    );
    expect(
      within(archive).getAllByRole("link", { name: "Apri scheda" }),
    ).toHaveLength(8);
  });
  it("opens a shared search directly at the matching result", () => {
    window.history.replaceState(null, "", "/convocazioni?q=10+dicembre+2026+arti+di+strada");
    render(<Convocazioni />);
    expect(screen.getByRole("searchbox")).toHaveValue("10 dicembre 2026 arti di strada");
    expect(screen.getByRole("status")).toHaveTextContent("1 scheda trovata");
  });
});
