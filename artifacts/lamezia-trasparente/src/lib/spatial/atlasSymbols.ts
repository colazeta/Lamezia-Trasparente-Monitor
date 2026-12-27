import type {
  AtlanteGeometry,
  AtlantePosition,
} from "@/data/atlanteTerritoriale";

export function symbolRadius(value: number | null, max: number): number {
  if (
    value === null ||
    !Number.isFinite(value) ||
    !Number.isFinite(max) ||
    value <= 0 ||
    max <= 0
  )
    return 0;
  return 15 * Math.sqrt(Math.min(1, value / max));
}

// Scan strictly between vertex latitudes so no horizontal edge or vertex
// contributes an ambiguous intersection. Even–odd pairs also exclude holes.
function widestSpan(rings: AtlantePosition[][], y: number) {
  const crossings: number[] = [];
  for (const ring of rings) {
    for (let i = 1; i < ring.length; i++) {
      const [x0, y0] = ring[i - 1];
      const [x1, y1] = ring[i];
      if (y0 > y !== y1 > y) {
        crossings.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
      }
    }
  }
  crossings.sort((a, b) => a - b);
  let width = 0;
  let x = 0;
  for (let i = 1; i < crossings.length; i += 2) {
    const left = crossings[i - 1];
    const right = crossings[i];
    const middle = (left + right) / 2;
    if (right - left > width && left < middle && middle < right) {
      width = right - left;
      x = middle;
    }
  }
  return { x, width };
}

/** Interior anchor for a section symbol in GeoJSON order. Not an address. */
export function symbolPosition(
  geometry: AtlanteGeometry | null,
): [number, number] | null {
  if (!geometry) return null;
  const polygons =
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  let best: [number, number] | null = null;
  let width = 0;
  for (const rings of polygons) {
    if (
      !rings.length ||
      rings.some(
        (ring) =>
          ring.length < 4 ||
          ring[0][0] !== ring[ring.length - 1][0] ||
          ring[0][1] !== ring[ring.length - 1][1],
      )
    )
      continue;
    const levels = new Set<number>();
    for (const ring of rings) for (const [, y] of ring) levels.add(y);
    const sorted = [...levels].sort((a, b) => a - b);
    if (sorted.length < 2) continue;
    const min = sorted[0];
    const range = sorted[sorted.length - 1] - min;
    // Include a fallback midway across the widest vertex-free gap, even if
    // all nine regular scanlines happen to pass through vertices.
    let gap = 0;
    let fallback = min;
    for (let i = 1; i < sorted.length; i++) {
      const delta = sorted[i] - sorted[i - 1];
      if (delta > gap) {
        gap = delta;
        fallback = sorted[i - 1] + delta / 2;
      }
    }
    const scans = [5, 4, 6, 3, 7, 2, 8, 1, 9].map(
      (n) => min + (range * n) / 10,
    );
    for (const y of [...scans, fallback]) {
      if (levels.has(y)) continue;
      const span = widestSpan(rings, y);
      if (span.width > width) {
        best = [span.x, y];
        width = span.width;
      }
    }
  }
  return best;
}
