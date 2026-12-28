import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RecordUnavailable, recordState } from "./RecordUnavailable";

const unpublished = { status: 503, data: { status: "source-unavailable" } };

describe("RecordUnavailable", () => {
  it("distingue la scheda che manca dal servizio che non risponde", () => {
    expect(recordState(undefined)).toBe("missing");
    expect(recordState({ status: 404 })).toBe("missing");
    expect(recordState(unpublished)).toBe("unpublished");
    expect(recordState({ status: 503, data: null })).toBe("failed");
    expect(recordState(new Error("rete"))).toBe("failed");
  });

  it("non dichiara assente una scheda che il sito non può leggere", () => {
    render(
      <RecordUnavailable
        error={unpublished}
        missing="Tema non trovato"
        back={{ href: "/temi", label: "Tutti i temi" }}
        onRetry={vi.fn()}
      />,
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Scheda non consultabile");
    expect(screen.queryByText("Tema non trovato")).toBeNull();
    expect(screen.queryByRole("button", { name: "Riprova" })).toBeNull();
    expect(screen.getByRole("link", { name: "Tutti i temi" })).toHaveAttribute("href", "/temi");
    expect(document.title).toBe("Scheda non consultabile — a Lumera");
  });

  it("offre un nuovo tentativo solo dopo un errore temporaneo", () => {
    const retry = vi.fn();
    render(<RecordUnavailable error={new Error("rete")} missing="Tema non trovato" onRetry={retry} />);
    fireEvent.click(screen.getByRole("button", { name: "Riprova" }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("ogni scheda pubblica ha un titolo proprio", () => {
    const pages = path.resolve(import.meta.dirname, "../pages");
    const router = readFileSync(path.join(pages, "../Router.tsx"), "utf8");
    const untitled = readdirSync(pages)
      .filter((file) => file.endsWith("Detail.tsx"))
      .filter((file) => router.includes(`./pages/${file.replace(".tsx", "")}"`))
      .filter((file) => !readFileSync(path.join(pages, file), "utf8").includes("<PageMeta"));
    expect(untitled).toEqual([]);
  });
});
