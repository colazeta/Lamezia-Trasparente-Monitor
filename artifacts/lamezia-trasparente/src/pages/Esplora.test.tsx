import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axe from "axe-core";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Route, Router } from "wouter";
import { BRANCHES } from "@/components/layout/branches";
import { Esplora, Raccolta } from "./Esplora";

function visit(path: string, wide = false) {
  const original = window.matchMedia;
  vi.stubGlobal("matchMedia", (query: string) => ({
    ...original(query),
    matches: wide && query.includes("64rem"),
  }));
  vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
  window.history.replaceState(null, "", path);
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <Router>
        <Route path="/esplora" component={Esplora} />
        <Route path="/esplora/:ramo" component={Raccolta} />
      </Router>
    </QueryClientProvider>,
  );
}
const hrefs = (scope: HTMLElement) =>
  within(scope)
    .getAllByRole("link")
    .map((link) => link.getAttribute("href"));

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("Esplora", () => {
  it("shows three groups of three accessible destinations", async () => {
    const { container } = visit("/esplora");
    expect(
      screen.getByRole("heading", { level: 1, name: "Esplora" }),
    ).toBeVisible();
    const groups = container.querySelectorAll("section");
    expect(
      Array.from(groups, (g) => g.querySelector("h2")?.textContent),
    ).toEqual(["La città", "Il Comune", "La ricerca"]);
    for (const group of groups) expect(hrefs(group)).toHaveLength(3);
    expect(
      Array.from(container.querySelectorAll(".lx-grid a"), (a) =>
        a.getAttribute("href"),
      ),
    ).toEqual(
      [
        "oggi",
        "mappe",
        "tradizioni",
        "chi-governa",
        "decisioni",
        "spesa",
        "osservatorio",
        "legalita",
        "dati",
      ].map((slug) => "/esplora/" + slug),
    );
    expect(
      (
        await axe.run(container, {
          rules: {
            "color-contrast": { enabled: false },
            region: { enabled: false },
          },
        })
      ).violations,
    ).toEqual([]);
  });

  it.each([
    ["mappe", "/esplora/mappe"],
    ["spesa", "/esplora/spesa"],
    ["tradizioni", "/esplora/tradizioni"],
    ["legalita", "/esplora/legalita"],
    ["dati", "/opendata"],
    ["osservatorio", "/esplora/osservatorio"],
  ])(
    "keeps old bookmarks for %s and their filters",
    async (slug, destination) => {
      visit(`/esplora?raccolta=${slug}&anno=2025#ricerca`);
      await expect.poll(() => window.location.pathname).toBe(destination);
      expect(window.location.search).toBe("?anno=2025");
      expect(window.location.hash).toBe("#ricerca");
    },
  );

  it("shows a single shortcut to the saved entries", () => {
    visit("/esplora");
    const links = hrefs(document.body);
    expect(links).toContain("/preferiti");
    expect(new Set(links).size).toBe(links.length);
  });

  it.each([false, true])(
    "opens one collection and returns to the grid (wide=%s)",
    async (wide) => {
      visit("/esplora", wide);
      fireEvent.click(screen.getByRole("link", { name: "Memorie" }));
      expect(screen.getByRole("link", { name: /^Leggende/ })).toHaveAttribute(
        "href",
        "/leggende",
      );
      expect(
        screen.getByRole("link", { name: "Natale lametino" }),
      ).toHaveAttribute("href", "/natale");
      fireEvent.click(screen.getByRole("link", { name: "Torna a Esplora" }));
      expect(await screen.findByRole("link", { name: "Memorie" })).toHaveFocus();
      expect(window.location.pathname).toBe("/esplora");
      expect(screen.getByRole("link", { name: "Spesa" })).toHaveAttribute(
        "href",
        "/esplora/spesa",
      );
    },
  );
});

