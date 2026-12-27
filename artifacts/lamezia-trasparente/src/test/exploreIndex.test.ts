import { describe, it, expect } from "vitest";
import { collections, matches } from "../pages/exploreIndex";
import { BRANCHES } from "../components/layout/branches";
describe("Esplora", () => {
  it("has nine distinct nonempty collections", () => {
    expect(new Set(collections.map((c) => c.href)).size).toBe(9);
    for (const c of collections) expect(c.items.length).toBeGreaterThan(0);
  });
  it("covers the catalogue with explicit secondary destinations", () => {
    const links = collections.flatMap((c) => c.items.map((i) => i.href));
    expect(new Set(links).size).toBe(links.length);
    const other = [
      "/preferiti",
      "/metodologia",
      "/beni-confiscati",
      "/legalita",
      "/natale",
      "/segnalazioni",
      "/accesso-civico",
      "/proposte-civiche",
    ];
    for (const b of BRANCHES.filter((b) => b.slug !== "progetto"))
      for (const i of b.items) expect([...links, ...other]).toContain(i.href);
  });
  it("finds synonyms and accents", () => {
    expect(matches("bus").some((i) => i.href === "/atlante-mobilita")).toBe(
      true,
    );
    expect(matches("presidi").some((i) => i.href === "/presidi")).toBe(true);
  });
});
