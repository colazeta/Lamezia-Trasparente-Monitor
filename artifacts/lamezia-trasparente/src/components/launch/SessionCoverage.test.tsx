import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { findCouncilSessionV0ReviewedRecord } from "@/data/councilSessionV0Reviewed";
import { sessionRecordings } from "@/data/sessionRecordings";
import { SedutaDetail } from "@/pages/SedutaDetail";
import { CouncilSessionV0Detail } from "./CouncilSessionV0Card";
import { ReviewedSessionsArchive } from "./ReviewedSessionsArchive";
import { SessionPlayer } from "./SessionCoverage";

const october = findCouncilSessionV0ReviewedRecord(
  "albo-2026-3221-consiglio-comunale-2026-10-09",
)!;

describe("Rassegna delle sedute", () => {
  it("opens a session from the filtered list and restores the content filter", () => {
    const initial = { href: window.location.href, state: window.history.state };
    try {
      window.history.replaceState(null, "", "/convocazioni");
      const archive = render(<ReviewedSessionsArchive />);
      fireEvent.click(screen.getByRole("button", { name: "Con articoli" }));
      expect(window.location.search).toBe("?contenuti=articoli");
      fireEvent.click(screen.getByRole("button", { name: "Con video" }));
      expect(window.location.search).toBe("?contenuti=video");
      expect(
        screen.getByRole("button", { name: "Con articoli" }),
      ).toHaveAttribute("aria-pressed", "false");
      const cards = screen.getAllByTestId("council-session-summary");
      for (const card of cards)
        expect(within(card).getByText(/^\d+ video$/)).toBeVisible();
      fireEvent.click(within(cards[0]).getByRole("link", { name: "Apri scheda" }));
      expect(window.location.search).toBe("");
      archive.unmount();
      render(
        <QueryClientProvider client={new QueryClient()}>
          <SedutaDetail />
        </QueryClientProvider>,
      );
      expect(
        screen.getByRole("link", { name: "Torna ai risultati" }),
      ).toHaveAttribute("href", "/convocazioni?contenuti=video");
    } finally {
      window.history.replaceState(initial.state, "", initial.href);
    }
  });

  it("preserves complete agenda and source links behind short previews", () => {
    const { container } = render(<CouncilSessionV0Detail session={october} />);
    const talk = within(screen.getByRole("region", { name: "Ordine del giorno" }));
    const read = new Set<string>();
    for (const row of talk.getAllByRole("button", { expanded: false })) {
      fireEvent.click(row);
      for (const title of october.agenda.value!)
        if (talk.queryByText((_, el) => el?.tagName === "LI" && !!el.closest(".iv-official") && el.textContent!.includes(title)))
          read.add(title);
    }
    // Il punto 1 non ha interventi riportati: il titolo ufficiale sta già nella riga.
    expect(talk.getByText(october.agenda.value![0])).toBeTruthy();
    expect(read.size).toBe(october.agenda.value!.length - 1);
    expect(talk.getByRole("link", { name: "Convocazione ufficiale" })).toHaveAttribute(
      "href",
      october.agenda.sourceUrl,
    );
    const articles = october.contextResearch.articles;
    expect(container.querySelectorAll(".press-headline")).toHaveLength(7);
    fireEvent.click(screen.getByRole("button", { name: /Tutti gli articoli/ }));
    expect(
      Array.from(container.querySelectorAll(".press-headline"), (el) =>
        el.getAttribute("href"),
      ),
    ).toEqual(articles.map((item) => item.url));
    const publisher = articles.at(-1)!.publisher;
    fireEvent.change(
      screen.getByRole("combobox", { name: "Filtra gli articoli per testata" }),
      { target: { value: publisher } },
    );
    expect(
      Array.from(container.querySelectorAll(".press-headline"), (el) =>
        el.getAttribute("href"),
      ),
    ).toEqual(
      articles
        .filter((item) => item.publisher === publisher)
        .slice(0, 7)
        .map((item) => item.url),
    );
  });

  it("never embeds unavailable videos or preloads YouTube before consent", () => {
    const { container } = render(<CouncilSessionV0Detail session={october} />);
    fireEvent.click(screen.getByRole("button", { name: /Tutti i video/ }));
    expect(container.querySelector("iframe, audio, video")).toBeNull();
    const unavailable = container.querySelector('[data-unavailable="true"]')!;
    expect(unavailable).toHaveTextContent(/Collegamento non disponibile/);
    expect(unavailable.querySelector("button")).toBeNull();
    // Le due registrazioni intere stanno già nel lettore della seduta.
    const shown = Array.from(container.querySelectorAll(".press-video-link"), (a) => a.getAttribute("href"));
    for (const { url } of sessionRecordings) expect(shown).not.toContain(url);
  });

  it("loads YouTube only on request and closes it again", () => {
    const { container } = render(
      <SessionPlayer title="Test" url="https://www.youtube.com/watch?v=36nih-4G2GA" />,
    );
    expect(container.querySelector("iframe")).toBeNull();
    const button = screen.getByRole("button", { name: /Carica il video da YouTube/ });
    fireEvent.click(button);
    expect(container.querySelector("iframe")).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/36nih-4G2GA",
    );
    fireEvent.click(button);
    expect(container.querySelector("iframe")).toBeNull();
  });

  it("uses native controls on request for a direct audio file, never for a web page", () => {
    const { container, rerender } = render(
      <SessionPlayer title="Test" url="https://example.test/recording.mp3" />,
    );
    expect(container.querySelector("audio")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Carica audio/ }));
    expect(container.querySelector("audio")).toHaveAttribute("controls");
    expect(container.querySelector("audio")).toHaveAttribute("preload", "none");
    rerender(
      <SessionPlayer
        title="Test"
        url="https://example.test/watch?v=36nih-4G2GA"
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
