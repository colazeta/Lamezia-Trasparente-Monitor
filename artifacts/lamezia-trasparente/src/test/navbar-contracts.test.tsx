import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Router as WouterRouter } from "wouter";

import { Navbar } from "@/components/layout/Navbar";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

function renderNavbar(path = "/") {
  window.history.pushState({}, "", path);

  return render(
    <ThemeProvider>
      <WouterRouter>
        <Navbar />
      </WouterRouter>
    </ThemeProvider>,
  );
}

describe("Navbar public front door", () => {
  it("keeps public spending visible as the active primary macro-area", () => {
    const { container } = renderNavbar("/contratti/42");

    expect(
      screen.getByRole("link", { name: "Contratti" }),
    ).toHaveAttribute("aria-current", "page");
    expect(container.querySelector("header nav")).toHaveClass("lg:flex");
    expect(screen.getByRole("button", { name: "Apri menu" })).toHaveClass(
      "lg:hidden",
    );
  });

  it.each(["/", "/opendata"])(
    "keeps all five domains and participation in the shared index at %s",
    async (path) => {
      renderNavbar(path);
      const trigger = screen.getByRole("button", { name: "Esplora altri argomenti" });
      fireEvent.keyDown(trigger, { key: "Enter" });
      const menu = within(await screen.findByRole("menu"));
      expect(
        menu
          .getAllByRole("group")
          .map((node) => node.getAttribute("aria-label")),
      ).toEqual([
        "Territorio e ambiente",
        "Mobilità e sicurezza",
        "Atti ed elezioni",
        "Decisioni",
        "Spesa e progetti",
        "Comune e risultati",
        "Territorio e legalità",
        "Dati e fonti",
        "Partecipa",
      ]);
      expect(menu.getByRole("menuitem", { name: "Mappa del sito" })).toHaveAttribute("href", "/guida");
      const paths = menu.getAllByRole("menuitem").map((item) => item.getAttribute("href"));
      for (const direct of ["/convocazioni", "/contratti", "/organi"]) {
        expect(paths).not.toContain(direct);
      }
      expect(paths).toEqual(expect.arrayContaining(["/pnrr", "/incarichimetro", "/monitoraggio"]));
      expect(menu.getByRole("menuitem", { name: "Programma del sindaco" }))
        .toHaveAttribute("href", "/promessometro");
      const active = menu.getByRole("menuitem", { name: "Open data" });
      expect(active).toHaveAttribute("href", "/opendata");
      if (path === "/opendata")
        expect(active).toHaveAttribute("aria-current", "page");
      expect(
        menu.getByRole("menuitem", { name: "Atlante elettorale" }),
      ).toHaveAttribute("href", "/atlante-elettorale");
      expect(
        menu.getByRole("menuitem", { name: "Lamezia di notte" }),
      ).toHaveAttribute("href", "/atlante-notturno");
      expect(
        menu.getByRole("menuitem", { name: "Accesso civico" }),
      ).toHaveAttribute("href", "/accesso-civico");
      expect(
        menu.queryByRole("menuitem", { name: "Elezioni e voti" }),
      ).not.toBeInTheDocument();
      expect(
        menu.queryByRole("menuitem", { name: "Bandi e avvisi" }),
      ).not.toBeInTheDocument();
      fireEvent.keyDown(trigger, { key: "Escape" });
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    },
  );

  it("offers direct routes on mobile, closes on Escape and gives the trigger focus", () => {
    renderNavbar("/contratti");
    const trigger = screen.getByRole("button", { name: "Apri menu" });
    fireEvent.click(trigger);
    const mobile = within(
      screen.getByRole("navigation", { name: "Navigazione mobile" }),
    );
    expect(mobile.getByRole("link", { name: "Mappa del sito" })).toHaveAttribute("href", "/guida");
    expect(mobile.getByRole("link", { name: "Sedute" })).toHaveAttribute(
      "href",
      "/convocazioni",
    );
    expect(
      mobile.getByRole("link", { name: "Contratti" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      mobile.getByRole("button", { name: "Spesa e progetti" }),
    ).toHaveAttribute("aria-expanded", "true");
    const paths = mobile.getAllByRole("link").map((item) => item.getAttribute("href"));
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toEqual(expect.arrayContaining(["/pnrr", "/incarichimetro"]));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger).toHaveFocus();
    expect(
      screen.queryByRole("navigation", { name: "Navigazione mobile" }),
    ).not.toBeInTheDocument();
  });

  it("gives the home three direct destinations and an expandable index", () => {
    renderNavbar("/");
    expect(screen.getByRole("link", { name: "Sedute" })).toHaveAttribute(
      "href",
      "/convocazioni",
    );
    expect(
      screen.getByRole("link", { name: "Contratti" }),
    ).toHaveAttribute("href", "/contratti");
    expect(
      screen.getByRole("link", { name: "Amministratori" }),
    ).toHaveAttribute("href", "/organi");
    expect(
      screen.getByRole("button", { name: "Esplora altri argomenti" }),
    ).toHaveAttribute("aria-haspopup", "menu");
    expect(
      screen.queryByRole("button", { name: "Partecipa" }),
    ).not.toBeInTheDocument();
  });

  it("opens the current mobile domain and wires the accordion as an accessible region", () => {
    renderNavbar("/sviluppatori");

    const menuToggle = screen.getByRole("button", { name: "Apri menu" });
    expect(menuToggle).toHaveAttribute("type", "button");
    fireEvent.click(menuToggle);

    const mobileDomain = screen
      .getAllByRole("button", { name: "Dati e fonti" })
      .find((button) => button.hasAttribute("aria-controls"));

    expect(mobileDomain).toBeDefined();
    expect(mobileDomain).toHaveAttribute("aria-expanded", "true");

    const panelId = mobileDomain?.getAttribute("aria-controls");
    expect(panelId).toBeTruthy();
    const panel = document.getElementById(panelId!);

    expect(panel).toHaveAttribute("role", "region");
    expect(panel).toHaveAttribute("aria-labelledby", mobileDomain?.id);
    expect(panel).not.toHaveAttribute("hidden");
    expect(
      screen.getByRole("button", { name: "Cerca nel sito" }),
    ).toHaveAttribute("type", "button");
  });
});
