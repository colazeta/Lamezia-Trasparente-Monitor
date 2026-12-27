import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PerformanceProcessChainPanel } from "@/components/performance/PerformanceProcessChainPanel";
import {
  getPerformanceProcessStats,
  performance2024ProcessEvents,
  validatePerformanceProcessChain,
} from "@/data/performanceProcessChain";

describe("performance 2024 process chain", () => {
  it("keeps verified, metadata-only and pending evidence distinct", () => {
    expect(validatePerformanceProcessChain()).toEqual([]);
    expect(getPerformanceProcessStats()).toEqual({
      total: 7,
      pageVerified: 2,
      metadataOnly: 2,
      pending: 3,
    });

    const pending = performance2024ProcessEvents.filter(
      (event) => event.evidenceStatus === "pending-document",
    );
    expect(pending.map((event) => event.stage)).toEqual([
      "oiv-validation",
      "giunta-approval",
      "permanent-publication",
    ]);
    for (const event of pending) {
      expect(event.officialUrl).toBeNull();
      expect(event.sourceLocator).toBeNull();
    }
  });

  it("mostra i sette passaggi senza chiamare negativo ciò che manca", () => {
    render(<PerformanceProcessChainPanel />);

    expect(
      screen.getByRole("heading", { name: "A che punto è il ciclo 2024" }),
    ).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Passaggi del ciclo 2024" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(7);

    expect(within(list).getAllByText(/Pagine controllate/)).toHaveLength(2);
    expect(within(list).getAllByText(/Solo nel registro ufficiale/)).toHaveLength(2);
    expect(within(list).getAllByText("Documento non ancora trovato")).toHaveLength(3);
    expect(screen.getByText(/non equivale a un esito negativo/i)).toBeInTheDocument();
  });

  it("tiene separati OIV, Giunta e pubblicazione, senza una fonte che non c’è", () => {
    render(<PerformanceProcessChainPanel />);

    for (const name of [
      "Validazione OIV",
      "Approvazione della Giunta",
      "Pubblicazione permanente",
    ]) {
      const item = screen.getByRole("heading", { name }).closest("li");
      expect(within(item as HTMLElement).queryByRole("link")).toBeNull();
    }
    expect(screen.getByText(/ultimi tre passaggi il 14 ottobre 2025/i)).toBeInTheDocument();
  });
});
