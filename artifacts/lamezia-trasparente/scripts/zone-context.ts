// Build only. The territorial explorer needs neither the bike graph nor the press archive.
import {
  areas,
  asOf,
  canMap,
  locations,
  reports,
  sources,
} from "../src/components/atlas/roads/model";
import type { Context, Times } from "../src/lib/spatial/zoneProfile";

interface Geometry {
  lines: number[][][];
  point?: number[];
}
type Origin = { id: string; point: number[]; times: Times };
type Segment = Geometry & { road: string; km: number; counts: number[][] };

// Local approximation in metres. Test the closest point on every edge, not just vertices.
export function nearby([lat, lon]: number[], shape: Geometry) {
  const scale = 111195,
    east = scale * Math.cos((lat * Math.PI) / 180);
  function close([y, x]: number[], [v, u]: number[]) {
    const a = (x - lon) * east,
      b = (y - lat) * scale,
      dx = (u - x) * east,
      dy = (v - y) * scale;
    const length2 = dx * dx + dy * dy;
    const t = length2
      ? Math.min(1, Math.max(0, -(a * dx + b * dy) / length2))
      : 0;
    return Math.hypot(a + t * dx, b + t * dy) <= 500;
  }
  return (
    (shape.point?.length === 2 && close(shape.point, shape.point)) ||
    shape.lines.some((line) => line.some((p, i) => close(p, line[i + 1] ?? p)))
  );
}

export function zoneContext(origins: Origin[], segments: Segment[]): Context {
  const roads = canMap(sources.aci) ? segments : null;
  const streets = canMap(sources.news)
    ? areas(reports).filter((r) => locations.has(r.place))
    : null;
  return {
    asOf,
    aci:
      roads?.map((s) => ({
        place: s.road + " · km " + s.km + "–" + (s.km + 1),
        count: s.counts.reduce((n, row) => n + row[0], 0),
      })) ?? null,
    news: streets?.map(({ place, count }) => ({ place, count })) ?? null,
    sections: Object.fromEntries(
      origins.map(({ id, point, times }) => [
        id,
        {
          times,
          aci:
            roads?.flatMap((road, i) => (nearby(point, road) ? [i] : [])) ?? [],
          news:
            streets?.flatMap((r, i) =>
              nearby(point, locations.get(r.place)!) ? [i] : [],
            ) ?? [],
        },
      ]),
    ),
  };
}
