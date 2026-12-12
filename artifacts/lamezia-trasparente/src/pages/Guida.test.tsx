import axe from "axe-core";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { CivicHelperProvider } from "@/components/helper/CivicHelperContext";
import {
  COUNCIL_SESSION_V0_DEMO_PATH,
  PUBLIC_INDEXABLE_PATHS,
} from "@/data/publicRoutes";
import { Guida } from "./Guida";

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
  it("covers every public section once without requesting a guide", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const { container, links } = visit();
    const routes = PUBLIC_INDEXABLE_PATHS.filter(
      (path) => !["/", "/guida", COUNCIL_SESSION_V0_DEMO_PATH].includes(path),
    );
    expect(
      links()
        .map((a) => a.getAttribute("href"))
        .sort(),
    ).toEqual([...routes].sort());
    expect(fetch).not.toHaveBeenCalled();
    expect(
      (
        await axe.run(container, {
          rules: { "color-contrast": { enabled: false } },
        })
      ).violations,
    ).toEqual([]);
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
