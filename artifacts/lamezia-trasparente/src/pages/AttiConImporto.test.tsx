import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AttiConImporto } from "./AttiConImporto";

describe("Atti con importo", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-01-01T12:00:00Z"));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("mostra gli atti verificati, gli importi e le fonti Albo", () => {
    render(<AttiConImporto />);
    expect(
      screen.getByRole("heading", { name: "Atti con importo" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Parziale · Albo · 1 gennaio 2027")).toBeInTheDocument();
    expect(screen.getAllByText(/414\.000/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/148\.500/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/193\.980/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/360\.000/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/5\.349\.811/).length).toBeGreaterThan(0);
    expect(screen.getByText("L’atto non indica un importo.")).toBeInTheDocument();
    expect(screen.queryByText(/contribuente/i)).not.toBeInTheDocument();

    const liquidazione = screen.getByRole("heading", {
      name: "Determina 2183 · settore 536",
    }).closest("li")!;
    expect(
      within(liquidazione).getByRole("link", { name: "Scheda Albo 2026/4298" }),
    ).toHaveAttribute(
      "href",
      "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/298977",
    );
    expect(
      within(liquidazione).getByText("D & G ENTERTAINMENT S.R.L.S.", {
        exact: false,
      }),
    ).toBeInTheDocument();
  });

  it("opens the exact act fragment, restores focus, and links back to the civic register", () => {
    window.history.replaceState({}, "", "/atti-con-importo/#det-2183-2026");
    try {
      render(<AttiConImporto />);
      const card = document.getElementById("det-2183-2026")!;
      expect(card).toHaveFocus();
      expect(within(card).getByRole("link", { name: /Registro civico 2026\/4298/ })).toHaveAttribute(
        "href", "/albo/albo-2026-4298",
      );
      expect(within(card).getByRole("link", { name: "Scheda Albo 2026/4298" })).toHaveAttribute(
        "href", expect.stringContaining("/298977"),
      );
    } finally { window.history.replaceState({}, "", "/"); }
  });

  it("toglie il collegamento quando la pubblicazione Albo è finita", () => {
    vi.setSystemTime(new Date("2027-01-03T12:00:00Z"));
    render(<AttiConImporto />);
    const quadro = screen.getByRole("heading", {
      name: "Determina 2135 · settore 528",
    }).closest("li")!;
    expect(
      within(quadro).queryByRole("link", { name: "Scheda Albo 2026/4211" }),
    ).not.toBeInTheDocument();
    expect(within(quadro).getByText(/pubblicazione conclusa/)).toBeInTheDocument();
    expect(within(quadro).getByRole("link", { name: /Registro civico 2026\/4211/ })).toHaveAttribute("href", "/albo/albo-2026-4211");
  });
});
