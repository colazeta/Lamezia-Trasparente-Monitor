import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Route, Router as WouterRouter } from "wouter";
import { BottomBar } from "@/components/layout/BottomBar";
import { BranchStrip } from "@/components/layout/BranchStrip";
import { Navbar } from "@/components/layout/Navbar";
import { findSections } from "@/components/search/sectionSearch";
import { Esplora, Raccolta } from "@/pages/Esplora";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

function visit(path: string) {
  window.history.pushState({}, "", path);
  return render(
    <ThemeProvider>
      <WouterRouter>
        <Navbar />
        <BranchStrip />
        <BottomBar />
        <Route path="/esplora" component={Esplora} />
      </WouterRouter>
    </ThemeProvider>,
  );
}

const header = () =>
  within(screen.getByRole("navigation", { name: "Menu principale" }));
const bar = () =>
  within(screen.getByRole("navigation", { name: "Navigazione principale" }));

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn(),
  });
});
afterEach(() => window.history.replaceState({}, "", "/"));

describe("public navigation", () => {
  it("keeps the desktop destinations and three mobile controls", () => {
    visit("/");
    expect(
      header()
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["Oggi", "Atlante", "Esplora", "Osservatorio", "Dati"]);
    expect(
      bar()
        .getAllByRole("link")
        .map((a) => a.getAttribute("href")),
    ).toEqual(["/", "/esplora"]);
    expect(
      Array.from(bar().getByText("Oggi").parentElement!.children, (item) =>
        item.textContent?.trim(),
      ),
    ).toEqual(["Oggi", "Cerca", "Esplora"]);
    expect(
      screen.getByRole("button", { name: "Cerca nel sito" }),
    ).toHaveAttribute("aria-haspopup", "dialog");
  });

  it.each([
    ["/", "Oggi"],
    ["/vivere-lamezia", "Oggi"],
    ["/contratti/42", "Esplora"],
    ["/atlante-mobilita", "Atlante"],
    ["/piao", "Osservatorio"],
    ["/opendata", "Dati"],
  ])("marks the current section at %s", (path, name) => {
    visit(path);
    expect(header().getByRole("link", { current: "page" })).toHaveTextContent(
      name,
    );
    if (name === "Oggi")
      expect(bar().getByRole("link", { current: "page" })).toHaveTextContent(
        name,
      );
    else
      expect(bar().getByRole("link", { name: "Esplora" })).toHaveAttribute(
        "aria-current",
        "page",
      );
  });

  it("filters sections and opens the destination", async () => {
    visit("/");
    fireEvent.click(bar().getByRole("link", { name: "Esplora" }));
    fireEvent.change(await screen.findByRole("searchbox"), {
      target: { value: "catalogo" },
    });
    fireEvent.click(screen.getByRole("link", { name: /Dati aperti/ }));
    expect(window.location.pathname).toBe("/opendata");
    expect(screen.queryByRole("searchbox")).toBeNull();
  });

  it("finds the observatory without hiding the environmental atlas", () => {
    expect(findSections("osservatorio")?.shortcut?.href).toBe(
      "/esplora/osservatorio",
    );
    expect(findSections("osservatorio ambientale")?.shortcut?.href).toBe(
      "/atlante-territoriale?tema=ambiente",
    );
  });

  it("links to the research data and keeps the civic checks in the observatory", () => {
    window.history.pushState({}, "", "/esplora/osservatorio");
    render(
      <WouterRouter>
        <Route path="/esplora/:ramo" component={Raccolta} />
      </WouterRouter>,
    );
    expect(screen.getByRole("heading", { name: "Osservatorio" })).toBeVisible();
    expect(
      screen.getByRole("link", { name: /Turismo a Lamezia/ }),
    ).toHaveAttribute("href", "/opendata#ricerca");
    expect(
      screen.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual(
      expect.arrayContaining([
        "/monitoraggio",
        "/performance",
        "/promessometro",
        "/incarichimetro",
        "/piao",
      ]),
    );
  });

  it("opens the site search from the centre of the mobile bar", async () => {
    visit("/");
    fireEvent.click(bar().getByRole("button", { name: "Cerca" }));
    expect(
      await screen.findByRole(
        "combobox",
        { name: "Cerca nel sito" },
        { timeout: 5000 },
      ),
    ).toHaveFocus();
    expect(window.location.pathname).toBe("/");
  });

  it("keeps reports one step away: header on desktop, Esplora on the phone", () => {
    visit("/esplora");
    expect(
      screen.getByRole("link", { name: "Prepara una segnalazione" }),
    ).toHaveAttribute("href", "/segnalazioni");
    expect(screen.getByRole("link", { name: /^Partecipa/ })).toHaveAttribute(
      "href",
      "/esplora/partecipa",
    );
  });

  it("marks Esplora on the pages of Partecipa", () => {
    visit("/segnalazioni");
    expect(bar().getByRole("link", { current: "page" })).toHaveTextContent(
      "Esplora",
    );
  });
});

describe("sections of the same collection", () => {
  it("leads back to the collection and marks the page being read", () => {
    visit("/pnrr");
    const strip = within(
      screen.getByRole("navigation", { name: "Sezioni di Spesa" }),
    );
    expect(
      strip.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual(["/esplora/spesa", "/programmazione", "/atti-con-importo", "/contratti", "/pnrr"]);
    expect(strip.getByRole("link", { current: "page" })).toHaveTextContent(
      "PNRR",
    );
  });

  it("uses the observatory sections on a study without duplicating its main link", () => {
    visit("/incarichimetro");
    const strip = within(
      screen.getByRole("navigation", { name: "Sezioni di Osservatorio" }),
    );
    expect(strip.getByRole("link", { current: "page" })).toHaveAttribute(
      "href",
      "/incarichimetro",
    );
    expect(strip.queryByRole("link", { name: "Osservatorio" })).toBeNull();
    expect(strip.getByRole("link", { name: "Monitor civico" })).toHaveAttribute(
      "href",
      "/monitoraggio",
    );
  });

  it("offers a guide and a single catalogue from the data section", () => {
    visit("/opendata");
    const strip = within(
      screen.getByRole("navigation", { name: "Sezioni di Dati" }),
    );
    expect(strip.getByRole("link", { name: "Guida ai dati" })).toHaveAttribute(
      "href",
      "/esplora/dati",
    );
    expect(strip.getByText("Catalogo")).toHaveAttribute("aria-current", "page");
    expect(
      strip.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).not.toContain("/opendata");
    expect(
      strip.queryByRole("link", { name: /^(Open data|Dati)$/i }),
    ).toBeNull();
  });

  it.each(["/", "/esplora", "/esplora/spesa", "/contratti/42", "/pareri"])(
    "stays away from %s",
    (path) => {
      visit(path);
      expect(
        screen.queryByRole("navigation", { name: /^Sezioni di/ }),
      ).toBeNull();
    },
  );
});
