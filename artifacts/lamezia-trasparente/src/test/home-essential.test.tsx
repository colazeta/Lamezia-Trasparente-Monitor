import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { searchSections } from "@/components/search/sectionSearch";
import { Home } from "@/pages/Home";

afterEach(() => vi.unstubAllGlobals());

function renderHome() {
  vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
  render(<Home />);
}

describe("simple citizen home", () => {
  it("offers search, news and three groups of direct links", () => {
    renderHome();
    expect(
      screen.getByRole("button", { name: "Cerca un argomento o una persona" }),
    ).toBeVisible();
    expect(screen.getByRole("region", { name: "Novità" })).toBeVisible();
    for (const [group, label, href] of [
      ["Il Comune", "Contratti", "/contratti"],
      ["Il Comune", "Albo pretorio", "/albo"],
      ["Il Comune", "Progetti PNRR", "/pnrr"],
      ["Il Comune", "Proposte civiche", "/proposte-civiche"],
      ["La città", "Proverbi", "/vocabolario?vista=proverbi"],
      ["Le mappe", "Case e affitti", "/atlante-territoriale?tema=casa"],
    ])
      expect(
        within(screen.getByRole("navigation", { name: group })).getByRole(
          "link",
          { name: label },
        ),
      ).toHaveAttribute("href", href);
    expect(document.querySelector("details")).toBeNull();
  });

  it("shows Sapori only when it is part of the public navigation", () => {
    renderHome();
    expect(!!screen.queryByRole("link", { name: "Sapori" })).toBe(
      searchSections.some((s) => s.href === "/sapori"),
    );
  });

  it("keeps illustrations decorative and credits the census outlines", () => {
    renderHome();
    for (const img of document.querySelectorAll("img"))
      expect(img).toHaveAttribute("alt", "");
    expect(screen.getByText("Sezioni di censimento ISTAT 2021")).toBeVisible();
  });

  it("keeps coverage limits and source links in view", () => {
    renderHome();
    expect(screen.getByText(/La copertura è parziale/)).toBeVisible();
    expect(screen.getByText(/non conferma da sola/)).toBeVisible();
    expect(screen.getByRole("link", { name: "Fonti" })).toHaveAttribute(
      "href",
      "/fonti-dati",
    );
    expect(screen.getByRole("link", { name: "Aggiornamenti" })).toHaveAttribute(
      "href",
      "/stato-monitoraggio",
    );
  });
});
