import { describe, expect, it, vi } from "vitest";
import { fuelAtlasPlan, needsPreviousFuelAtlas, recentFuelAtlasDates, loadFuelAtlasDays, fuelAtlasNote } from "../components/opendata/fuelAtlasWindow";
import index from "../../public/fuel/index.json";

// These are scenario fixtures for the 2026→2027 boundary, not the current
// archive index, which legitimately advances on every new calendar year.
const decemberIndex = [
  "2025_1","2025_2","2025_3","2025_4",
  "2026_0","2026_0api","2026_1","2026_2","2026_3","2026_daily",
];

describe("Fuel atlas rolling window", () => {
  it("preserves the previous year when the first new daily edition is added", () => {
    const plan = fuelAtlasPlan([...decemberIndex, "2027_daily"]);
    expect(plan).toEqual({ latest: ["2027_daily"], previous: ["2026_0", "2026_1", "2026_2", "2026_3", "2026_daily"] });
    expect(needsPreviousFuelAtlas(["2027-01-01"], plan.previous)).toBe(true);
    expect(recentFuelAtlasDates(["2025-12-31","2026-01-30","2026-02-01","2026-12-30","2027-01-01"]))
      .toEqual(["2026-02-01","2026-12-30","2027-01-01"]);
  });

  it("uses only ordinary archives and does not advance the window for API-only data", () => {
    expect(fuelAtlasPlan([...decemberIndex, "2027_0api", "bad", "2026_daily"]))
      .toEqual({ latest: ["2026_0","2026_1","2026_2","2026_3","2026_daily"], previous: ["2025_1","2025_2","2025_3","2025_4"] });
  });

  it("keeps an unchanged December window without loading the preceding year", () => {
    const plan = fuelAtlasPlan(decemberIndex);
    expect(needsPreviousFuelAtlas(["2026-12-30"], plan.previous)).toBe(false);
    const dates = ["2025-11-30","2025-12-31","2026-01-01","2026-12-30","2026-12-30"];
    expect(recentFuelAtlasDates(dates)).toEqual(["2026-01-01","2026-12-30"]);
  });

  it("uses the highest ordinary calendar year in the real published index", () => {
    const ordinary = index.filter(name => /^\d{4}_(?:[0-4]|daily)$/.test(name));
    const years = [...new Set(ordinary.map(name => Number(name.slice(0,4))))].sort((a,b)=>b-a);
    const plan = fuelAtlasPlan(index);
    expect(years.length).toBeGreaterThan(1);
    expect(plan.latest).toEqual(ordinary.filter(name=>Number(name.slice(0,4))===years[0]).sort());
    expect(plan.previous).toEqual(ordinary.filter(name=>Number(name.slice(0,4))===years[1]).sort());
    expect(new Set([...plan.latest,...plan.previous]).size).toBe(plan.latest.length+plan.previous.length);
  });

  it("does not invent a missing current month or a missing measurement", () => {
    expect(recentFuelAtlasDates(["2025-11-15","2026-01-03","2026-11-30"])).toEqual(["2026-01-03","2026-11-30"]);
    expect(recentFuelAtlasDates([])).toEqual([]);
    expect(fuelAtlasPlan(["2027_0api"])).toEqual({latest:[],previous:[]});
    expect(needsPreviousFuelAtlas([], ["2026_daily"])).toBe(true);
    expect(needsPreviousFuelAtlas(["2027-03-01"], ["2024_4"])).toBe(false);
  });
  it("loads the previous year only when needed and preserves latest measurements if it fails", async () => {
    const read = vi.fn(async (file: string): Promise<Record<string, number>> => {
      if (file === "2027_daily") return { "2027-01-01": 3 };
      if (file === "2026_daily") return { "2026-12-30": 2 };
      throw Error("not available");
    });
    const good = await loadFuelAtlasDays(["2026_daily","2027_daily"], read);
    expect([...good.days]).toEqual([["2026-12-30",2],["2027-01-01",3]]);
    expect(good.priorUnavailable).toBe(false);
    read.mockClear();
    const december = await loadFuelAtlasDays(["2025_4","2026_daily"], read);
    expect(read).toHaveBeenCalledTimes(1);
    expect([...december.days]).toEqual([["2026-12-30",2]]);
    read.mockClear();
    const partial = await loadFuelAtlasDays(["2026_4","2027_daily"], read);
    expect([...partial.days]).toEqual([["2027-01-01",3]]);
    expect(partial.priorUnavailable).toBe(true);
    const partlyRead = await loadFuelAtlasDays(["2026_4", "2026_daily", "2027_daily"], read);
    expect([...partlyRead.days]).toEqual([["2026-12-30",2],["2027-01-01",3]]);
    expect(partlyRead.priorUnavailable).toBe(true);
  });

  it("keeps daily precedence for overlapping ordinary archives", async () => {
    const read = async (file: string) => ({ "2026-12-30": file === "2026_daily" ? 2 : 1 });
    const loaded = await loadFuelAtlasDays(["2026_daily", "2026_0"], read);
    expect([...loaded.days]).toEqual([["2026-12-30",2]]);
    expect(loaded.priorUnavailable).toBe(false);
  });
  it("keeps both visible captions under the 20-word limit and preserves the partial warning", () => {
    for (const partial of [false, true]) {
      const note = fuelAtlasNote(partial);
      expect(note.trim().split(/\s+/).length).toBeLessThanOrEqual(20);
    }
    expect(fuelAtlasNote(true)).toContain("Ultimi 12 mesi dall’ultima rilevazione");
    expect(fuelAtlasNote(false)).toContain("Ultimi 12 mesi dall’ultima rilevazione");
    expect(fuelAtlasNote(true)).toContain("Archivio precedente parzialmente indisponibile");
    expect(fuelAtlasNote(true)).toContain("visibili solo dati acquisiti");
    expect(fuelAtlasNote(false)).not.toContain("indisponibile");
  });
});
