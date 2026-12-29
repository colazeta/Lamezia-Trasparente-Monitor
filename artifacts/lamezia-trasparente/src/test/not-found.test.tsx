import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";

import { nearestPage } from "@/lib/nearestPage";
import NotFound from "@/pages/not-found";

const visit = (path: string) =>
  render(
    <Router hook={memoryLocation({ path }).hook}>
      <main>
        <NotFound />
      </main>
    </Router>,
  );

describe("nearestPage", () => {
  it.each([
    ["/contrati", "/contratti"],
    ["/Delibera/123", "/delibere"],
    ["/albo-pretorio", "/albo"],
  ])("finds the section behind %s", (wrong, right) => {
    expect(nearestPage(wrong)?.href).toMatch(new RegExp(`^${right}/?$`));
  });

  it.each(["/", "/x", "/qualcosa-di-inventato", "/%E0%A4%A"])("proposes nothing for %s", (wrong) => {
    expect(nearestPage(wrong)).toBeNull();
  });
});

describe("NotFound", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("names the problem and gives the ways out", () => {
    visit("/qualcosa-di-inventato");
    expect(screen.getByRole("heading", { level: 1, name: "Pagina non trovata" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Cerca nel sito" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Mappa del sito" })).toHaveAttribute("href", "/guida");
    expect(screen.getByRole("link", { name: "Torna alla home" })).toHaveAttribute("href", "/");
    expect(screen.queryByText(/Forse cercavi/)).not.toBeInTheDocument();
  });

  it("proposes the section that resembles the address", () => {
    visit("/contrati");
    expect(screen.getByRole("link", { name: "Contratti" })).toHaveAttribute("href", "/contratti");
  });

  it("lights the lamp and lets the visitor switch it off", async () => {
    const { container } = visit("/contrati");
    const lamp = screen.getByRole("button", { name: "Accendi la lumera" });
    fireEvent.click(lamp);
    expect(lamp).toHaveAccessibleName("Spegni la lumera");
    fireEvent.click(screen.getByRole("button", { name: "Ferma l’animazione" }));
    expect(screen.getByRole("button", { name: "Avvia l’animazione" })).toBeVisible();
    fireEvent.click(lamp);
    expect(lamp).toHaveAccessibleName("Accendi la lumera");
    vi.useRealTimers();
    const { violations } = await axe.run(container, {
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    });
    expect(violations).toEqual([]);
  });
});
