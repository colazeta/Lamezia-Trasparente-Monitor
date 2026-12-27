import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import {
  journeyTarget,
  readJourney,
  returnCache,
  type AtlasJourney,
} from "./atlasJourney";
import { readAtlasView } from "./atlasView";
import { atlases } from "@/components/atlas/editions";

const id = "0791600000198";
const view: AtlasJourney = {
  search:
    "?vista=1&layers=census-sections&indicatore=famiglie&mobilita=fermate,notte&sezione=" +
    id +
    "&nomi=0&confronto=0791600000001&vistaMappa=38.95,16.3,12.5",
  focus: [38.955, 16.302, 12.5],
  panel: false,
  carry: true,
};
const to = (key: keyof typeof atlases, j: AtlasJourney | null = view) =>
  journeyTarget(atlases[key].href, j).href;

describe("Passaggi dall'Atlante territoriale", () => {
  it("uses the same 317 identifiers in ISTAT, housing and cycling", () => {
    const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
    const ids = read(
      "../../data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
    )
      .features.map(
        (f: { properties: { sezione_censimento_id: string } }) =>
          f.properties.sezione_censimento_id,
      )
      .sort();
    expect(new Set(ids).size).toBe(317);
    expect(
      Object.keys(read("src/data/casa/panel.json").sezioni).sort(),
    ).toEqual(ids);
    expect(
      read("public/ciclabilita/accesso.json")
        .sections.map((s: { id: string }) => s.id)
        .sort(),
    ).toEqual(ids);
  });
  it("links by verified geography only and preserves the complete return view", () => {
    expect(to("housing")).toBe(
      "/atlante-territoriale?tema=casa&scala=variazioni&livello=sezioni&area=" +
        id,
    );
    expect(to("bike")).toBe("/lamezia-ciclabile?vista=accesso&sezione=" + id);
    expect(to("themes")).toBe("/temi?luogo=sez%3A" + id);
    for (const key of ["night", "elections", "mobility", "roads"] as const)
      expect(to(key)).toBe(atlases[key].href);
    expect(
      readAtlasView(new URL(to("territory"), "https://example.test").search),
    ).toEqual(readAtlasView(view.search));
  });
  it("preserves locality and civic IDs without using a hidden or obsolete section", () => {
    const local = {
      ...view,
      search: "?vista=1&localita=07916010008&sezione=" + id,
    };
    expect(to("themes", local)).toBe("/temi?luogo=loc%3A07916010008");
    expect(to("housing", local)).toBe(atlases.housing.href);
    const civic = {
      ...view,
      search: view.search + "&luogo=anncsu%3A12&q=prova",
    };
    expect(to("themes", civic)).toBe("/temi?luogo=anncsu%3A12");
    expect(to("bike", civic)).toBe(atlases.bike.href);
  });
  it("supports city-wide exploration and rejects invalid return routes", () => {
    const city = { ...view, carry: false };
    for (const key of ["bike", "themes", "housing"] as const) {
      expect(to(key, city)).toBe(atlases[key].href);
      expect(to(key, null)).toBe(atlases[key].href);
    }
    expect(to("territory", city)).toBe(atlases.territory.href + view.search);
    expect(readJourney({ ltAtlas: view })).toEqual(view);
    for (const search of [
      "//example.test",
      "?vista=1&tema=casa",
      "?vista=1&viewer=other",
      "?vista=1#test",
    ]) {
      expect(readJourney({ ltAtlas: { ...view, search } })).toBeNull();
    }
    expect(
      readJourney({ ltAtlas: { ...view, focus: [16.28, 38.95, 12] } }),
    ).toBeNull();
    expect(to("bike", { ...view, search: view.search.replace(id, "12") })).toBe(
      atlases.bike.href,
    );
  });
});

it("reuses a successful dataset only on a matching return, then expires it", () => {
  const saved = history.state,
    previous = location.href;
  vi.useFakeTimers();
  try {
    const cache = returnCache<number[]>();
    const data = [1, 2];
    cache.save(data);
    history.replaceState(null, "", view.search);
    expect(cache.read()).toBeNull();
    history.replaceState({ ltAtlas: view }, "", view.search);
    expect(cache.read()).toBe(data);
    history.replaceState({ ltAtlas: view }, "", "?vista=1");
    expect(cache.read()).toBeNull();
    history.replaceState({ ltAtlas: view }, "", view.search);
    vi.advanceTimersByTime(5 * 60_000);
    expect(cache.read()).toBeNull();
    cache.save(data);
    cache.clear();
    expect(cache.read()).toBeNull();
  } finally {
    history.replaceState(saved, "", previous);
    vi.useRealTimers();
  }
});
