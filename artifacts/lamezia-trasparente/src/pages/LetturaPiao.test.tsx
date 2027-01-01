import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { LetturaPiao } from "./LetturaPiao";

const notice = "https://www.comune.lamezia-terme.cz.it/it/news/avviso-pubblico-per-la-consultazione-sul-piao-2027-2029";
beforeEach(() => {
  window.history.replaceState(null, "", "/piao");
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("distingue la consultazione 2027–2029 dall'analisi 2026–2028", () => {
  vi.setSystemTime(new Date("2026-12-28T08:00:00Z"));
  render(<LetturaPiao />);
  expect(screen.getByRole("heading", { name: "Analisi del piano 2026–2028" })).toBeTruthy();
  expect(screen.getByText("Consultazione comunale PIAO 2027–2029")).toBeTruthy();
  expect(screen.getByText(/Osservazioni via PEC entro il 5 gennaio 2027, ore 12:00/)).toBeTruthy();
  const link = screen.getByRole("link", { name: "Avviso e modulo del Comune" });
  expect(link.getAttribute("href")).toBe(notice);
  expect(link.getAttribute("rel")).toContain("noopener");
  expect(screen.getAllByRole("article")).toHaveLength(12);
});

it("rimuove l'avviso e il link al termine italiano", () => {
  vi.setSystemTime(new Date("2027-01-05T10:59:59Z"));
  render(<LetturaPiao />);
  expect(screen.getByText(/Osservazioni via PEC entro/)).toBeTruthy();
  act(() => vi.advanceTimersByTime(1000));
  expect(screen.queryByText(/Osservazioni via PEC entro/)).toBeNull();
  expect(screen.queryByText("Consultazione comunale PIAO 2027–2029")).toBeNull();
  expect(screen.queryByRole("link", { name: "Avviso e modulo del Comune" })).toBeNull();
});

it("non annuncia un termine già scaduto all'apertura della pagina", () => {
  vi.setSystemTime(new Date("2027-01-06T00:00:00Z"));
  render(<LetturaPiao />);
  expect(screen.queryByText(/Osservazioni via PEC entro/)).toBeNull();
  expect(screen.queryByText("Consultazione comunale PIAO 2027–2029")).toBeNull();
  expect(screen.queryByRole("link", { name: "Avviso e modulo del Comune" })).toBeNull();
  expect(screen.getAllByRole("article")).toHaveLength(12);
});

it("non mostra la consultazione prima della pubblicazione del Comune", () => {
  vi.setSystemTime(new Date("2026-12-21T22:59:59Z"));
  render(<LetturaPiao />);
  expect(screen.queryByText("Consultazione comunale PIAO 2027–2029")).toBeNull();
  expect(screen.getByRole("heading", { name: "Analisi del piano 2026–2028" })).toBeTruthy();
});
