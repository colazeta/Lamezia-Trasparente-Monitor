import { describe, expect, it } from "vitest";
import raw from "@/data/casa/rimandi.json?raw";
import { archive, services } from "./offerModel";
const index: {
  links: { market: string; date: string; street: string; url: string }[];
  streets: typeof archive.streets;
} = JSON.parse(raw);
describe("Indice degli annunci", () => {
  it("espone solo collegamenti univoci e metadati editoriali", () => {
    const seen = new Set(archive.observations.map((o) => o.url));
    for (const r of index.links) {
      expect(Object.keys(r).sort()).toEqual([
        "date",
        "market",
        "street",
        "url",
      ]);
      expect(seen.has(r.url)).toBe(false);
      seen.add(r.url);
      expect(["sale", "rent"]).toContain(r.market);
      expect(new URL(r.url).protocol).toBe("https:");
      expect(new URL(r.url).hostname).toMatch(
        /^www\.(casa|immobiliare|oikia|wikicasa|trovacasa)\.it$/,
      );
      expect(new URL(r.url).search).toBe("");
      expect(new Date(r.date).toISOString().slice(0, 10)).toBe(r.date);
    }
  });
  it("collega le distanze soltanto a tratti georiferiti", () => {
    for (const r of index.links) {
      const road = index.streets[r.street];
      expect(road.covered).toBeLessThanOrEqual(road.accesses);
      expect(Object.keys(road.nearby).sort()).toEqual(
        road.cells.length ? Object.keys(services).sort() : [],
      );
      if (!r.street) expect(road.cells).toHaveLength(0);
      for (const range of Object.values(road.nearby)) {
        expect(range.min).toBeGreaterThanOrEqual(0);
        expect(range.min).toBeLessThanOrEqual(range.max);
      }
    }
  });
});
