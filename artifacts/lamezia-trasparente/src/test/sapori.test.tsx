import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { defaultFilter } from "cmdk";
import {
  christmasEve,
  clementineInSeason,
  easter,
  sources,
} from "@/data/sapori";
import { searchSections } from "@/components/search/sectionSearch";
import { entries } from "@/data/vocabolario";
import { Sapori } from "@/pages/Sapori";

afterEach(cleanup);

it("collega ogni piatto a una voce documentata del Vocabolario", () => {
  const words = new Map(entries.map((e) => [e.id, e.lemma]));
  for (const dish of [...christmasEve, ...easter])
    expect(words.get(dish.voce)).toBe(dish.name);
  expect(words.has("uagliu")).toBe(true);
  expect(words.has("vinu")).toBe(true);
});

it("rende raggiungibili le fonti dei prodotti", () => {
  render(<Sapori />);
  for (const source of Object.values(sources)) {
    expect(new URL(source.url).protocol).toBe("https:");
    const link = screen
      .getAllByRole("link", { hidden: true })
      .find((a) => a.getAttribute("href") === source.url);
    expect(link?.textContent).toBe(source.title);
  }
});

it("segnala le clementine solo nel periodo di raccolta", () => {
  expect(clementineInSeason(new Date(2026, 8, 30))).toBe(false);
  expect(clementineInSeason(new Date(2026, 9, 1))).toBe(true);
  expect(clementineInSeason(new Date(2027, 1, 28))).toBe(true);
  expect(clementineInSeason(new Date(2027, 2, 1))).toBe(false);
  render(<Sapori today={new Date(2027, 5, 1)} />);
  expect(screen.queryByText(/Adesso sono di stagione/)).toBeNull();
});

it("dichiara i limiti della raccolta e l’assenza di promozione", () => {
  render(<Sapori />);
  expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
  expect(screen.getByText(/Raccolta parziale/).textContent).toContain(
    "non promuoviamo aziende",
  );
  expect(screen.getByText(/Resta da confrontare/)).toBeTruthy();
});

it("non compare nelle ricerche civiche per coincidenze di lettere", () => {
  const item = searchSections.find((s) => s.href === "/sapori")!;
  const value = `${item.label} ${item.keywords ?? ""} ${item.group}`;
  for (const query of ["Scordovillo", "Aeroporto", "Microforesta"])
    expect(defaultFilter(value, query)).toBe(0);
  expect(defaultFilter(value, "olio")).toBeGreaterThan(0);
});
