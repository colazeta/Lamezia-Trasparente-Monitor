import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { onlineManager } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RecordUnavailable, recordState } from "./RecordUnavailable";

const unpublished = { status: 503, data: { status: "source-unavailable" } };

afterEach(() => onlineManager.setOnline(true));

describe("RecordUnavailable", () => {
  it("distingue la scheda che manca dal servizio che non risponde", () => {
    expect(recordState(undefined)).toBe("missing");
    expect(recordState({ status: 404 })).toBe("missing");
    expect(recordState(unpublished)).toBe("unpublished");
    expect(recordState({ status: 503, data: null })).toBe("failed");
    expect(recordState(new Error("rete"))).toBe("failed");
  });

  it("senza rete non dichiara assente la scheda", () => {
    onlineManager.setOnline(false);
    expect(recordState(undefined)).toBe("failed");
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
    render(
      <main id="contenuto-principale" tabIndex={-1}>
        <RecordUnavailable error={new Error("rete")} missing="Tema non trovato" onRetry={retry} />
      </main>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Riprova" }));
    expect(retry).toHaveBeenCalledOnce();
    // Il pulsante sparisce durante l’attesa: il fuoco resta nella pagina.
    expect(screen.getByRole("main")).toHaveFocus();
  });

  it("ogni scheda pubblica ha un titolo e non dichiara inesistente ciò che non legge", () => {
    const pages = path.resolve(import.meta.dirname, "../pages");
    const router = readFileSync(path.join(pages, "../Router.tsx"), "utf8");
    const records = readdirSync(pages)
      .filter((file) => file.endsWith("Detail.tsx"))
      .filter((file) => router.includes(`./pages/${file.replace(".tsx", "")}"`))
      .map((file) => ({ file, source: readFileSync(path.join(pages, file), "utf8") }));
    expect(records.filter(({ source }) => !source.includes("<PageMeta"))).toEqual([]);
    expect(
      records.filter(({ source }) => /non esiste o (?:non è|è stat)/.test(source)).map(({ file }) => file),
    ).toEqual([]);
  });
});
