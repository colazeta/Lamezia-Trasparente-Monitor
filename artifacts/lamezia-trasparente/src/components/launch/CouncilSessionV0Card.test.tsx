import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  CouncilSessionV0Detail,
  CouncilSessionV0SummaryCard,
} from "@/components/launch/CouncilSessionV0Card";
import { SedutaDetail } from "@/pages/SedutaDetail";
import { findCouncilSessionV0ReviewedRecord } from "@/data/councilSessionV0Reviewed";
import { sessionSummaries } from "@/data/sessionSummaries";

function reviewedRecord(id: string) {
  const session = findCouncilSessionV0ReviewedRecord(id);
  if (!session) throw new Error(`Missing reviewed record ${id}`);
  return session;
}

describe("CouncilSessionV0Card", () => {
  it("dates the programme by the day in Rome, including over midnight", () => {
    const source = reviewedRecord("albo-2026-290179-commissione-vi-2026-12-10");
    const session = {
      ...source,
      scheduledAt: { ...source.scheduledAt, value: "2026-12-09T23:15:00Z" },
    };
    const { container, rerender } = render(<CouncilSessionV0SummaryCard session={session} />);
    expect(container.querySelector(".civic-date-stamp")).toHaveAttribute("datetime", "2026-12-10");
    expect(screen.getByText("00:15")).toBeVisible();

    rerender(<CouncilSessionV0Detail session={session} />);
    expect(container.querySelector(".session-masthead time")).toHaveTextContent("giovedì");
    expect(screen.getByText("10 dicembre 2026 alle ore 00:15")).toBeVisible();
  });

  it("keeps editorial dates, missing dates and invalid source dates off the calendar", () => {
    const source = reviewedRecord("albo-2026-290179-commissione-vi-2026-12-10");
    const editorial = { ...source, provenance: undefined };
    const { container, rerender } = render(<CouncilSessionV0SummaryCard session={editorial} />);
    expect(container.querySelector("time")).toBeNull();
    expect(screen.getByText("Senza data")).toHaveClass("sr-only");

    for (const value of [null, "2026-02-31", "2026-12-09T09:00:00"]) {
      const session = { ...source, scheduledAt: { ...source.scheduledAt, value } };
      rerender(<CouncilSessionV0Detail session={session} />);
      expect(container.querySelector(".session-masthead time")).toBeNull();
      expect(screen.getByText("Senza data")).not.toHaveClass("sr-only");
    }
  });

  it("returns to the selected archive filters while sharing only the session URL", () => {
    const session = reviewedRecord("albo-2026-290179-commissione-vi-2026-12-10");
    const initial = { href: window.location.href, state: window.history.state };
    const filters = "q=ricarica&giorno=2026-12-10&tipo=commissioni";
    try {
      const summary = render(
        <CouncilSessionV0SummaryCard
          session={session}
          archiveQuery="ricarica"
          archiveSearch={filters + "&extra=ignore"}
        />,
      );
      fireEvent.click(screen.getByRole("link", { name: "Apri scheda" }));
      expect(window.location.pathname).toBe(`/convocazioni/${session.id}`);
      expect(window.location.search).toBe("");
      summary.unmount();
      render(
        <QueryClientProvider client={new QueryClient()}>
          <SedutaDetail />
        </QueryClientProvider>,
      );
      expect(screen.getByRole("link", { name: "Torna ai risultati" })).toHaveAttribute(
        "href", `/convocazioni?${filters}`,
      );
    } finally {
      window.history.replaceState(initial.state, "", initial.href);
    }
  });

  it("keeps the filtered return link through agenda and document jumps, scoped to this sitting", () => {
    const session = reviewedRecord("albo-2026-2491-consiglio-comunale-2026-07-21");
    const initial = { href: window.location.href, state: window.history.state };
    const pathname = `/convocazioni/${session.id}`;
    const filters = "q=21+luglio+2026&giorno=2026-07-21&tipo=consiglio";
    try {
      window.history.replaceState({ sessionArchiveSearch: filters }, "", pathname);
      render(
        <QueryClientProvider client={new QueryClient()}>
          <SedutaDetail />
        </QueryClientProvider>,
      );
      for (const fragment of ["ordine-del-giorno", "documenti-ufficiali"]) {
        // A native fragment navigation creates a history entry without Wouter state.
        act(() => window.history.pushState(null, "", pathname + "#" + fragment));
        expect(screen.getByRole("link", { name: "Torna ai risultati" })).toHaveAttribute(
          "href", `/convocazioni?${filters}`,
        );
      }
      act(() => window.history.pushState(null, "", "/convocazioni/albo-2026-290179-commissione-vi-2026-12-10"));
      expect(screen.getByRole("link", { name: "Torna alle convocazioni" })).toHaveAttribute(
        "href", "/convocazioni",
      );
    } finally {
      window.history.replaceState(initial.state, "", initial.href);
    }
  });

  it("does not claim to archive an official-link-only notice", () => {
    const session = reviewedRecord("albo-2026-290179-commissione-vi-2026-12-10");
    const { rerender } = render(<CouncilSessionV0SummaryCard session={session} />);

    expect(screen.queryByText(/allegato ufficiale archiviato/i)).not.toBeInTheDocument();

    rerender(<CouncilSessionV0Detail session={session} />);
    expect(document.querySelector('.session-review a[href*="id=748650"]')).toBeInTheDocument();
    expect(screen.getByText("Regolamento per l’installazione e la gestione di infrastrutture di ricarica per veicoli elettrici ad accesso pubblico.")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /copia archiviata/i, hidden: true }),
    ).not.toBeInTheDocument();
  });

  it("labels an editorial-only signal without implying official metadata", () => {
    const session = reviewedRecord(
      "editorial-commissione-i-sfiducia-presidente-2026-10",
    );

    const { rerender } = render(
      <CouncilSessionV0SummaryCard session={session} />,
    );

    expect(screen.getByText("Solo copertura editoriale")).toBeInTheDocument();
    expect(screen.queryByText(/da verificare/i)).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Avviso trovato nell’Albo/i),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Fonte ufficiale/i }),
    ).not.toBeInTheDocument();

    rerender(<CouncilSessionV0Detail session={session} />);
    expect(
      screen.getByRole("heading", { name: "Temi emersi dalla copertura" }),
    ).toBeInTheDocument();
    const coverageLinks = screen.getAllByRole("link", {
      name: /Lavori fermi in I Commissione/i,
    });
    expect(coverageLinks).toHaveLength(2);
    expect(coverageLinks[0]).toHaveAttribute(
      "href",
      expect.stringContaining("lametino.it"),
    );
    expect(coverageLinks[1]).toHaveAttribute(
      "href",
      expect.stringContaining("lameziaoggi.it"),
    );
    expect(
      screen.getByRole("link", {
        name: /scontro politico sulla sfiducia a Cristiano/i,
      }),
    ).toHaveAttribute("href", expect.stringContaining("ntacalabria.it"));
    expect(
      screen.getByText(/Fonte istituzionale non ancora acquisita/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/copertura editoriale non prova lo svolgimento/i),
    ).toBeInTheDocument();
    expect(screen.queryByText("Pubblicazione Albo")).not.toBeInTheDocument();
    expect(
      screen.queryByText(/La convocazione non prova lo svolgimento/i),
    ).not.toBeInTheDocument();
  });

  it("renders the officially confirmed council date without inventing a time", () => {
    const session = reviewedRecord("albo-2026-2673-consiglio-comunale");

    render(<CouncilSessionV0SummaryCard session={session} />);

    expect(
      screen.getByRole("heading", {
        name: "Consiglio comunale — seduta del 13 agosto 2026",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("13 agosto 2026")).toBeInTheDocument();
    expect(
      screen.queryByText(/13 agosto 2026.*02:00/i),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Seduta svolta")).toBeInTheDocument();
    // La riga dice che cosa c’è dentro: fonti e verifiche stanno nella scheda.
    expect(
      within(screen.getByRole("list", { name: "Nella scheda" }))
        .getAllByRole("listitem").map((li) => li.textContent),
    ).toEqual(["Riassunto", "3 video", "Voti", "7 articoli"]);
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("prioritises essential facts and agenda without repeating every field as a card", () => {
    const session = reviewedRecord("albo-2026-2648-commissione-ii-2026-08-10");

    render(<CouncilSessionV0Detail session={session} />);

    expect(
      screen.getByRole("heading", {
        name: "II Commissione consiliare permanente",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Ordine del giorno" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/proposta di deliberazione.*2259/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/debiti fuori bilancio/i)).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Titolo" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", {
        name: "Campi pubblicati e stato di verifica",
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Copia archiviata/i, hidden: true }),
    ).toHaveAttribute(
      "href",
      expect.stringContaining(
        "842702b2044b4b6f9a7b21a65eac2ab59866ee3f321872e6b28fd481598be304.pdf",
      ),
    );
    expect(
      screen.getByText(
        /La convocazione non prova lo svolgimento della seduta/i,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText("Stato della seduta")).not.toBeInTheDocument();
    expect(screen.getByText("Verifica delle fonti:")).toBeInTheDocument();
    expect(screen.queryByText("Non verificato")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Stato della seduta non verificato"),
    ).not.toBeInTheDocument();

    const navigation = screen.getByRole("navigation", {
      name: "Sezioni della scheda",
    });
    expect(
      within(navigation).getByRole("link", { name: "Ordine del giorno" }),
    ).toHaveAttribute("href", "#ordine-del-giorno");
    expect(
      within(navigation).getByRole("link", { name: "Articoli" }),
    ).toHaveAttribute("href", "#contenuti-collegati");
    expect(
      within(navigation).queryByRole("link", { name: /Video|Documenti/ }),
    ).not.toBeInTheDocument();
    expect(
      within(navigation).getByRole("link", { name: "Fonti" }),
    ).toHaveAttribute("href", "#fonti-limiti-v0");
    expect(
      screen.queryByText("Nessun video verificabile trovato."),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("Nessun documento successivo disponibile."),
    ).not.toBeInTheDocument();
  });

  it("shows the four announced items separately from the four decisions and editorial coverage", () => {
    render(<CouncilSessionV0Detail session={reviewedRecord("albo-2026-2491-consiglio-comunale-2026-07-21")} />);

    const nav = screen.getByRole("navigation", { name: "Sezioni della scheda" });
    expect(within(nav).getByRole("link", { name: "Delibere (4)" })).toHaveAttribute("href", "#documenti-ufficiali");
    expect(within(nav).getByRole("link", { name: "Ordine del giorno" })).toHaveAttribute("href", "#ordine-del-giorno");
    const agenda = within(screen.getByRole("region", { name: "Ordine del giorno" }));
    expect(agenda.getAllByRole("listitem").map((item) => item.textContent?.match(/proposta n. (\d+)/)?.[1]))
      .toEqual(["1839", "2073", "1719", "485"]);
    expect(agenda.getByText(/21 luglio, ore 11:00.*22 luglio, ore 12:00.*12:08 del 21 luglio/)).toBeInTheDocument();
    expect(agenda.getByRole("link", { name: /copia PDF su Delibo/i })).toHaveAttribute(
      "href", "https://www.delibo.it/api/documento/5Eu0Aj-byUOURwi2",
    );

    const official = screen.getByRole("region", { name: "Delibere della seduta" });
    const editorial = screen.getByRole("region", { name: "Copertura della seduta" });
    expect(official.compareDocumentPosition(editorial) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const links = within(official).getAllByRole("link");
    expect(links.map((link) => new URL(link.getAttribute("href")!).pathname)).toEqual([
      "/allegati/2026_2491_38_ALLEG",
      "/allegati/2026_2492_7_ALLEG",
      "/allegati/2026_2503_34_ALLEG",
      "/allegati/2026_2504_12_ALLEG",
    ]);
    expect(within(official).getByText(/non l[’']intero ordine del giorno o il verbale/i)).toBeInTheDocument();
  });

  it("describes a verified suspended sitting without contradicting its status", () => {
    const session = reviewedRecord(
      "albo-2026-3221-consiglio-comunale-2026-10-09",
    );

    const { rerender } = render(<CouncilSessionV0Detail session={session} />);

    expect(screen.getByText("Sospesa")).toBeInTheDocument();
    expect(
      screen.getByText(
        /fonte istituzionale successiva conferma che la seduta si è tenuta ed è stata sospesa/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/La convocazione non prova lo svolgimento/i),
    ).not.toBeInTheDocument();

    rerender(<CouncilSessionV0SummaryCard session={session} />);
    expect(screen.getByText("Seduta sospesa")).toBeInTheDocument();
  });

  it("keeps contextual articles separate from official session fields", () => {
    const session = reviewedRecord("albo-2026-2648-commissione-ii-2026-08-10");

    render(<CouncilSessionV0Detail session={session} />);

    expect(
      screen.getByRole("heading", { name: "Copertura della seduta" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Articoli e video non sostituiscono le fonti ufficiali/i,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("2 collegamenti")).toBeInTheDocument();
    expect(screen.getAllByText("Tema all'ordine del giorno")).toHaveLength(2);
    expect(screen.getAllByText("Perché è collegato")).toHaveLength(2);
    expect(
      screen.getByRole("link", {
        name: /Approvato in giunta l'assestamento generale di bilancio/i,
      }),
    ).toHaveAttribute("href", expect.stringContaining("lameziainforma.it"));
  });

  it("links precise press coverage to the verified council date without filling the agenda", () => {
    const session = reviewedRecord("albo-2026-2673-consiglio-comunale");

    render(<CouncilSessionV0Detail session={session} />);

    expect(screen.getAllByText("Stessa seduta")).toHaveLength(7);
    expect(
      screen.queryByText("Possibile corrispondenza"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: /Convocato Consiglio Comunale di Lamezia Terme/i,
      }),
    ).toHaveAttribute("href", expect.stringContaining("cityonelamezia.it"));
    expect(
      screen.getByRole("link", {
        name: /il Consiglio comunale approva l'assestamento/i,
      }),
    ).toHaveAttribute("href", expect.stringContaining("lametino.it"));
    expect(
      screen
        .getAllByRole("link", {
          name: /Sottoscritti 142 Progetti di Vita/i,
        })
        .some((link) =>
          link.getAttribute("href")?.includes("comune.lamezia-terme.cz.it"),
        ),
    ).toBe(true);
    // La registrazione intera sta una volta sola, in «Che cosa si è detto».
    expect(
      Array.from(document.querySelectorAll('a[href*="consiglio-comunale-del-13-agosto-consiglio-comunale"]'), (a) => a.className),
    ).toEqual(["replay-screen"]);
    expect(
      screen.getByRole("link", {
        name: "Salvatore Vescio — Consiglio comunale del 13 agosto 2026",
      }),
    ).toHaveAttribute("href", "https://www.instagram.com/reel/DcB8mBgtILm/");
    expect(
      screen.getByRole("link", {
        name: "Annita Vitale — intervento sul Piano di riequilibrio finanziario",
      }),
    ).toHaveAttribute("href", "https://www.instagram.com/reel/DcGRDc8o1qI/");
    expect(
      screen.getByRole("heading", { name: "Temi emersi dalla copertura" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /non dall’ordine del giorno ufficiale/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", {
        name: "Copia archiviata 2026/2755",
        hidden: true,
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Pubblicazione 2026/2755", hidden: true }),
    ).toHaveAttribute(
      "href",
      "https://albo.tinnvision.cloud/allegati/2026_2755_6_ALLEG?ente=00301390795",
    );
    expect(
      screen.getByText(/La copia verificata all’epoca non è più disponibile/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "Copia archiviata 2026/2829",
        hidden: true,
      }),
    ).toHaveAttribute(
      "href",
      "/data/public/albo/documents/2026/c520a61b989b9d54bffd4f84a8dc12b43723e553b83dda97f2dda91786e17d02.pdf",
    );
    expect(
      screen.getByRole("link", {
        name: "Copia archiviata 2026/2830",
        hidden: true,
      }),
    ).toHaveAttribute(
      "href",
      "/data/public/albo/documents/2026/4a68a39c72ad72032f60d956a05b70a8b6eadeef2a9972800f281dbe0edb214c.pdf",
    );
    expect(screen.getByText("13 agosto 2026")).toBeInTheDocument();
    expect(screen.getByText("Svolta")).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Ordine del giorno" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/fonte successiva conferma un solo punto/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/fonte istituzionale successiva conferma la seduta/i),
    ).toBeInTheDocument();
  });

  it("presents editorial live coverage separately from official streaming", () => {
    const base = reviewedRecord("albo-2026-2673-consiglio-comunale");
    const session = {
      ...base,
      contextResearch: {
        ...base.contextResearch,
        media: [
          {
            title: "Consiglio Comunale 13 Agosto 2026",
            url: "https://example.test/city-one-consiglio-2026-08-13",
            publisher: "City One",
            publishedAt: "2026-08-13",
            relationship: "possible_same_session" as const,
            mediaType: "live_stream" as const,
            availability: "live" as const,
            relevanceNote:
              "Video editoriale compatibile con organo e giornata; il test non lo usa come fonte ufficiale della seduta.",
            reviewedAt: "2026-08-23T10:00:00Z",
          },
        ],
      },
    };

    render(<CouncilSessionV0Detail session={session} />);

    expect(
      screen.getByRole("heading", { name: "Video e interviste" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Diretta editoriale.*In diretta al controllo del 23 agosto 2026/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Articoli e video non sostituiscono le fonti ufficiali/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: /Consiglio Comunale 13 Agosto 2026/i,
      }),
    ).toHaveAttribute(
      "href",
      "https://example.test/city-one-consiglio-2026-08-13",
    );
    expect(screen.getAllByText("Perché è collegato")).toHaveLength(8);
  });

  it("shows a VI Commission occurrence from the reviewed official attachment", () => {
    const session = reviewedRecord("albo-2026-2788-commissione-vi-2026-09-01");

    render(<CouncilSessionV0SummaryCard session={session} />);

    expect(
      screen.getByRole("heading", {
        name: "VI Commissione consiliare permanente — seduta del 1 settembre 2026",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/1 settembre 2026.*12:00/i)).toBeInTheDocument();
    expect(screen.queryByText("31 agosto 2026")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Apri scheda" })).toHaveAttribute(
      "href",
      "/convocazioni/albo-2026-2788-commissione-vi-2026-09-01",
    );
  });

  it("leaves out the sections that have nothing to show", () => {
    const base = reviewedRecord("albo-2026-2648-commissione-ii-2026-08-10");
    const session = {
      ...base,
      contextResearch: {
        status: "checked_no_match" as const,
        checkedAt: "2026-08-23T10:00:00Z",
        searchNote: "Nessuna corrispondenza precisa trovata.",
        articles: [],
        media: [],
      },
    };

    render(<CouncilSessionV0Detail session={session} />);

    const nav = screen.getByRole("navigation", { name: "Sezioni della scheda" });
    expect(within(nav).getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Ordine del giorno", "Fonti",
    ]);
    for (const name of [
      "Copertura della seduta",
      "Documenti e registrazioni",
      "Video",
      "Articoli",
    ])
      expect(
        screen.queryByRole("heading", { name, hidden: true }),
      ).not.toBeInTheDocument();
  });

  it("riassume la seduta con fonti già revisionate, senza nomi né virgolettati", () => {
    for (const summary of sessionSummaries) {
      const session = reviewedRecord(summary.session);
      const known = new Set(session.contextResearch.articles.map((a) => a.url));
      expect(summary.points.length).toBeLessThanOrEqual(5);
      const date = session.scheduledAt.value?.slice(0, 10);
      if (session.provenance && date) expect(summary.day).toBe(date);
      for (const { text, sources } of summary.points) {
        expect(text.split(/\s+/).length, text).toBeLessThanOrEqual(20);
        expect(text).not.toMatch(/[«»"“”]/);
        expect(sources.length).toBeGreaterThan(0);
        for (const url of sources) expect(known, url).toContain(url);
      }
    }
    const session = reviewedRecord(sessionSummaries[0].session);
    render(<CouncilSessionV0Detail session={session} />);
    const brief = screen.getByRole("region", { name: "In breve" });
    expect(brief).toHaveTextContent("Dai resoconti dei giornali, non dal verbale");
    // Dopo il riassunto gli interventi, poi il video. L’ordine del giorno non si ripete.
    const talk = screen.getByRole("region", { name: "Interventi" });
    const replay = screen.getByRole("region", { name: "Rivedi la seduta" });
    expect(brief.compareDocumentPosition(talk) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(talk.compareDocumentPosition(replay) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.queryByRole("region", { name: "Ordine del giorno" })).toBeNull();
  });
});
