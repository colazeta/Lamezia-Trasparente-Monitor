import axe from "axe-core";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Route, Router } from "wouter";
import { ARCHIVE, BRANCHES, DATA, PROJECT } from "@/components/layout/branches";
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
    <Router>
      <Route path="/esplora" component={Esplora} />
      <Route path="/esplora/:ramo" component={Raccolta} />
    </Router>,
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
  it("shows the five archive covers and the sections of the current one", async () => {
    const { container } = visit("/esplora");
    expect(screen.getByRole("heading", { name: "Archivio", level: 1 })).toBeVisible();
    const covers = container.querySelectorAll<HTMLAnchorElement>(".cover");
    expect(Array.from(covers, (cover) => cover.getAttribute("href"))).toEqual(
      ARCHIVE.map(({ href }) => href),
    );
    const list = () => screen.getByRole("region");
    expect(list()).toHaveAccessibleName("Decisioni");
    expect(hrefs(list())).toEqual(ARCHIVE[0].items.map(({ href }) => href));
    expect(
      screen.getByRole("button", { name: "Raccolta precedente" }),
    ).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Raccolta successiva" }));
    expect(list()).toHaveAccessibleName("Spesa");
    expect(screen.getByRole("link", { current: true })).toHaveAttribute("href", "/esplora/spesa");
    expect(list()).toHaveTextContent("Progetti, finanziamenti e pagamenti");
    expect(hrefs(list())).toEqual(ARCHIVE[1].items.map(({ href }) => href));
    expect(window.location.search).toBe("?raccolta=spesa");
    expect(
      (
        await axe.run(container, {
          rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
        })
      ).violations,
    ).toEqual([]);
  });

  it.each([
    ["mappe", "/esplora/mappe"],
    ["dati", "/opendata"],
    ["osservatorio", "/esplora/osservatorio"],
  ])("keeps old bookmarks for %s and their filters", async (slug, destination) => {
    visit(`/esplora?raccolta=${slug}&anno=2025#ricerca`);
    await expect.poll(() => window.location.pathname).toBe(destination);
    expect(window.location.search).toBe("?anno=2025");
    expect(window.location.hash).toBe("#ricerca");
  });

  it("shows a single shortcut to the saved entries", () => {
    visit("/esplora?raccolta=tradizioni");
    const links = hrefs(document.body);
    expect(links).toContain("/preferiti");
    expect(new Set(links).size).toBe(links.length);
  });

  it("reopens the collection written in the address", () => {
    visit("/esplora?raccolta=legalita");
    expect(screen.getByRole("region")).toHaveAccessibleName("Legalità");
    expect(
      screen.getByRole("button", { name: "Raccolta successiva" }),
    ).toBeDisabled();
  });

  it("opens one collection at a time on a wide screen", () => {
    visit("/esplora?raccolta=spesa", true);
    const open = screen.getByRole("button", { expanded: true });
    expect(open).toHaveTextContent("Spesa");
    const tradition = screen.getByRole("button", { name: "Tradizioni" });
    expect(tradition).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(tradition);
    expect(tradition).toHaveAttribute("aria-expanded", "true");
    expect(open).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("link", { name: /Leggende/ })).toHaveAttribute(
      "href",
      "/leggende",
    );
    expect(screen.getByRole("link", { name: "Apri Tradizioni" })).toHaveAttribute(
      "href",
      "/esplora/tradizioni",
    );
  });
});

describe("pages of the collections", () => {
  it.each(BRANCHES.filter(({ slug }) => slug !== "oggi").map((b) => [b.slug, b] as const))(
    "/esplora/%s lists all its sections",
    (slug, branch) => {
      const { href, label, items } = branch;
      visit(href);
      expect(
        screen.getByRole("heading", { level: 1, name: branch === DATA ? "Guida ai dati" : label }),
      ).toBeVisible();
      const links = hrefs(document.body);
      for (const item of items) expect(links).toContain(item.href);
      const back = screen.queryByRole("link", { name: "Archivio" });
      if (ARCHIVE.includes(branch)) expect(back).toHaveAttribute("href", "/esplora?raccolta=" + slug);
      else if (branch === PROJECT) expect(back).toHaveAttribute("href", "/esplora");
      else expect(back).toBeNull();
    },
  );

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
    expect(
      await screen.findByRole("link", { name: "Proverbi e modi di dire" }),
    ).toHaveAttribute("href", "/vocabolario?vista=proverbi");
  });
});
