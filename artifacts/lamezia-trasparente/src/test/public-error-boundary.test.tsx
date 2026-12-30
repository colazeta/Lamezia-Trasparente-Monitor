import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PublicErrorBoundary } from "@/components/PublicErrorBoundary";

function BrokenPage({ message }: { message: string }): never {
  throw new Error(message);
}

describe("PublicErrorBoundary", () => {
  it.each([
    ["Failed to fetch dynamically imported module: https://example.test/assets/Home-old.js", true],
    ["error loading dynamically imported module: https://example.test/assets/Home-old.js", true],
    ["Importing a module script failed.", true],
    ["Errore inatteso nella sezione", false],
  ])("shows the retry action only for a module load failure: %s", (message, canReload) => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(
        <PublicErrorBoundary>
          <BrokenPage message={message} />
        </PublicErrorBoundary>,
      );
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Questa pagina non si apre");
      expect(screen.queryByText(/Home-old\.js/)).not.toBeInTheDocument();
      const retry = screen.queryByRole("button", { name: "Ricarica la pagina" });
      if (canReload) {
        expect(retry).toBeVisible();
      } else {
        expect(retry).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Torna alla homepage" })).toBeVisible();
      }
    } finally {
      log.mockRestore();
    }
  });
  it("offers a direct return to the searchable archive on a broken session detail", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const originalLocation = window.location.href;
    const base = (import.meta.env.BASE_URL || "/").replace(/\/?$/, "/");
    try {
      window.history.replaceState(null, "", `${base}convocazioni/albo-2026-289929-commissione-iv-2026-12-10#ordine-del-giorno`);
      render(
        <PublicErrorBoundary>
          <BrokenPage message="Failed to fetch dynamically imported module: https://example.test/assets/SedutaDetail-old.js" />
        </PublicErrorBoundary>,
      );
      expect(screen.getByRole("link", { name: "Torna all’archivio delle sedute" }))
        .toHaveAttribute("href", `${base}convocazioni/#archivio-sedute`);
      expect(screen.getByRole("button", { name: "Ricarica la pagina" })).toBeVisible();
      expect(screen.queryByRole("button", { name: "Torna alla homepage" })).not.toBeInTheDocument();
      expect(window.location.hash).toBe("#ordine-del-giorno");
    } finally {
      window.history.replaceState(null, "", originalLocation);
      log.mockRestore();
    }
  });

  it("clears the error when the visitor moves to another page", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const { rerender } = render(
        <PublicErrorBoundary path="/sapori">
          <BrokenPage message="Errore inatteso nella sezione" />
        </PublicErrorBoundary>,
      );
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("non si apre");
      // Inside the site frame the page keeps the frame's own main.
      expect(screen.queryByRole("main")).not.toBeInTheDocument();
      rerender(
        <PublicErrorBoundary path="/contatti">
          <h1>Contatti</h1>
        </PublicErrorBoundary>,
      );
      rerender(
        <PublicErrorBoundary path="/contatti">
          <h1>Contatti</h1>
        </PublicErrorBoundary>,
      );
      expect(screen.getByRole("heading", { name: "Contatti" })).toBeVisible();
    } finally {
      log.mockRestore();
    }
  });

  it("waits for the network, then opens the page again by itself", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const online = vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    vi.useFakeTimers();
    try {
      render(
        <PublicErrorBoundary>
          <BrokenPage message="Failed to fetch dynamically imported module: https://example.test/assets/Home-old.js" />
        </PublicErrorBoundary>,
      );
      expect(screen.getByRole("heading", { name: "Non c’è rete" })).toBeVisible();
      expect(screen.queryByRole("button", { name: "Ricarica la pagina" })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Torna indietro" })).toBeVisible();
      online.mockReturnValue(true);
      act(() => {
        window.dispatchEvent(new Event("online"));
      });
      expect(screen.getByRole("heading", { name: "La rete è tornata" })).toBeVisible();
      expect(vi.getTimerCount()).toBeGreaterThan(0);
    } finally {
      vi.clearAllTimers();
      vi.useRealTimers();
      online.mockRestore();
      log.mockRestore();
    }
  });
});
