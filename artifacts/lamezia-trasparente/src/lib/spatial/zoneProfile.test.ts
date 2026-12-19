import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getSectionId, type AtlanteFeature } from "@/data/atlanteTerritoriale";
import { nearby, zoneContext } from "../../../scripts/zone-context";
import {
  accessRows,
  attention,
  censusTotals,
  nearbyRoads,
  validContext,
  type Context,
} from "./zoneProfile";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const features: AtlanteFeature[] = read(
  "../../data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
).features;
const data = zoneContext(
  read("public/ciclabilita/accesso.json").sections,
  read("public/ciclabilita/confronto.json").segments,
);
describe("Profilo della zona", () => {
  it("joins the released section identifiers and reproduces the citywide bike scenario", () => {
    expect(validContext(data)).toBe(true);
    expect(Object.keys(data.sections).sort()).toEqual(
      features.map(getSectionId).sort(),
    );
    expect(censusTotals(features, "popolazione-residente")).toEqual({
      count: 246,
      total: 67240,
    });
    expect(
      accessRows(features, data).map((r) => [r.key, r.residents, r.served]),
    ).toEqual([
      ["school", 66354, 59657],
      ["station", 66354, 53995],
      ["sport", 66354, 57507],
      ["hospital", 66354, 26728],
      ["townhall", 66354, 40094],
    ]);
    expect(data.aci?.reduce((sum, r) => sum + r.count, 0)).toBe(70);
    expect(data.news?.reduce((sum, r) => sum + r.count, 0)).toBe(95);
    expect(JSON.stringify(data).length).toBeLessThan(80000);
  });
  it("keeps missing values separate from zero and uses only matched pairs for changes", () => {
    const [first, second, third] = features
      .slice(0, 3)
      .map((f) => structuredClone(f));
    first.properties!.indicators_istat_2023 = { p1: 0 };
    first.properties!.indicators_istat_2021 = { pop21: 8 };
    second.properties!.matched_istat_2023_variables = false;
    third.properties!.matched_istat_2021_variables = false;
    expect(censusTotals([first, second], "popolazione-residente")).toEqual({
      count: 1,
      total: 0,
    });
    expect(censusTotals([second], "popolazione-residente").total).toBe(null);
    expect(
      censusTotals([first, second, third], "variazione-residenti"),
    ).toEqual({ count: 1, total: -8 });
  });
  it("includes the 900th second, excludes missing routes and weights by population", () => {
    const sample = structuredClone(data);
    const rows = structuredClone(features.slice(0, 4));
    rows.forEach((f, i) => {
      f.properties!.indicators_istat_2023 = { p1: [8, 2, 100, null][i] };
      sample.sections[getSectionId(f)].times.school = [900, 901, null, 50][i];
    });
    expect(accessRows(rows, sample)[0]).toMatchObject({
      observed: 3,
      residents: 10,
      served: 8,
    });
    expect(accessRows([rows[1]], sample)[0].seconds).toBe(901);
  });
  it("measures to the closest point of an edge, counts a shared road once and rejects dangling indices", () => {
    expect(
      nearby([39, 16], {
        lines: [
          [
            [39, 15.9],
            [39, 16.1],
          ],
        ],
      }),
    ).toBe(true);
    expect(nearby([39, 16], { lines: [], point: [39.005, 16] })).toBe(false);
    expect(nearby([39, 16], { lines: [], point: [39.004, 16] })).toBe(true);
    const subset: Context = structuredClone(data);
    const rows = features.slice(0, 2);
    for (const f of rows) subset.sections[getSectionId(f)].news = [0];
    expect(nearbyRoads(rows, subset, "news")).toEqual([data.news![0]]);
    subset.news = null;
    expect(nearbyRoads(rows, subset, "news")).toBeNull();
    expect(validContext(subset)).toBe(false);
  });
  it("keeps wider references out of sections, deduplicates acts and excludes unrelated mentions", () => {
    const act = { id: "a", kind: "atto" } as const;
    const groups = new Map([
      ["loc:1", { records: [act, { id: "p", kind: "proposta" as const }] }],
      ["sez:2", { records: [act, { id: "s", kind: "segnalazione" as const }] }],
    ]);
    expect(attention(groups, ["sez:2"])).toEqual({
      acts: 1,
      proposals: 0,
      projects: 0,
    });
    expect(attention(groups, ["loc:1", "sez:2"])).toEqual({
      acts: 1,
      proposals: 1,
      projects: 0,
    });
  });
});
