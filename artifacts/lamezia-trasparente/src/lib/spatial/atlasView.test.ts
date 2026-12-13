import { describe, expect, it } from "vitest";
import {
  atlasTimeline,
  atlasViewHref,
  readAtlasView,
  atlasScale,
  atlasFill,
} from "./atlasView";
import { parseAtlasNavigation } from "./atlasNavigation";
describe("Viste condivise dell'Atlante", () => {
  it("mantiene i collegamenti alle schede e rifiuta i livelli non attivi", () => {
    const view = readAtlasView(
      "?layers=confiscated-assets,unknown,public-works",
    );
    expect(view.layers).toEqual([
      "municipal-boundary",
      "census-sections",
      "confiscated-assets",
    ]);
    expect(
      parseAtlasNavigation(
        new URL(atlasViewHref(view, "asset-1"), "https://example.test").search,
      ).entity?.entityId,
    ).toBe("asset-1");
    expect(readAtlasView("?vista=1&layers=unknown").layers).toEqual([]);
  });
  it("salva senza perdita la sezione chiusa, la località, le selezioni e il centro", () => {
    const view = readAtlasView(
      "?vista=1&layers=census-sections&simboli=1&indicatore=residenti-2021&localita=07916010001&sezione=0791600000470&scheda=chiusa&confronto=1,2,2,3,4&sfondo=osm&opacita=45&vistaMappa=38.98,16.3,14.25",
    );
    expect(view.pinned).toEqual(["1", "2", "3"]);
    expect(view.symbols).toBe(true);
    expect(view.detailOpen).toBe(false);
    const href = atlasViewHref(view, "asset-1");
    expect(href).not.toContain("asset-1");
    expect(readAtlasView(new URL(href, "https://example.test").search)).toEqual(
      view,
    );
  });
  it("keeps place names on for earlier links and preserves a hidden label layer", () => {
    const view = readAtlasView("?indicatore=quota-anziani&nomi=0");
    expect(view.names).toBe(false);
    expect(readAtlasView("?indicatore=quota-anziani").names).toBe(true);
    expect(readAtlasView(new URL(atlasViewHref(view, null), "https://example.test").search)).toEqual(view);
  });
  it("ripristina i parametri predefiniti per viste non valide", () => {
    expect(
      readAtlasView("?opacita=0&vistaMappa=0,0,9&sezione=5"),
    ).toMatchObject({ opacity: 85, camera: null, detailOpen: true });
    expect(
      readAtlasView("?opacita=NaN&vistaMappa=38.99,16.24,21").camera,
    ).toBeNull();
  });
});
describe("Classi del colore", () => {
  it("non spezza i pareggi, conserva gli estremi e distingue zero da assenza", () => {
    const scale = atlasScale([0, 0, 0, 0, 0, 7, 9, 25000, null]);
    expect(scale.map((b) => b.max)).toEqual([0, 9, 25000]);
    expect(atlasFill(null, scale)).not.toBe(atlasFill(0, scale));
    expect(atlasFill(25000, scale)).toBe(scale.at(-1)?.color);
    expect(atlasScale([null, NaN])).toEqual([]);
    expect(atlasScale([0, 0])).toHaveLength(1);
  });
  it("usa la mediana dei cambiamenti non nulli con classi simmetriche", () => {
    const scale = atlasScale([-30, -3, 0, 5, 50, null], true);
    expect(scale.map((b) => b.max)).toEqual([-18, -1, 0, 17, 50]);
    expect(
      new Set([-18, -17, 0, 17, 18, null].map((x) => atlasFill(x, scale))).size,
    ).toBe(6);
  });
});

describe("Serie del selettore temporale", () => {
  it("mantiene la stessa grandezza quando si cambia anno o si apre la differenza", () => {
    for (const [measure, base] of [
      ["residenti", "popolazione-residente"],
      ["famiglie", "famiglie"],
      ["abitazioni", "abitazioni"],
    ]) {
      const group = [base, measure + "-2021", "variazione-" + measure];
      for (const id of group) expect(atlasTimeline(id).measures).toEqual(group);
    }
  });
});
