import axe from "axe-core";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Route, Router } from "wouter";
import { BRANCHES, SHELF } from "@/components/layout/branches";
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
  it("shows seven covers and the sections of the current one", async () => {
    const { container } = visit("/esplora");
    expect(screen.getByRole("heading", { name: "Archivio", level: 1 })).toBeVisible();
    const covers = container.querySelectorAll<HTMLAnchorElement>(".cover");
    expect(Array.from(covers, (cover) => cover.getAttribute("href"))).toEqual(
      SHELF.map(({ href }) => href),
    );
    const list = () => screen.getByRole("region");
    expect(list()).toHaveAccessibleName("Decisioni");
    expect(hrefs(list())).toEqual(SHELF[0].items.map(({ href }) => href));
    expect(
      screen.getByRole("button", { name: "Raccolta precedente" }),
    ).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Raccolta successiva" }));
    expect(list()).toHaveAccessibleName("Spesa");
    expect(hrefs(list())).toEqual(SHELF[1].items.map(({ href }) => href));
    expect(window.location.search).toBe("?raccolta=spesa");
    expect(
      (
        await axe.run(container, {
          rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
        })
      ).violations,
    ).toEqual([]);
  });

  it("reopens the collection written in the address", () => {
    visit("/esplora?raccolta=dati");
    expect(screen.getByRole("region")).toHaveAccessibleName("Dati");
    expect(
      screen.getByRole("button", { name: "Raccolta successiva" }),
    ).toBeDisabled();
  });

  it("opens one collection at a time on a wide screen", () => {
    visit("/esplora?raccolta=mappe", true);
    const open = screen.getByRole("button", { expanded: true });
    expect(open).toHaveTextContent("Mappe");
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
        screen.getByRole("heading", { level: 1, name: slug === "mappe" ? "Atlante" : label }),
      ).toBeVisible();
      const links = hrefs(document.body);
      for (const item of items) expect(links).toContain(item.href);
      const back = SHELF.includes(branch) ? "/esplora?raccolta=" + slug : "/esplora";
      expect(screen.getByRole("link", { name: "Archivio" })).toHaveAttribute("href", back);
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
