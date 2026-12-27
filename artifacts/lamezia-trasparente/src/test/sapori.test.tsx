import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { defaultFilter } from "cmdk";
import { feasts, products } from "@/data/sapori";
import { searchSections } from "@/components/search/sectionSearch";
import { entries } from "@/data/vocabolario";
import { Sapori } from "@/pages/Sapori";

afterEach(cleanup);

it("collega ogni piatto alla voce documentata del Vocabolario", () => {
  const words = new Map(entries.map((e) => [e.id, e.lemma]));
  render(<Sapori />);
  for (const dish of feasts.flatMap((f) => f.dishes)) {
    expect(words.get(dish.voce)).toBe(dish.name);
    expect(
      screen.getByText(dish.name).closest("a")?.getAttribute("href"),
    ).toBe("/vocabolario/?voce=" + dish.voce);
  }
});

it("rende raggiungibile la fonte di ogni prodotto", () => {
  render(<Sapori />);
  for (const p of products) {
    expect(new URL(p.url).protocol).toBe("https:");
    const link = screen.getByText(p.name).closest("a");
    expect(link?.getAttribute("href")).toBe(p.url);
    expect(link?.textContent).toContain(p.source);
  }
});

it("dichiara che la raccolta è parziale", () => {
  render(<Sapori />);
  expect(screen.getByText(/Raccolta parziale/)).toBeTruthy();
});

it("non compare nelle ricerche civiche per coincidenze di lettere", () => {
  const item = searchSections.find((s) => s.href === "/sapori")!;
  const value = `${item.label} ${item.keywords ?? ""} ${item.group}`;
  for (const query of ["Scordovillo", "Aeroporto", "Microforesta"])
    expect(defaultFilter(value, query)).toBe(0);
  expect(defaultFilter(value, "olio")).toBeGreaterThan(0);
});
