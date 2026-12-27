import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { PropostePubbliche } from "@/pages/PropostePubbliche";
import {
  MICROFOREST_PROPOSAL_ID,
  proposalDossierHref,
} from "@/data/proposalSessionRelations";

describe("Calendario delle proposte", () => {
  it("filtra sulle singole tappe senza confondere il mese selezionato con l’origine", () => {
    render(
      <Router>
        <PropostePubbliche />
      </Router>,
    );
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Cerca tra le proposte" }),
      { target: { value: "microforesta Vescio" } },
    );
    const dates = within(
      screen.getByRole("region", { name: "Distribuzione temporale" }),
    );
    fireEvent.click(
      dates.getByRole("button", {
        name: /novembre 2026, 1 evento su 1 proposta/,
      }),
    );
    const entry = screen.getByRole("article", { name: /microforesta/i });
    expect(entry.querySelector("time")).toHaveAttribute(
      "datetime",
      "2026-11-27",
    );
    expect(
      within(entry).getByRole("link", { name: /Apri scheda/ }),
    ).toHaveAttribute("href", proposalDossierHref(MICROFOREST_PROPOSAL_ID));
    fireEvent.click(dates.getByRole("button", { name: "Nascita" }));
    expect(dates.getByRole("button", { name: /novembre 2026/ })).toBeDisabled();
    expect(entry.querySelector("time")).toHaveAttribute(
      "datetime",
      "2026-09-29",
    );
  }, 30000);
  it("ripristina la ricerca, i filtri, la vista e il periodo al ritorno dal dossier senza alterarne l’URL", () => {
    const location = memoryLocation({
      path: "/proposte-civiche",
      record: true,
    });
    render(
      <Router hook={location.hook} searchHook={location.searchHook}>
        <PropostePubbliche />
      </Router>,
    );
    const field = () =>
      screen.getByRole("searchbox", { name: "Cerca tra le proposte" });
    fireEvent.change(field(), { target: { value: "microforesta Vescio" } });
    fireEvent.change(screen.getByLabelText("Promotore"), {
      target: { value: "Lidia Vescio" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Filoni" }));
    fireEvent.click(screen.getByRole("button", { name: "Nascita" }));
    fireEvent.click(
      screen.getByRole("button", { name: /settembre 2026, 1 proposta/ }),
    );
    const entry = () =>
      screen.getByRole("link", { name: /Apri scheda: .*microforesta/i });
    fireEvent.click(entry());
    expect(location.history.at(-1)).toBe(
      proposalDossierHref(MICROFOREST_PROPOSAL_ID),
    );
    expect(screen.queryByRole("searchbox")).toBeNull();
    fireEvent.click(
      screen.getByRole("link", { name: "Torna all’archivio delle proposte" }),
    );
    expect(location.history.at(-1)).toBe("/proposte-civiche");
    expect(field()).toHaveValue("microforesta Vescio");
    expect(screen.getByLabelText("Promotore")).toHaveValue("Lidia Vescio");
    for (const name of ["Filoni", "Nascita", /settembre 2026, 1 proposta/]) {
      expect(screen.getByRole("button", { name })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    }
    expect(entry()).toHaveFocus();
  }, 30000);
  it("ritorna alla pagina letta e riparte dalla prima se cambia il filtro", () => {
    const location = memoryLocation({
      path: "/proposte-civiche",
      record: true,
    });
    render(
      <Router hook={location.hook} searchHook={location.searchHook}>
        <PropostePubbliche />
      </Router>,
    );
    const pager = () => screen.getAllByLabelText("Pagina delle proposte")[0];
    fireEvent.change(pager(), { target: { value: "2" } });
    const link = screen.getAllByRole("link", { name: /^Apri scheda:/ })[0];
    const label = link.getAttribute("aria-label")!;
    fireEvent.click(link);
    expect(location.history.at(-1)).toMatch(
      /^\/proposte-civiche\?proposta=[a-z0-9-]+$/,
    );
    fireEvent.click(
      screen.getByRole("link", { name: "Torna all’archivio delle proposte" }),
    );
    expect(location.history.at(-1)).toBe("/proposte-civiche?pagina=2");
    expect(pager()).toHaveValue("2");
    expect(screen.getByRole("link", { name: label })).toHaveFocus();
    fireEvent.change(screen.getByLabelText("Localizzazione"), {
      target: { value: "citywide" },
    });
    expect(pager()).toHaveValue("1");
    expect(location.history.at(-1)).toBe("/proposte-civiche");
  });

  it("recupera la pagina dall’indirizzo senza inserire la ricerca nella cronologia", () => {
    const location = memoryLocation({
      path: "/proposte-civiche?pagina=3",
      record: true,
    });
    render(
      <Router hook={location.hook} searchHook={location.searchHook}>
        <PropostePubbliche />
      </Router>,
    );
    expect(screen.getAllByLabelText("Pagina delle proposte")[0]).toHaveValue(
      "3",
    );
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "Vescio" },
    });
    expect(location.history.at(-1)).toBe("/proposte-civiche");
  });

  it("presenta il percorso con le date delle fonti e la distinzione tra aggiornamento e convocazione", () => {
    const location = memoryLocation({
      path: proposalDossierHref(MICROFOREST_PROPOSAL_ID),
    });
    render(
      <Router hook={location.hook} searchHook={location.searchHook}>
        <PropostePubbliche />
      </Router>,
    );
    const events = screen.getByRole("list", { name: "Tappe documentate" });
    expect(events).toBeVisible();
    const rows = within(events).getAllByRole("listitem");
    expect(rows.map((row) => row.querySelector("time")?.dateTime)).toEqual([
      "2026-09-29",
      "2026-10-03",
      "2026-11-27",
      "2026-12-04",
    ]);
    expect(rows[2]).toHaveTextContent("Calendarizzazione istituzionale");
    expect(rows[2]).toHaveTextContent(
      "Nessuna discussione, approvazione o attuazione accertata",
    );
    expect(rows[3]).toHaveTextContent("Aggiornamento");
    // La convocazione è rimasta all’Albo fino al 30 novembre 2026.
    expect(rows[2]).toHaveTextContent("pubblicazione conclusa");
    expect(within(rows[2]).queryByRole("link")).not.toBeInTheDocument();
    expect(within(events).getAllByRole("link")).toHaveLength(3);
  });
});
