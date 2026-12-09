import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CommandPalette } from "@/components/search/CommandPalette";

describe("CommandPalette civic search", () => {
  it("loads real civic records on demand after two query characters", async () => {
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: vi.fn(),
    });
    render(<CommandPalette onOpenChange={vi.fn()} open />);

    const input = screen.getByPlaceholderText(
      "Cerca un tema, una seduta, una persona...",
    );
    fireEvent.change(input, { target: { value: "Paolo Mascaro" } });

    expect(
      screen.getByText("Ricerca nell'indice civico..."),
    ).toBeInTheDocument();

    expect(
      await screen.findByText("Paolo Mascaro", {}, { timeout: 5_000 }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Sedute, proposte, dati e profili pubblici"),
    ).toBeInTheDocument();
    const profile = screen.getByRole("option", { name: /Paolo Mascaro/ });
    expect(within(profile).getByText("Profilo pubblico")).toBeInTheDocument();
    expect(
      screen.queryByText("Nessun risultato trovato."),
    ).not.toBeInTheDocument();
  });
  it("finds the published Scordovillo session and offers archives for a miss", async () => {
    render(<CommandPalette onOpenChange={vi.fn()} open />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "Scordovillo" } });
    expect(
      await screen.findByText(/Consiglio comunale aperto su Scordovillo/),
    ).toBeInTheDocument();
    const session = screen.getByRole("option", {
      name: /Consiglio comunale aperto su Scordovillo/,
    });
    const resultsGroup = session.closest<HTMLElement>("[cmdk-group]")!;
    expect(within(resultsGroup).getAllByRole("option")[0]).toBe(session);
    expect(within(session).getByText(/Contesto da fonti editoriali/)).toBeInTheDocument();
    expect(within(session).getByText("Seduta")).toBeInTheDocument();
    expect(within(session).getByText("Stato della seduta non verificato")).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "zzzzinesistente" } });
    expect(
      screen.queryByText(/Consiglio comunale aperto su Scordovillo/),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("Ricerca nell'indice civico..."),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Nessuna corrispondenza nell’indice/),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Consulta tutte le sedute e gli ordini del giorno"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Cerca un atto nell’Albo civico"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "Consulta l’archivio delle proposte civiche" }),
    ).toBeInTheDocument();
  });
  it("opens a matching civic proposal directly from search", async () => {
    const onOpenChange = vi.fn();
    const previousUrl = window.location.href;
    const storageKey = "lt-command-palette-recents";
    const previousRecents = window.localStorage.getItem(storageKey);
    try {
      render(<CommandPalette onOpenChange={onOpenChange} open />);
      fireEvent.change(screen.getByRole("combobox"), {
        target: { value: "microforesta urbana" },
      });
      const result = await screen.findByRole("option", {
        name: /Microforesta urbana.*Proposta civica/i,
      });
      expect(within(result).getByText("Scheda e fonti")).toBeInTheDocument();
      fireEvent.click(result);
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(window.location.pathname).toBe("/proposte-civiche");
      expect(new URLSearchParams(window.location.search).get("proposta"))
        .toBe("microforesta-urbana-lamezia-respira-vescio-scaramuzzino-2026");
    } finally {
      window.history.replaceState({}, "", previousUrl);
      if (previousRecents === null) window.localStorage.removeItem(storageKey);
      else window.localStorage.setItem(storageKey, previousRecents);
    }
  });

  it("opens the proposal archive from a no-match result without inventing a dossier", async () => {
    const onOpenChange = vi.fn();
    const previousUrl = window.location.href;
    const storageKey = "lt-command-palette-recents";
    const previousRecents = window.localStorage.getItem(storageKey);
    try {
      render(<CommandPalette onOpenChange={onOpenChange} open />);
      fireEvent.change(screen.getByRole("combobox"), {
        target: { value: "zzzzinesistente" },
      });
      const fallback = await screen.findByRole("option", {
        name: "Consulta l’archivio delle proposte civiche",
      });
      fireEvent.click(fallback);
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(window.location.pathname).toBe("/proposte-civiche");
      expect(window.location.search).toBe("");
    } finally {
      window.history.replaceState({}, "", previousUrl);
      if (previousRecents === null) window.localStorage.removeItem(storageKey);
      else window.localStorage.setItem(storageKey, previousRecents);
    }
  });

  it("starts with three shortcuts instead of listing every section", () => {
    render(<CommandPalette onOpenChange={vi.fn()} open />);
    expect(screen.getAllByRole("option")).toHaveLength(3);
    expect(
      screen.getByRole("option", { name: "Contratti pubblici" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: /API e sviluppatori/ }),
    ).not.toBeInTheDocument();
  });
});
