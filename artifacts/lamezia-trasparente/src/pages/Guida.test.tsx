import axe from "axe-core";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { CivicHelperProvider } from "@/components/helper/CivicHelperContext";
import {
  COUNCIL_SESSION_V0_DEMO_PATH,
  PUBLIC_INDEXABLE_PATHS,
} from "@/data/publicRoutes";
import { Guida, SITE_SECTIONS } from "./Guida";

function visit(suffix = "") {
  window.history.replaceState(null, "", "/guida/" + suffix);
  const { container } = render(
    <Router>
      <CivicHelperProvider>
        <Guida />
      </CivicHelperProvider>
    </Router>,
  );
  const nav = screen.getByRole("navigation", { name: "Pagine del sito" });
  return {
    container,
    nav,
    search: screen.getByRole("searchbox"),
    links: () => within(nav).queryAllByRole("link"),
  };
}
afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});
describe("Mappa del sito", () => {
  it("shows six topics and keeps the full public directory searchable without fetching", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const { container, nav, links } = visit();
    const routes = PUBLIC_INDEXABLE_PATHS.filter(
      (path) => !["/", "/guida", COUNCIL_SESSION_V0_DEMO_PATH].includes(path),
    );
    expect(
      SITE_SECTIONS.flatMap(({ items }) =>
        items.map(({ href }) => href),
      ).sort(),
    ).toEqual([...routes].sort());
    const secondary = [
      "/stato-monitoraggio",
      "/statistiche",
      "/sviluppatori",
      "/feeds",
      "/iscrizioni",
      "/domande",
      "/roadmap",
      "/note-legali",
      "/chi-siamo",
      "/contatti",
    ];
    expect(nav.querySelectorAll("details")).toHaveLength(6);
    expect(
      links()
        .map((a) => a.getAttribute("href"))
        .sort(),
    ).toEqual(routes.filter((route) => !secondary.includes(route)).sort());
    expect(
      within(nav).getByRole("link", { name: "Programma del sindaco" }),
    ).toHaveAttribute("href", "/promessometro");
    expect(within(nav).getByRole("link", { name: "Atlante dei temi" })).toHaveAttribute("href", "/temi");
    expect(fetch).not.toHaveBeenCalled();
    expect(
      (
        await axe.run(container, {
          rules: { "color-contrast": { enabled: false } },
        })
      ).violations,
    ).toEqual([]);
  });
  it("finds historical names, technical resources and suppliers in the relevant sections", () => {
    const { search, links } = visit("?ordine=az");
    const paths = () => links().map((link) => link.getAttribute("href"));
    expect(paths()).not.toContain("/sviluppatori");
    for (const [query, href] of [
      ["Promessometro", "/promessometro"],
      ["white list", "/incarichimetro"],
      ["rating AGCM", "/incarichimetro"],
      ["soglie UE", "/contratti"],
      ["affitti", "/atlante-territoriale?tema=casa&mercato=rent"],
      ["case", "/atlante-territoriale?tema=casa"],
      ["spesa PNRR", "/pnrr"],
      ["preferenze", "/amministratori"],
      ["rassegna stampa", "/convocazioni"],
      ["stato delle fonti", "/stato-monitoraggio"],
      ["sviluppatori", "/sviluppatori"],
      ["incarichimetro", "/incarichimetro"],
      ["cpv", "/contratti"],
      ["bandi e avvisi", "/contratti"],
      ["timeline", "/legalita"],
      ["confronto performance", "/performance"],
    ]) {
      fireEvent.change(search, { target: { value: query } });
      expect(paths()).toContain(href);
    }
    fireEvent.change(search, { target: { value: "fornitori" } });
    expect(paths()).toEqual(
      expect.arrayContaining(["/contratti", "/incarichimetro"]),
    );
  });
  it("lets visitors reveal page descriptions without changing results", () => {
    const { nav, links } = visit("?q=PNRR");
    const toggle = screen.getByRole("button", { name: "Descrizioni" });
    const paths = () => links().map((a) => a.getAttribute("href"));
    const before = paths();
    expect(before).toContain("/pnrr");
    expect(nav.querySelector("a small")).toBeNull();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(nav.querySelector('a[href="/pnrr"] small')).toHaveTextContent(
      "finanziamenti",
    );
    expect(paths()).toEqual(before);
    fireEvent.click(toggle);
    expect(nav.querySelector("a small")).toBeNull();
    expect(window.location.search).toBe("?q=PNRR");
  });
  it("keeps the query and order in the URL, and restores focus on reset", () => {
    const { links, search } = visit("?q=elezioni");
    expect(
      links().some((a) => a.getAttribute("href") === "/atlante-elettorale"),
    ).toBe(true);
    fireEvent.change(search, { target: { value: "APPALTI" } });
    expect(links().some((a) => a.getAttribute("href") === "/contratti")).toBe(
      true,
    );
    fireEvent.click(screen.getByRole("button", { name: "A–Z" }));
    expect(window.location.search).toBe("?q=APPALTI&ordine=az");
    fireEvent.click(screen.getByRole("button", { name: "Cancella ricerca" }));
    expect(search).toHaveFocus();
    expect(window.location.search).toBe("?ordine=az");
    const entries = links().map((a) => a.textContent ?? "");
    expect(entries).toEqual(
      [...entries].sort((a, b) => a.localeCompare(b, "it")),
    );
  });
  it("opens matching groups on small screens and gives a route back from no matches", () => {
    const original = window.matchMedia;
    vi.stubGlobal("matchMedia", (query: string) => ({
      ...original(query),
      matches: true,
    }));
    const { nav, search } = visit();
    expect(nav.querySelector("details[open]")).toBeNull();
    fireEvent.change(search, { target: { value: "foia" } });
    expect(
      nav.querySelector('details[open] a[href="/accesso-civico"]'),
    ).toBeTruthy();
    fireEvent.change(search, { target: { value: "zxyw" } });
    expect(screen.getByRole("status")).toHaveTextContent("Nessuna sezione");
    fireEvent.keyDown(search, { key: "Escape" });
    expect(search).toHaveValue("");
    expect(nav.querySelector("details[open]")).toBeNull();
  });
});
