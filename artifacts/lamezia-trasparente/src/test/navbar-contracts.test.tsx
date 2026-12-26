import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Route, Router as WouterRouter } from "wouter";
import { BottomBar } from "@/components/layout/BottomBar";
import { BranchStrip } from "@/components/layout/BranchStrip";
import { Navbar } from "@/components/layout/Navbar";
import { findSections } from "@/components/search/sectionSearch";
import { Raccolta } from "@/pages/Esplora";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

function visit(path: string) {
  window.history.pushState({}, "", path);
  return render(
    <ThemeProvider>
      <WouterRouter>
        <Navbar />
        <BranchStrip />
        <BottomBar />
      </WouterRouter>
    </ThemeProvider>,
  );
}

const header = () =>
  within(screen.getByRole("navigation", { name: "Menu principale" }));
const bar = () =>
  within(screen.getByRole("navigation", { name: "Navigazione principale" }));

afterEach(() => window.history.replaceState({}, "", "/"));

describe("public navigation", () => {
  it("offers the same five destinations on a wide screen and on a phone", () => {
    visit("/");
    const data = screen.getByRole("banner").querySelector(".civic-mobile-data")!;
    expect(bar().getByRole("button", { name: "Partecipa" })).toBe(
      screen.getByRole("navigation", { name: "Navigazione principale" }).children[2],
    );
    for (const links of [header().getAllByRole("link"), [...bar().getAllByRole("link"), data]]) {
      expect(
        links.map((link) => [
          link.textContent,
          link.getAttribute("href"),
        ]),
      ).toEqual([
        ["Oggi", "/"],
        ["Atlante", "/esplora/mappe"],
        ["Archivio", "/esplora"],
        ["Osservatorio", "/esplora/osservatorio"],
        ["Dati", "/opendata"],
      ]);
    }
    expect(within(screen.getByRole("banner")).getByRole("button", { name: "Partecipa" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Cerca nel sito" })).toHaveAttribute(
      "aria-haspopup",
      "dialog",
    );
    expect(screen.queryByRole("button", { name: "Apri menu" })).toBeNull();
  });

  it.each([
    ["/", "Oggi"],
    ["/vivere-lamezia", "Oggi"],
    ["/contratti/42", "Archivio"],
    ["/atlante-mobilita", "Atlante"],
    ["/piao", "Osservatorio"],
    ["/opendata", "Dati"],
  ])("marks one entry at %s", (path, name) => {
    visit(path);
    expect(header().getByRole("link", { current: "page" })).toHaveTextContent(name);
    if (name === "Dati") {
      expect(screen.getByRole("banner").querySelector(".civic-mobile-data"))
        .toHaveAttribute("aria-current", "page");
      expect(bar().queryByRole("link", { current: "page" })).toBeNull();
    } else {
      expect(bar().getByRole("link", { current: "page" })).toHaveTextContent(name);
    }
  });

  it("finds the observatory without hiding the environmental atlas", () => {
    expect(findSections("osservatorio")?.shortcut?.href).toBe("/esplora/osservatorio");
    expect(findSections("osservatorio ambientale")?.shortcut?.href)
      .toBe("/atlante-territoriale?tema=ambiente");
  });

  it("links to the research data and keeps the civic checks in the observatory", () => {
    window.history.pushState({}, "", "/esplora/osservatorio");
    render(
      <WouterRouter>
        <Route path="/esplora/:ramo" component={Raccolta} />
      </WouterRouter>,
    );
    expect(screen.getByRole("heading", { name: "Osservatorio" })).toBeVisible();
    expect(screen.getByRole("link", { name: /Turismo a Lamezia/ }))
      .toHaveAttribute("href", "/opendata#ricerca");
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href")))
      .toEqual(expect.arrayContaining([
        "/monitoraggio", "/performance", "/promessometro", "/incarichimetro", "/piao",
      ]));
  });

  it("opens the three actions from the central button and closes on a choice", async () => {
    visit("/accesso-civico");
    const plus = bar().getByRole("button", { name: "Partecipa" });
    expect(plus).toHaveAttribute("data-current", "true");
    fireEvent.click(plus);
    const sheet = within(await screen.findByRole("dialog", { name: "Partecipa" }));
    expect(
      sheet.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual([
      "/segnalazioni",
      "/accesso-civico",
      "/proposte-civiche",
      "/esplora/partecipa",
    ]);
    expect(sheet.getByText(/L’invio non è attivo/)).toBeVisible();
    fireEvent.click(sheet.getByRole("link", { name: /Leggi le proposte/ }));
    expect(window.location.pathname).toBe("/proposte-civiche");
    expect(screen.queryByRole("dialog")).toBeNull();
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
    ).toEqual(["/esplora/spesa", "/programmazione", "/contratti", "/pnrr"]);
    expect(strip.getByRole("link", { current: "page" })).toHaveTextContent(
      "PNRR",
    );
  });

  it("uses the observatory sections on a study without duplicating its main link", () => {
    visit("/incarichimetro");
    const strip = within(screen.getByRole("navigation", { name: "Sezioni di Osservatorio" }));
    expect(strip.getByRole("link", { current: "page" })).toHaveAttribute("href", "/incarichimetro");
    expect(strip.queryByRole("link", { name: "Osservatorio" })).toBeNull();
    expect(strip.getByRole("link", { name: "Monitor civico" })).toHaveAttribute("href", "/monitoraggio");
  });

  it("offers a guide and a single catalogue from the data section", () => {
    visit("/opendata");
    const strip = within(screen.getByRole("navigation", { name: "Sezioni di Dati" }));
    expect(strip.getByRole("link", { name: "Guida ai dati" })).toHaveAttribute("href", "/esplora/dati");
    expect(strip.getByText("Catalogo")).toHaveAttribute("aria-current", "page");
    expect(strip.getAllByRole("link").map((link) => link.getAttribute("href"))).not.toContain("/opendata");
    expect(strip.queryByRole("link", { name: /^(Open data|Dati)$/i })).toBeNull();
  });

  it.each(["/", "/esplora", "/esplora/spesa", "/contratti/42", "/pareri"])(
    "stays away from %s",
    (path) => {
      visit(path);
      expect(screen.queryByRole("navigation", { name: /^Sezioni di/ })).toBeNull();
    },
  );
});