describe("pages of the collections", () => {
  it.each(BRANCHES.map((b) => [b.slug, b] as const))(
    "/esplora/%s shows its sections and a way back",
    (slug, branch) => {
      visit("/esplora/" + slug);
      const title =
        slug === "tradizioni"
          ? "Memorie di Lamezia"
          : slug === "oggi"
            ? "Vivere Lamezia"
            : slug === "spesa"
              ? "Spesa pubblica"
              : branch.label;
      expect(
        screen.getByRole("heading", { level: 1, name: title }),
      ).toBeVisible();
      const links = hrefs(document.body);
      // La guida resta al suo indirizzo: C8 apre su due soli accessi.
      const secondary = ["/metodologia", "/beni-confiscati", "/legalita"];
      if (slug !== "tradizioni") secondary.push("/preferiti");
      for (const item of branch.items) {
        if (secondary.includes(item.href))
          expect(links).not.toContain(item.href);
        else expect(links).toContain(item.href);
      }
      if (slug === "oggi") expect(links).toContain("/terzo-settore");
      if (slug === "osservatorio")
        expect(links).toContain("/interventi-locali");
      expect(
        screen.getByRole("link", { name: "Torna a Esplora" }),
      ).toHaveAttribute("href", "/esplora");
    },
  );
  it("keeps all three spending destinations usable when recent contracts fail", async () => {
    const { container } = visit("/esplora");
    fireEvent.click(screen.getByRole("link", { name: "Spesa" }));
    const nav = screen.getByRole("navigation", { name: "Spesa pubblica" });
    expect(hrefs(nav)).toEqual(["/programmazione", "/atti-con-importo", "/contratti", "/pnrr"]);
    expect(
      await screen.findByText("Contratti recenti non disponibili.", {}, { timeout: 5000 }),
    ).toBeVisible();
    expect((await axe.run(container, {
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    })).violations).toEqual([]);
    fireEvent.click(screen.getByRole("link", { name: "Torna a Esplora" }));
    expect(await screen.findByRole("link", { name: "Spesa" })).toHaveFocus();
  });

  it("opens Legalità on the press comparison and keeps both ways in when the records fail", async () => {
    const { container } = visit("/esplora/legalita");
    expect(hrefs(document.body)).toEqual(["/esplora", "/cronaca", "/presidi"]);
    expect(
      await screen.findByText(/Schede non disponibili/, {}, { timeout: 5000 }),
    ).toHaveAttribute("role", "status");
    // Il limite della rassegna sta accanto ai numeri, prima di aprire il dettaglio.
    expect(screen.getByText(/non i reati denunciati/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Confronta mese per mese" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("link")).toHaveAttribute(
      "href",
      "/cronaca/?catalogo=criminologico",
    );
    expect(within(dialog).getByRole("rowheader", { name: "Su più mesi" })).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect((await axe.run(container, {
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    })).violations).toEqual([]);
  });

  it("does not invent a page for an unknown name", () => {
    visit("/esplora/inventata");
    expect(
      screen.getByRole("heading", { name: "Pagina non trovata" }),
    ).toBeVisible();
  });

  it("keeps the meetings beside the decisions and the words beside the traditions", async () => {
    const { unmount } = visit("/esplora/decisioni");
    expect(
      await screen.findByRole(
        "region",
        { name: "Dall’archivio delle sedute" },
        { timeout: 5000 },
      ),
    ).toBeVisible();
    expect(
      screen.getByText(/non prova che la seduta si sia svolta/),
    ).toBeInTheDocument();
    unmount();
    visit("/esplora/tradizioni");
    for (const name of ["La lingua", "I racconti", "La città nel tempo"])
      expect(screen.getByRole("heading", { name, level: 2 })).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Natale lametino" }),
    ).toHaveAttribute("href", "/natale");
    expect(
      screen.getByRole("link", { name: "Proverbi" }),
    ).toHaveAttribute("href", "/vocabolario?vista=proverbi");
  });
});
