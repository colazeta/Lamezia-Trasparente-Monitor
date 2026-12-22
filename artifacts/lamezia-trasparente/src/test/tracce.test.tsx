import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { defaultFilter } from "cmdk";
import { searchSections } from "@/components/search/sectionSearch";
import { periods } from "@/data/tracce";
import { entries } from "@/data/vocabolario";
import { Tracce } from "@/pages/Tracce";
import { geoEntity } from "../../../../lib/civic-atlas/src/geography";

afterEach(cleanup);

it("scende dal periodo più recente al più antico", () => {
  render(<Tracce />);
  const headings = screen.getAllByRole("heading", { level: 2 });
  expect(headings.map((h) => h.textContent)).toEqual(
    periods.map((p) => p.name),
  );
  expect(periods[0].id).toBe("borbone");
  expect(periods.at(-1)?.id).toBe("origini");
});

it("porta dall’indice a ogni periodo", () => {
  render(<Tracce />);
  const index = screen.getByRole("navigation", { name: "Periodi" });
  for (const p of periods) {
    expect(index.querySelector(`a[href="#${p.id}"]`)?.textContent).toBe(p.name);
    expect(document.getElementById(p.id)?.tagName).toBe("SECTION");
  }
});

it("collega ogni parola alla voce del Vocabolario", () => {
  const words = new Map(entries.map((e) => [e.id, e]));
  render(<Tracce />);
  for (const word of periods.flatMap((p) => p.words)) {
    expect(words.get(word.voce)?.lemma).toBe(word.lemma);
    expect(words.get(word.voce)?.italian).toBe(word.italian);
    expect(
      document.querySelector(`a[href="/vocabolario/?voce=${word.voce}"]`),
    ).toBeTruthy();
  }
});

it("usa luoghi presenti nell’Atlante", () => {
  for (const p of periods) {
    const ids = [
      ...p.sights.flatMap((s) => (s.atlas ? [s.atlas] : [])),
      ...(p.names?.items.map((n) => n.atlas) ?? []),
    ];
    for (const id of ids) expect(geoEntity(id), id).toBeTruthy();
  }
});

it("rende raggiungibile almeno una fonte per ogni traccia", () => {
  render(<Tracce />);
  for (const sight of periods.flatMap((p) => p.sights)) {
    expect(sight.sources.length).toBeGreaterThan(0);
    const card = screen.getByRole("heading", { name: sight.title })
      .parentElement!;
    for (const source of sight.sources) {
      expect(new URL(source.url).protocol).toBe("https:");
      expect(card.querySelector(`a[href="${source.url}"]`)).toBeTruthy();
    }
  }
});

it("dichiara i limiti della raccolta", () => {
  render(<Tracce />);
  expect(screen.getByText(/Raccolta parziale/)).toBeTruthy();
  expect(screen.getByText(/non c’è un dominio stabile/)).toBeTruthy();
});

it("non compare nelle ricerche civiche per coincidenze di lettere", () => {
  const item = searchSections.find((s) => s.href === "/tracce")!;
  const value = `${item.label} ${item.keywords ?? ""} ${item.group}`;
  for (const query of ["Scordovillo", "Aeroporto", "Microforesta"])
    expect(defaultFilter(value, query)).toBe(0);
  expect(defaultFilter(value, "normanni")).toBeGreaterThan(0);
});
