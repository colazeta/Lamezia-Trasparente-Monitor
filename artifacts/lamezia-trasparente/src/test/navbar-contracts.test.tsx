import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Router as WouterRouter } from "wouter";
import { BottomBar } from "@/components/layout/BottomBar";
import { BranchStrip } from "@/components/layout/BranchStrip";
import { Navbar } from "@/components/layout/Navbar";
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
  it("offers the same three entries on a wide screen and on a phone", () => {
    visit("/");
    expect(
      header()
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      ["Oggi", "/"],
      ["Esplora", "/esplora"],
      ["Partecipa", "/esplora/partecipa"],
    ]);
    expect(
      bar()
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/", "/esplora"]);
    expect(bar().getByRole("button", { name: "Partecipa" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Cerca nel sito" })).toHaveAttribute(
      "aria-haspopup",
      "dialog",
    );
    expect(screen.queryByRole("button", { name: "Apri menu" })).toBeNull();
  });

  it.each([
    ["/", "Oggi"],
    ["/vivere-lamezia", "Oggi"],
    ["/contratti/42", "Esplora"],
    ["/opendata", "Esplora"],
  ])("marks one entry at %s", (path, name) => {
    visit(path);
    for (const nav of [header(), bar()])
      expect(
        nav
          .getAllByRole("link", { current: "page" })
          .map((link) => link.textContent),
      ).toEqual([name]);
  });

  it("opens the three actions from the round button and closes on a choice", async () => {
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
    ).toEqual(["/esplora/spesa", "/programmazione", "/contratti", "/pnrr", "/incarichimetro"]);
    expect(strip.getByRole("link", { current: "page" })).toHaveTextContent(
      "PNRR",
    );
  });

  it.each(["/", "/esplora", "/esplora/spesa", "/contratti/42", "/pareri"])(
    "stays away from %s",
    (path) => {
      visit(path);
      expect(screen.queryByRole("navigation", { name: /^Sezioni di/ })).toBeNull();
    },
  );
});
