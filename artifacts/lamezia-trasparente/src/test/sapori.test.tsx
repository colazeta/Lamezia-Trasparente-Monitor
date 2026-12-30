import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { defaultFilter } from "cmdk";
import { occasions, products, recipeHref, recipes, votedMenu } from "@/data/sapori";
import { searchSections } from "@/components/search/sectionSearch";
import { entries } from "@/data/vocabolario";
import { Sapori } from "@/pages/Sapori";

const open = (path = "/sapori/") => {
  history.replaceState(null, "", path);
  return render(<Sapori />);
};
const words = new Map(entries.map((e) => [e.id, e]));

afterEach(() => {
  cleanup();
  history.replaceState(null, "", "/");
});

it("dà a ogni ricetta un indirizzo, gli ingredienti, i passaggi e una fonte", () => {
  expect(new Set(recipes.map((r) => r.id)).size).toBe(recipes.length);
  expect(recipes.length).toBeGreaterThanOrEqual(10);
  for (const recipe of recipes) {
    expect(recipe.id).toMatch(/^[a-z0-9-]+$/);
    expect(recipe.ingredients.length, recipe.id).toBeGreaterThan(1);
    expect(recipe.steps.length, recipe.id).toBeGreaterThan(1);
    expect(recipe.story.length, recipe.id).toBeGreaterThan(0);
    expect(recipe.sources.length, recipe.id).toBeGreaterThan(0);
    for (const source of recipe.sources)
      expect(new URL(source.url).protocol).toBe("https:");
    for (const id of recipe.words ?? []) expect(words.has(id), id).toBe(true);
  }
});

it("elenca le ricette e apre quella scelta", () => {
  open();
  const list = screen.getByRole("region", { name: "Ricette" });
  expect(
    within(list).getAllByRole("link").map((a) => a.getAttribute("href")),
  ).toEqual(recipes.map((r) => recipeHref(r.id)));
  fireEvent.click(within(list).getAllByRole("link")[0]);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(recipes[0].name);
});

it.each(recipes)("mostra dosi, passaggi e fonti di $id", (recipe) => {
  open(recipeHref(recipe.id));
  const items = (name: string) =>
    within(screen.getByRole("region", { name }))
      .getAllByRole("listitem")
      .map((li) => li.textContent);
  expect(items("Che cosa serve")).toEqual(recipe.ingredients);
  expect(items("Come si fa")).toEqual(recipe.steps);
  const from = within(screen.getByRole("region", { name: "Da dove viene" }));
  expect(from.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(
    recipe.sources.map((s) => s.url),
  );
  const next = recipes[(recipes.indexOf(recipe) + 1) % recipes.length];
  expect(
    screen.getByRole("link", { name: /^Un’altra ricetta/ }).getAttribute("href"),
  ).toBe(recipeHref(next.id));
});

it("collega ogni occasione alle voci del Vocabolario e alle ricette esistenti", () => {
  open();
  const ids = new Set(recipes.map((r) => r.id));
  for (const occasion of occasions) {
    const card = screen.getByRole("heading", { name: occasion.title }).closest("article")!;
    const links = Array.from(card.querySelectorAll("a"), (a) => a.getAttribute("href"));
    for (const id of occasion.words) {
      expect(words.has(id), id).toBe(true);
      expect(links).toContain("/vocabolario/?voce=" + id);
    }
    for (const id of occasion.recipes ?? []) {
      expect(ids.has(id), id).toBe(true);
      expect(links).toContain(recipeHref(id));
    }
    if (occasion.source) expect(links).toContain(occasion.source.url);
  }
});

it("rende raggiungibile la fonte di ogni prodotto e del menù votato", () => {
  open();
  const urls = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
  for (const { source } of [...products, votedMenu]) {
    expect(new URL(source.url).protocol).toBe("https:");
    expect(urls).toContain(source.url);
  }
});

it("dichiara che la raccolta è parziale", () => {
  open();
  expect(screen.getByText(/Raccolta parziale/)).toBeTruthy();
});

it("torna all’elenco quando la ricetta richiesta non esiste", () => {
  open("/sapori/?ricetta=inesistente");
  expect(screen.getByRole("region", { name: "Ricette" })).toBeTruthy();
});

it("non compare nelle ricerche civiche per coincidenze di lettere", () => {
  const item = searchSections.find((s) => s.href === "/sapori")!;
  const value = `${item.label} ${item.keywords ?? ""} ${item.group}`;
  for (const query of ["Scordovillo", "Aeroporto", "Microforesta"])
    expect(defaultFilter(value, query)).toBe(0);
  expect(defaultFilter(value, "olio")).toBeGreaterThan(0);
});

it("supera i controlli automatici di accessibilità", async () => {
  for (const path of ["/sapori/", recipeHref(recipes[0].id)]) {
    const { container } = open(path);
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    });
    expect(result.violations.map((v) => v.id)).toEqual([]);
    cleanup();
  }
}, 15000);
