import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Statistics } from "./Statistics";

const state = vi.hoisted(() => ({ stats: undefined as unknown, failed: true }));
vi.mock("@workspace/api-client-react", () => {
  const unavailable = () => ({ data: undefined, isLoading: false, isError: state.failed });
  return {
    useGetStatsOverview: () => ({ ...unavailable(), data: state.stats }),
    useGetTopThemes: unavailable,
    useGetShareStats: unavailable,
    useGetRecentActivity: unavailable,
    useGetPublicationsTimeline: unavailable,
  };
});

describe("Statistics source availability", () => {
  it("states a full outage once and offers the pages that do have data", () => {
    state.stats = undefined;
    state.failed = true;
    render(<Statistics />);
    expect(screen.getByRole("heading", { name: "Statistiche non disponibili" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Non vuol dire che i dati non esistano.");
    expect(screen.queryByText("0")).not.toBeInTheDocument();
    expect(screen.queryByText("Non disponibile")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Contratti pubblici/ })).toHaveAttribute("href", "/contratti");
  });

  it("does not present a failed API as observed zero activity", () => {
    state.stats = { totalRelevance: 3, totalShares: 2, contracts: 1, monitoredAmount: 0 };
    state.failed = true;
    render(<Statistics />);
    expect(screen.getByRole("status")).toHaveTextContent("Alcune statistiche non sono disponibili");
    expect(screen.queryByText("Nessuna pubblicazione registrata nel periodo selezionato.")).not.toBeInTheDocument();
    expect(screen.getByText("Serie delle pubblicazioni non disponibile.")).toBeInTheDocument();
    expect(screen.getByText("Attività recente non disponibile.")).toBeInTheDocument();
  });

  it("retains genuine observed zero values", () => {
    state.stats = { totalRelevance: 0, totalShares: 0, contracts: 0, monitoredAmount: 0 };
    state.failed = false;
    render(<Statistics />);
    expect(screen.getAllByText("0")).toHaveLength(3);
    expect(screen.getByText("0,00 mln €")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
