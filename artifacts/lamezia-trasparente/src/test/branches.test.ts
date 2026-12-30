import { describe, expect, it } from "vitest";
import { atlases } from "../components/atlas/editions";
import {
  ARCHIVE,
  BRANCHES,
  OBSERVATORY,
  OFF_MENU,
  PARTICIPATION,
  SHELF,
} from "../components/layout/branches";
import { navigationSubgroups } from "../components/layout/conceptualNavigation";
import { COMMAND_PALETTE_GROUPS } from "../components/layout/navSections";
import {
  COUNCIL_SESSION_V0_DEMO_PATH,
  PERSONAL_PATHS,
  PUBLIC_INDEXABLE_PATHS,
} from "../data/publicRoutes";

const listed = BRANCHES.flatMap((branch) => branch.items);
const routeOf = (href: string) => href.split("?")[0];

describe("the tree of the site", () => {
  it("gives every public page one branch, or a reason to stay out of the menu", () => {
    const routes = [...PUBLIC_INDEXABLE_PATHS, ...PERSONAL_PATHS].filter(
      (path) => !["/", "/esplora", COUNCIL_SESSION_V0_DEMO_PATH].includes(path),
    );
    const placed = [
      ...new Set(listed.map(({ href }) => routeOf(href))),
      ...Object.keys(OFF_MENU),
    ];
    expect(placed.sort()).toEqual([...routes].sort());
  });

  it("never repeats a section", () => {
    const hrefs = listed.map(({ href }) => href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const branch of BRANCHES) {
      const labels = branch.items.map(({ label }) => label);
      expect(new Set(labels).size).toBe(labels.length);
      expect(branch.items.length).toBeGreaterThan(1);
    }
  });

  it("gives every branch its own page", () => {
    const slugs = BRANCHES.map(({ slug }) => slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const { slug, href } of BRANCHES)
      expect(href).toBe(slug === "oggi" ? "/" : `/esplora/${slug}`);
    for (const { branch } of Object.values(OFF_MENU))
      expect(slugs).toContain(branch);
  });

  it("keeps the archive and the observatory disjoint", () => {
    expect(ARCHIVE.map(({ label }) => label)).toEqual([
      "Decisioni",
      "Spesa",
      "Chi governa",
      "Memorie",
      "Legalità",
    ]);
    const archived = ARCHIVE.flatMap(({ items }) => items.map(({ href }) => href));
    expect(OBSERVATORY.items.map(({ href }) => href)).toEqual([
      "/monitoraggio", "/promessometro", "/performance", "/incarichimetro", "/piao",
    ]);
    for (const { href } of OBSERVATORY.items) expect(archived).not.toContain(href);
    expect(archived).not.toContain("/opendata");
  });

  it("starts participation from the three things a citizen can do", () => {
    expect(PARTICIPATION.items.slice(0, 3).map(({ href }) => href)).toEqual([
      "/segnalazioni",
      "/accesso-civico",
      "/proposte-civiche",
    ]);
    expect(PARTICIPATION.items[0].description).toMatch(/invio non è attivo/);
  });

  it("lists every published map with its limits", () => {
    const maps = SHELF.find(({ slug }) => slug === "mappe")!;
    expect(maps.items.map(({ href }) => href).sort()).toEqual(
      [...Object.values(atlases).map(({ href }) => href), "/zone"].sort(),
    );
    const about = (href: string) =>
      maps.items.find((item) => item.href === href)?.description;
    expect(about(atlases.elections.href)).toMatch(/Confini stimati/);
    expect(about(atlases.roads.href)).toMatch(/Copertura parziale/);
    expect(about(atlases.night.href)).toMatch(/da verificare/);
    expect(about("/zone")).toMatch(/non del Comune/);
  });

  it("keeps descriptions within the reading rule", () => {
    for (const { description } of listed)
      expect(description.split(/\s+/).length).toBeLessThanOrEqual(20);
  });

  it("uses only routes known to the data registry", () => {
    const routes = listed.map(({ href }) => ({ href: routeOf(href) }));
    expect(
      navigationSubgroups(routes).filter(
        ({ label }) => label === "Altri percorsi",
      ),
    ).toEqual([]);
  });

  it("leaves the pages outside the menu to the search", () => {
    const searchable = COMMAND_PALETTE_GROUPS.flatMap((group) =>
      group.items.map((item) => item.href),
    );
    for (const href of Object.keys(OFF_MENU)) expect(searchable).toContain(href);
  });
});
