import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type {
  AtlanteFeatureCollection,
  AtlanteGeometry,
  AtlantePosition,
} from "@/data/atlanteTerritoriale";
import { symbolPosition, symbolRadius } from "./atlasSymbols";

// Independent winding-number check using directed edges, rejecting boundary points.
function inRing([x, y]: [number, number], ring: AtlantePosition[]) {
  let winding = 0;
  for (let i = 1; i < ring.length; i++) {
    const [x0, y0] = ring[i - 1];
    const [x1, y1] = ring[i];
    const cross = (x1 - x0) * (y - y0) - (x - x0) * (y1 - y0);
    if (cross === 0 && (x - x0) * (x - x1) <= 0 && (y - y0) * (y - y1) <= 0)
      return "edge";
    if (y0 <= y && y1 > y && cross > 0) winding++;
    if (y1 <= y && y0 > y && cross < 0) winding--;
  }
  return winding === 0 ? "outside" : "inside";
}

function strictlyInside(geometry: AtlanteGeometry) {
  const point = symbolPosition(geometry);
  if (!point) return false;
  const polygons =
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons.some(
    ([outer, ...holes]) =>
      inRing(point, outer) === "inside" &&
      holes.every((hole) => inRing(point, hole) === "outside"),
  );
}

describe("Simboli proporzionali per sezione", () => {
  it("scala l’area in proporzione al conteggio osservato", () => {
    expect(symbolRadius(100, 100)).toBe(15);
    expect(symbolRadius(25, 100)).toBe(7.5);
    expect(symbolRadius(101, 100)).toBe(15);
    for (const n of [null, 0, -1, Infinity, NaN])
      expect(symbolRadius(n, 100)).toBe(0);
    for (const max of [0, -1, Infinity, NaN])
      expect(symbolRadius(1, max)).toBe(0);
  });

  it("evita rientranze e fori, anche con lo stesso orientamento del bordo", () => {
    expect(
      strictlyInside({
        type: "Polygon",
        coordinates: [
          [
            [0, 0],
            [6, 0],
            [6, 6],
            [5, 6],
            [5, 1],
            [1, 1],
            [1, 6],
            [0, 6],
            [0, 0],
          ],
        ],
      }),
    ).toBe(true);
    expect(
      strictlyInside({
        type: "Polygon",
        coordinates: [
          [
            [0, 0],
            [10, 0],
            [10, 10],
            [0, 10],
            [0, 0],
          ],
          [
            [0.1, 0.1],
            [9.9, 0.1],
            [9.9, 9.9],
            [0.1, 9.9],
            [0.1, 0.1],
          ],
        ],
      }),
    ).toBe(true);
  });

  it("sceglie uno spazio interno ampio fra componenti separate", () => {
    const geometry: AtlanteGeometry = {
      type: "MultiPolygon",
      coordinates: [
        [
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
            [0, 0],
          ],
        ],
        [
          [
            [10, 0],
            [14, 0],
            [14, 2],
            [10, 2],
            [10, 0],
          ],
        ],
      ],
    };
    expect(strictlyInside(geometry)).toBe(true);
    expect(symbolPosition(geometry)?.[0]).toBe(12);
  });

  it("trova un intervallo libero quando tutte le linee regolari attraversano vertici", () => {
    const side: AtlantePosition[] = Array.from({ length: 11 }, (_, i) => [
      1,
      i,
    ]);
    expect(
      strictlyInside({
        type: "Polygon",
        coordinates: [[[0, 0], ...side, [0, 10], [0, 0]]],
      }),
    ).toBe(true);
    expect(symbolPosition(null)).toBeNull();
    expect(
      symbolPosition({
        type: "Polygon",
        coordinates: [
          [
            [0, 0],
            [1, 0],
            [2, 0],
            [0, 0],
          ],
        ],
      }),
    ).toBeNull();
  });

  it("verifica un punto strettamente interno per ognuna delle 317 sezioni reali", () => {
    const path = resolve(
      import.meta.dirname,
      "../../../../../data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
    );
    const { features }: AtlanteFeatureCollection = JSON.parse(
      readFileSync(path, "utf8"),
    );
    expect(features).toHaveLength(317);
    expect(
      features
        .filter((f) => !f.geometry || !strictlyInside(f.geometry))
        .map((f) => f.properties?.sezione_censimento_id),
    ).toEqual([]);
  });
});
