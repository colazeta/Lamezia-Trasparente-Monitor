import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import directory from "@/data/atlas-places.json";

const places: Record<string, string> = directory.places;
const file = resolve(
  process.cwd(),
  "../../data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
);

describe("Località ISTAT 2021", () => {
  it("keeps the official codes and names distinct even when searched without accents", () => {
    const keys = Object.keys(places);
    expect(keys).toHaveLength(69);
    expect(keys.every((id) => /^079160[123][0-9]{4}$/.test(id))).toBe(true);
    expect(places["07916010008"]).toBe("Nicastro-Sambiase");
    expect(places["07916010011"]).toBe("Santa Eufemia Lamezia");
    expect(places["07916010009"]).toBe("San Minà");
    const names = Object.values(places).map((name) =>
      name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]/g, ""),
    );
    expect(new Set(names).size).toBe(69);
    expect(directory.ambiguousNames).toBe(0);
  });

  it("links 218 real sections by ID and assigns no place name to case sparse", () => {
    const { features } = JSON.parse(readFileSync(file, "utf8"));
    const linked = new Set<string>();
    const totals = [0, 0, 0, 0];
    expect(features).toHaveLength(317);
    for (const feature of features) {
      const { loc21_id: id, tipo_loc: kind } = feature.properties.istat_location_2021;
      expect(id).toMatch(/^079160[1234][0-9]{4}$/);
      expect(kind).toBe(Number(id[6]));
      totals[kind - 1]++;
      if (kind === 4) {
        expect(places[id]).toBeUndefined();
      } else {
        expect(places[id]).toBeTruthy();
        linked.add(id);
      }
    }
    expect(totals).toEqual([146, 52, 20, 99]);
    expect(linked).toEqual(new Set(Object.keys(places)));
    expect(directory.namedSections).toBe(218);
    expect(directory.unnamedSections).toBe(99);
  });
});
