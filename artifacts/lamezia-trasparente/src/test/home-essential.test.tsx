import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { searchSections } from "@/components/search/sectionSearch";
import { Home, HOME_SECTIONS } from "@/pages/Home";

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
      ["Comune", "Contratti", "/contratti"],
      ["Comune", "Albo pretorio", "/albo"],
      ["Comune", "Progetti PNRR", "/pnrr"],
      ["Comune", "Proposte civiche", "/proposte-civiche"],
      ["Città", "Proverbi", "/vocabolario?vista=proverbi"],
      ["Mappe", "Case e affitti", "/atlante-territoriale?tema=casa"],
    ])
      expect(
        within(screen.getByRole("navigation", { name: group })).getByRole(
          "link",
          { name: label },
        ),
      ).toHaveAttribute("href", href);
    expect(document.querySelector("details")).toBeNull();
  });

  it("shows a section only when it is part of the public navigation", () => {
    renderHome();
    const known = searchSections.map((s) =>
      s.href.split("?")[0].replace(/\/$/, ""),
    );
    for (const [label, href] of HOME_SECTIONS.flatMap((s) => s.links))
      expect(!!screen.queryByRole("link", { name: label })).toBe(
        known.includes(href.split("?")[0]),
      );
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
