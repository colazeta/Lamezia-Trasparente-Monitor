import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { Router as WouterRouter } from "wouter";

const { CATEGORIES } = vi.hoisted(() => ({
  CATEGORIES: [
    {
      id: 1,
      name: "Servizi",
      description: "Indicatori di prova",
      indicators: [
        {
          id: 1,
          title: "Indicatore completo",
          unit: "%",
          source: "ISTAT",
          updateMode: "automatic",
          polarity: "higher_better",
          latestValue: { value: 120, period: "2025" },
          previousValue: { value: 110, period: "2024" },
          recentValues: [
            { value: 100, period: "2023" },
            { value: 110, period: "2024" },
            { value: 120, period: "2025" },
          ],
        },
        {
          id: 2,
          title: "Indicatore puntuale",
          unit: "n.",
          source: "Comune di Lamezia Terme",
          updateMode: "manual",
          polarity: "neutral",
          latestValue: { value: 50, period: "2025" },
          previousValue: null,
          recentValues: [{ value: 50, period: "2025" }],
        },
        {
          id: 3,
          title: "Indicatore senza dato",
          unit: "n.",
          source: "",
          updateMode: "manual",
          polarity: "neutral",
          latestValue: null,
          previousValue: null,
          recentValues: [],
        },
      ],
    },
  ],
}));

const state = vi.hoisted(() => ({
  categories: undefined as unknown,
  isLoading: false,
  isError: false,
}));

vi.mock("@workspace/api-client-react", () => ({
  useListPerformanceCategories: () => ({
    data: state.categories,
    isLoading: state.isLoading,
    isError: state.isError,
  }),
  useListPerformanceFeedStatus: () => ({
    data: [{ lastUpdatedAt: "2026-09-02T12:00:00.000Z" }],
  }),
}));

import { Performance } from "@/pages/Performance";

function renderPerformance({
  categories = CATEGORIES as unknown,
  isLoading = false,
  isError = false,
} = {}) {
  Object.assign(state, { categories, isLoading, isError });
  return render(
    <WouterRouter>
      <Performance />
    </WouterRouter>,
  );
}

function row(heading: string) {
  const item = screen
    .getByRole("heading", { name: heading })
    .closest("li") as HTMLElement | null;
  if (!item) throw new Error(`Riga non trovata per ${heading}`);
  return within(item);
}

describe("Risultati del Comune", () => {
  it("apre con gli obiettivi verificati e non assegna un voto", () => {
    renderPerformance({ categories: [] });

    expect(
      screen.getByRole("heading", { level: 1, name: "Risultati del Comune" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/non assegna un voto al Comune/i)).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 })[0]).toHaveTextContent(
      "Primi 3 obiettivi verificati",
    );
    expect(
      screen.getByText(/non è il valore ufficiale, un voto o una validazione OIV/i),
    ).toBeInTheDocument();
  });

  it("dice quale fase manca e tiene il titolo dell’atto nel dettaglio", () => {
    renderPerformance({ categories: [] });

    const inclusion = row("Inclusione e accessibilità");
    expect(inclusion.getByText("90%")).toBeInTheDocument();
    expect(
      inclusion.getByText(/2 fasi su 3 concluse. Non conclusa: conferimento incarico/i),
    ).toBeInTheDocument();
    expect(
      inclusion.getByText("Inclusione ed accessibilità dell'Amministrazione"),
    ).toBeInTheDocument();
    expect(inclusion.getByText(/finale 0%/i)).toBeInTheDocument();
    expect(inclusion.getByRole("link", { name: /Apri il PDF/i })).toHaveAttribute(
      "href",
      expect.stringContaining("municipiumapp.it"),
    );

    expect(row("Costruzione di nuove scuole").getByText("4 fasi su 4 concluse")).toBeInTheDocument();
  });

  it("senza indicatori lo dice una volta, senza zeri e senza grafici vuoti", () => {
    renderPerformance({ categories: [] });

    expect(screen.getByRole("heading", { name: "Che cosa manca" })).toBeInTheDocument();
    expect(screen.getByText("Nessuno pubblicato qui")).toBeInTheDocument();
    expect(screen.getByText(/non valgono zero/i)).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(screen.queryByText("0")).toBeNull();
    expect(screen.queryByText("0%")).toBeNull();
  });

  it("non chiama assenti gli indicatori in attesa o non caricati", () => {
    const { unmount } = renderPerformance({ categories: null, isLoading: true });
    expect(screen.queryByText("Nessuno pubblicato qui")).toBeNull();
    unmount();

    renderPerformance({ categories: null, isError: true });
    expect(screen.queryByText("Nessuno pubblicato qui")).toBeNull();
    expect(screen.getByText("Al momento non disponibili qui")).toBeInTheDocument();
  });

  it("tiene distinti titolo, testo delle pagine e controllo a vista", () => {
    renderPerformance({ categories: [] });

    expect(
      screen.getByRole("heading", { name: "6 documenti consultati" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/Controllati titolo e atto · obiettivi da estrarre/i),
    ).toHaveLength(5);
    expect(
      screen.getByText(/Controllato il testo delle pagine · obiettivi estratti/i),
    ).toBeInTheDocument();
  });

  it("mostra gli indicatori e la loro copertura quando ci sono", () => {
    renderPerformance();

    expect(screen.getByRole("heading", { name: "3 indicatori" })).toBeInTheDocument();
    expect(screen.queryByText("Nessuno pubblicato qui")).toBeNull();
    expect(screen.getByText("Valori da raggiungere")).toBeInTheDocument();
    expect(
      screen.getByText(/non dimostra da solo un obiettivo raggiunto/i),
    ).toHaveTextContent("Aggiornati il 2 settembre 2026");
    expect(
      screen.getByRole("progressbar", { name: "Con un valore" }),
    ).toHaveAttribute("aria-valuenow", "67");
    expect(
      screen.getByRole("progressbar", { name: "Con più anni" }),
    ).toHaveAttribute("aria-valuenow", "33");
    expect(
      screen.getByRole("progressbar", { name: "Con la fonte" }),
    ).toHaveAttribute("aria-valuenow", "67");
  });
});
