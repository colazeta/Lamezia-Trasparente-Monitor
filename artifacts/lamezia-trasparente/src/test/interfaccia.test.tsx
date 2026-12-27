import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MapSkeleton, PageSkeleton } from "@/components/layout/LoadingSkeleton";
import { Badge } from "@/components/ui/badge";

const src = path.resolve(import.meta.dirname, "..");

// Linee che disegnano qualcosa, non decorazioni: il percorso di un autobus,
// lo stacco fra due mappe, la chiave di un grafico, una cronologia. La console
// del database ha una grafica propria. programmaElettorale.css è in revisione.
const DRAWN = new Set([
  "components/atlas/housing/housing.css",
  "components/opendata/AirTrafficDatasetCard.tsx",
  "pages/ThemeDetail.tsx",
  "pages/admin-database.css",
  "pages/mobilita.css",
  "pages/programmaElettorale.css",
]);

const SIDE_BAR = [
  /border-(?:left|inline-start)\s*:\s*(?:(?:[2-9]|\d{2,})px|\d*\.?\d+rem)/,
  /box-shadow\s*:\s*inset\s+(?:[2-9]|\d{2,})px\s+0/,
  /\bborder-l-(?:[2-9]|\[)/,
];

describe("Regole dell’interfaccia", () => {
  it("non usa barre colorate sul lato sinistro", () => {
    const found = readdirSync(src, { recursive: true, encoding: "utf8" })
      .map((file) => file.replaceAll("\\", "/"))
      .filter(
        (file) =>
          /\.(?:css|tsx)$/.test(file) &&
          !/(?:^|\/)test\/|\.test\.tsx$/.test(file) &&
          !DRAWN.has(file),
      )
      .filter((file) => {
        const text = readFileSync(path.join(src, file), "utf8");
        return SIDE_BAR.some((rule) => rule.test(text));
      });
    expect(found).toEqual([]);
  });

  it("riserva la forma del badge alle eccezioni", () => {
    render(
      <>
        <Badge variant="outline">CIG 123</Badge>
        <Badge variant="warning">Da verificare</Badge>
      </>,
    );
    expect(screen.getByText("CIG 123")).toHaveAttribute("data-badge", "plain");
    expect(screen.getByText("CIG 123")).not.toHaveClass("border");
    expect(screen.getByText("Da verificare")).toHaveClass("border");
  });

  it("usa una sola attesa e la annuncia una volta", () => {
    const { rerender } = render(<PageSkeleton path="/delibere" />);
    expect(screen.getByRole("status")).toHaveTextContent("Caricamento sezione…");
    rerender(<MapSkeleton className="h-64" />);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Caricamento della mappa…",
    );
  });
});
