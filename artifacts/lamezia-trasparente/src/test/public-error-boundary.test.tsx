import { render, screen } from "@testing-library/react";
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
      expect(screen.getByRole("button", { name: "Torna alla homepage" })).toBeVisible();
      const retry = screen.queryByRole("button", { name: "Ricarica la pagina" });
      if (canReload) {
        expect(retry).toBeVisible();
        expect(screen.getByText(/filtri salvati nel link/)).toBeVisible();
        expect(screen.queryByText(/Home-old\.js/)).not.toBeInTheDocument();
      } else {
        expect(retry).not.toBeInTheDocument();
      }
    } finally {
      log.mockRestore();
    }
  });
});
