import { describe, it, expect } from "vitest";
import {
  asIndex,
  defaults,
  quote,
  last,
  stats,
  median,
  times,
  geometry,
  G,
  V,
  groups,
  M,
  zones,
  yieldPct,
} from "./model";
import { cluster } from "./cluster";

const t = times.indexOf("20261"),
  start = times.indexOf("20211");
const ids = zones(t, true);
describe("Quotazioni di Lamezia", () => {
  it("preserves the source intervals of 2026 S1 and gaps", () => {
    const at = { ...defaults, fixed: false };
    expect(quote("B6", t, at)).toMatchObject({
      lo: 890,
      mid: 1020,
      hi: 1150,
      basis: "L",
      estimated: false,
    });
    expect(quote("B5", t, at)?.mid).toBe(630);
    expect(quote("E25", t, at)).toBeNull();
    expect(quote("B6", times.indexOf("20141"), defaults)).toBeNull();
    expect(quote("B1", 0, at)?.mid).toBe(1530);
    expect(quote("B1", 0, defaults)).toBeNull();
    expect(asIndex([12, null, 24], 0)).toEqual([100, null, 200]);
    expect(asIndex([12, null, 24], 1)).toEqual([null, null, null]);
    expect(V.ntn.M208[V.years.indexOf(2025)]).toBe(488.08);
  });
  it("never pairs gross selling prices with net monthly rents", () => {
    const rent = { ...defaults, metric: "rent" as const };
    expect(yieldPct(quote("E7", t, defaults), quote("E7", t, rent))).toBeNull();
    expect(
      yieldPct(quote("B6", t, defaults), quote("B6", t, rent)),
    ).toBeCloseTo(6.17647);
    expect(quote("R2", t, rent)).toBeNull();
  });
  it("decodes valid closed web rings in the municipality and respects exclusions", () => {
    for (const key of Object.keys(G.geometries)) {
      for (const poly of geometry(key).coordinates)
        for (const ring of poly) {
          if (
            ring.length < 4 ||
            ring.some(([x, y]) => !(x > 16 && x < 16.6 && y > 38.7 && y < 39.2))
          )
            throw Error(key);
          expect(ring[0]).toEqual(ring.at(-1));
        }
    }
    expect(G.shapes[G.index["20182"]].R1).toBeUndefined();
    expect(G.shapes[G.index["20142"]].E6).toBeUndefined();
    expect(G.shapes[G.index["20261"]].B6).toBeTruthy();
  });
  it("records unambiguous fractions only and checks the panel at both thresholds", () => {
    for (const old of Object.values(G.weights))
      for (const parts of Object.values(old)) {
        expect(parts.reduce((n, [, w]) => n + w, 0)).toBeLessThanOrEqual(
          1.00001,
        );
      }
    if (t !== last) return;
    for (const [tolerance, n, real] of [
      [0.95, 26, -13.39],
      [0.99, 20, -13.25],
    ]) {
      const changes = ids.flatMap(
        (id) =>
          stats(id, t, start, { ...defaults, real: true, tolerance }).change ??
          [],
      );
      expect(changes).toHaveLength(n);
      expect(median(changes)).toBeCloseTo(real, 1);
    }
    const lines = ids.map((id) => ({
      id,
      values: stats(id, t, start, defaults)
        .seq.slice(start, t + 1)
        .map((v) => v?.mid ?? NaN),
    }));
    const result = cluster(lines, 3);
    expect(result.base.map((g) => g.ids.length)).toEqual([6, 17, 2]);
    expect(result.ari).toBeCloseTo(1);
  });
  it("keeps a unique record per type, condition and zone and no missing value becomes zero", () => {
    const original = times.flatMap((p) =>
      groups.flatMap((k) => Object.values(M.raw[p][k] ?? {})),
    );
    expect(original.length).toBeGreaterThanOrEqual(2968);
    expect(
      original.every(
        (a) => a[0] != null && a[1] != null && a[1] >= a[0] && a[0] > 0,
      ),
    ).toBe(true);
    expect(original.filter((a) => a[3] !== null).length).toBeGreaterThanOrEqual(
      2928,
    );
  });
});
