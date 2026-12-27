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
  afterEach(() => {
    vi.useRealTimers();
    window.history.replaceState(null, "", "/");
  });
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
      const links = within(upcoming).getAllByRole("link");
      expect(links.length).toBeGreaterThan(3);
      expect(new Set(links.map(link => link.getAttribute("href"))).size).toBe(links.length);
      expect(within(upcoming).getAllByRole("heading", { level: 3 }).reduce((sum, heading) => sum + Number(heading.querySelector("span")?.textContent?.split(" ")[0]), 0)).toBe(links.length);
      expect(links[0].querySelector("time")).toHaveAttribute("datetime", "2026-12-09T10:00:00+01:00");
      expect(links[1]).toHaveTextContent("L’avviso riguarda più date");
      fireEvent.click(screen.getByRole("button", { name: "Archivio" }));
      expect(coverage).toHaveAttribute("id", "convocazioni-elenco");
      expect(
        within(archive).getAllByRole("link", { name: "Apri scheda" }),
      ).toHaveLength(4);
    } finally {
      clock.mockRestore();
    }
  });

  it("shows only the archive instead of zero counters or dead filters", () => {
    render(<Convocazioni />);
    expect(screen.queryByText(/elenco aggiuntivo/)).not.toBeInTheDocument();
    expect(screen.queryByText("0 sedute visibili")).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Filtri convocazioni" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Filtri e documenti delle sedute aggiuntive" })).not.toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toBeVisible();
  });

  it("does not announce an additional list that is empty", () => {
    useListSedute.mockReturnValue({ data: [], isLoading: false, isError: false });
    render(<Convocazioni />);
    expect(screen.queryByText(/elenco aggiuntivo/)).not.toBeInTheDocument();
    expect(screen.queryByText("0 sedute visibili")).not.toBeInTheDocument();
  });

  it("retains previously loaded cards and usable filters if a refresh fails", () => {
    useListSedute.mockReturnValue({ data: [extraSession], isLoading: false, isError: true });
    render(<Convocazioni />);
    expect(screen.getByText(/Vedi le ultime schede disponibili/)).toBeVisible();
    expect(screen.getByText(extraSession.agenda)).toBeVisible();
    expect(screen.getByText(extraSession.agenda).closest("a")).toBeNull();
    expect(screen.getByRole("combobox", { name: "Filtra per votazioni" })).toBeVisible();
    expect(screen.getByRole("combobox", { name: "Filtra per organo" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Filtri e documenti delle sedute aggiuntive" })).toBeVisible();
  });

  it("keeps the administrative evidence separate from audio, minutes, and archive results", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-12T12:00:00Z"));
    render(<Convocazioni />);
    const summary = screen.getByText("Registrazioni e trascrizioni del Consiglio");
    const note = summary.closest("details")!;
    expect(note).not.toHaveAttribute("open");
    fireEvent.click(summary);
    expect(note).toHaveAttribute("open");
    expect(note).toHaveTextContent(/9 e 13 ottobre, 3 e 19 novembre 2026/);
    expect(note).toHaveTextContent(/Non contiene le registrazioni né le trascrizioni/);
    const links = within(note).getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName("Leggi la determina nell’Albo ufficiale");
    expect(links[0]).toHaveAttribute(
      "href",
      "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292362?p_p_state=pop_up",
    );
    expect(note.querySelector("audio, video")).toBeNull();

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "10 dicembre 2026 arti di strada" },
    });
    expect(note).not.toBeInTheDocument();
    expect(screen.getByText("1 scheda trovata")).toBeVisible();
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
  it("puts the requested day before matches in other agendas, retaining both", () => {
    window.history.replaceState(null, "", "/convocazioni?q=13+agosto+2026");
    render(<Convocazioni />);
    const archive = within(screen.getByRole("region", { name: "Cerca nell’archivio" }));
    const heading = () => archive.getAllByRole("heading", { level: 3 })[0];
    expect(heading()).toHaveTextContent("13 agosto 2026");
    expect(archive.getByRole("heading", { name: /Consiglio comunale — seduta del 9 ottobre 2026/ })).toBeVisible();
    expect(archive.getByRole("status")).toHaveTextContent("Prima le schede del giorno cercato");
    expect(archive.getAllByRole("link", { name: "Apri scheda" })[0]).toHaveAttribute(
      "href",
      "/convocazioni/albo-2026-2673-consiglio-comunale",
    );
    for (const value of ["13/08/2026", "13-8-2026", "2026-08-13"]) {
      fireEvent.change(archive.getByRole("searchbox"), { target: { value } });
      expect(heading()).toHaveTextContent("13 agosto 2026");
      expect(new URLSearchParams(location.search).get("q")).toBe(value);
    }
    fireEvent.click(archive.getByRole("button", { name: "Azzera" }));
    expect(archive.getByRole("status")).not.toHaveTextContent("Prima le schede");
    expect(archive.getByRole("searchbox")).toHaveFocus();
  });

  it("shows a first-of-month session without having to load more cards", () => {
    render(<Convocazioni />);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "1 dicembre 2026" },
    });
    const archive = within(screen.getByRole("region", { name: "Cerca nell’archivio" }));
    expect(archive.getAllByRole("link", { name: "Apri scheda" })[0]).toHaveAttribute(
      "href",
      expect.stringContaining("2026-12-01"),
    );
    expect(archive.getByRole("button", { name: "Mostra altre schede" })).toBeVisible();
  });

  it("opens a shared search directly at the matching result", () => {
    window.history.replaceState(null, "", "/convocazioni?q=10+dicembre+2026+arti+di+strada");
    render(<Convocazioni />);
    expect(screen.getByRole("searchbox")).toHaveValue("10 dicembre 2026 arti di strada");
    expect(screen.getByRole("status")).toHaveTextContent("1 scheda trovata");
    expect(screen.getByRole("link", { name: "Apri scheda" })).toHaveAttribute(
      "href", "/convocazioni/albo-2026-289929-commissione-iv-2026-12-10",
    );
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "30 dicembre 2026 stadi" },
    });
    expect(screen.getByRole("status")).toHaveTextContent("1 scheda trovata");
    expect(screen.getByRole("link", { name: "Apri scheda" })).toHaveAttribute(
      "href", "/convocazioni/albo-2026-297640-consiglio-comunale-2026-12-30",
    );
  });
  it("uses the civil day of a sitting and retains the filters when combining it with a topic", () => {
    window.history.replaceState(null, "", "/convocazioni?src=home");
    render(<Convocazioni />);
    fireEvent.click(screen.getByRole("button", { name: "Calendario" }));
    const calendar = within(screen.getByRole("group", { name: "Calendario delle sedute" }));
    const month = calendar.getByRole("combobox", { name: "Mese in archivio" });
    fireEvent.change(month, { target: { value: "2026-12" } });
    const day = calendar.getByRole("button", { name: /10 dicembre 2026, 2 schede/ });
    fireEvent.click(day);
    expect(day).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("2 schede trovate");
    expect(new URLSearchParams(location.search).get("giorno")).toBe("2026-12-10");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "arti di strada" } });
    expect(screen.getByRole("status")).toHaveTextContent("1 scheda trovata");
    const link = screen.getByRole("link", { name: "Apri scheda" });
    expect(link.getAttribute("href")).toMatch(/commissione-iv-2026-12-10$/);
    expect(screen.getByText("Nell’avviso per più date").parentElement).toHaveTextContent("arti di strada");
    fireEvent.click(screen.getByRole("button", { name: "Azzera" }));
    expect(location.search).toBe("?src=home&vista=calendario");
  });

  it("keeps the active week aligned under the weekdays and lets mobile users open the entire month", () => {
    window.history.replaceState(null, "", "/convocazioni?giorno=2026-12-10");
    render(<Convocazioni />);
    const calendar = within(screen.getByRole("group", { name: "Calendario delle sedute" }));
    const toggle = calendar.getByRole("button", { name: /Dicembre 2026 Intero mese/ });
    const target = calendar.getByRole("button", { name: /10 dicembre 2026, 2 schede/ });
    const previous = calendar.getByRole("button", { name: /martedì 1 dicembre 2026,/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(target).toHaveAttribute("data-in-week", "true");
    expect(target.style.gridColumn).toBe("4"); // Thursday
    expect(previous).toHaveAttribute("data-in-week", "false");
    expect(previous.style.gridColumn).toBe("2"); // December starts on a Tuesday
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById(toggle.getAttribute("aria-controls")!)).toHaveAttribute("data-expanded", "true");
    fireEvent.click(previous);
    expect(location.search).toContain("giorno=2026-12-01");
    expect(previous).toHaveAttribute("data-in-week", "true");
    expect(target).toHaveAttribute("data-in-week", "false");
  });

  it("keeps the session and official source independently reachable with context closed", () => {
    window.history.replaceState(null, "", "/convocazioni?giorno=2026-12-10&q=infrastrutture");
    render(<Convocazioni />);
    const card = within(screen.getByTestId("council-session-summary"));
    const open = card.getByRole("link", { name: "Apri scheda" });
    expect(open).toHaveAccessibleDescription(/VI Commissione consiliare permanente.*10 dicembre 2026/);
    expect(open.getAttribute("href")).toMatch(/commissione-vi-2026-12-10$/);
    expect(card.getByRole("link", { name: "Fonte ufficiale" })).toHaveAttribute("href", expect.stringContaining("id=748650"));
    expect(card.getByText(/consultabile presso il Comune/)).toBeVisible();
    const summary = card.getByText(/Verifiche e contesto/);
    const disclosure = summary.closest("details")!;
    expect(disclosure).not.toHaveAttribute("open");
    fireEvent.click(summary);
    expect(disclosure).toHaveAttribute("open");
    expect(within(disclosure).getByText("Allegato ufficiale controllato")).toBeVisible();
  });

  it("restores shared dates, honours the selected month and separates undated records", () => {
    window.history.replaceState(null, "", "/convocazioni?giorno=2026-10-09&tipo=consiglio");
    render(<Convocazioni />);
    expect(screen.getByRole("button", { name: /9 ottobre 2026, 1 scheda/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("link", { name: "Apri scheda" })).toHaveAttribute("href", "/convocazioni/albo-2026-3221-consiglio-comunale-2026-10-09");
    fireEvent.click(screen.getByRole("button", { name: "Mese precedente in archivio" }));
    expect(location.search).toContain("mese=2026-09");
    expect(location.search).not.toContain("giorno=");
    expect(screen.getByRole("status")).toHaveTextContent("Nessuna scheda trovata");
    fireEvent.click(screen.getByRole("button", { name: /Senza data/ }));
    expect(location.search).toContain("senzaData=1");
    expect(location.search).not.toContain("mese=");
    expect(screen.getByRole("status")).toHaveTextContent("2 schede trovate");
    expect(document.querySelector(".sessions-agenda .civic-date-stamp")).toBeNull();
  });
});
