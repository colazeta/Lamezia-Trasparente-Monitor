import { dots, index, roadName, sheets } from "./microModel";
import { title } from "./model";

type Hit = { id: string; hint: string; road: boolean };
const normal = (s: string) =>
  s
    .normalize("NFD")
    .toUpperCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Z0-9]+/g, " ")
    .trim();
const compact = (s: string) => normal(s).replaceAll(" ", "");

const place = (zone: string) => title(zone).replace(/^Localita’ /, "Località ");

// parts is ordered by decreasing area. The label is for orientation only.
export function sheetPlace(id: string): string {
  const part = sheets[id]?.parts?.[0];
  return part ? place(part.zone) : "";
}

// In Lamezia these lower bounds for metres per degree slightly enlarge the
// exclusion margin. A 50 m cell has a half-diagonal of about 35.4 m.
const dx = 86000,
  dy = 110800,
  margin = 38;
function polygons() {
  return index.fogli.flatMap((id) => {
    const g = sheets[id].geometry;
    return (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map(
      (rings: number[][][]) => {
        const xs = rings[0].map((p) => p[0]),
          ys = rings[0].map((p) => p[1]);
        return {
          id,
          rings,
          left: Math.min(...xs) - margin / dx,
          right: Math.max(...xs) + margin / dx,
          bottom: Math.min(...ys) - margin / dy,
          top: Math.max(...ys) + margin / dy,
        };
      },
    );
  });
}

// Test all rings by parity. Reject boundary cells, even by a hole or another
// sheet, and reject overlapping interiors before adding any street hint.
function locate(x: number, y: number, shapes: ReturnType<typeof polygons>) {
  let found: string | undefined;
  for (const shape of shapes) {
    const { left, right, bottom, top } = shape;
    if (x < left || x > right || y < bottom || y > top) continue;
    let inside = false;
    for (const ring of shape.rings) {
      for (let i = 1; i < ring.length; i++) {
        const ax = ring[i - 1][0],
          ay = ring[i - 1][1],
          bx = ring[i][0],
          by = ring[i][1];
        if (ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay))
          inside = !inside;
        const u = (bx - ax) * dx,
          v = (by - ay) * dy,
          a = (x - ax) * dx,
          b = (y - ay) * dy;
        const len2 = u * u + v * v;
        const t = len2 ? Math.max(0, Math.min(1, (a * u + b * v) / len2)) : 0;
        if ((a - t * u) ** 2 + (b - t * v) ** 2 <= margin ** 2) return;
      }
    }
    if (!inside) continue;
    if (found) return;
    found = shape.id;
  }
  return found;
}

// A code lookup never needs spatial indexing. Cache only the street names
// touched by a text search, so the first keystroke needn't join every cell.
let shapes: ReturnType<typeof polygons> | undefined;
const located = new Map<string, Set<string>>();
function streetSheets(name: string) {
  const cached = located.get(name);
  if (cached) return cached;
  const ids = new Set<string>();
  shapes ??= polygons();
  for (const [x, y, n] of dots[name]) {
    if (n < 3) continue;
    const id = locate(x, y, shapes);
    if (id) ids.add(id);
  }
  located.set(name, ids);
  return ids;
}

export function findSheets(query: string): Hit[] {
  const q = normal(query).replace(/^FOGLIO( |$)/, "");
  const code = compact(q);
  if (!code || /^(?:[ABC]?\d+[A-Z]*|[ABC]|M2[A-Z0-9]*)$/.test(code)) {
    const hits: Hit[] = [],
      prefixes: Hit[] = [];
    for (const id of index.fogli) {
      const tag = compact(id),
        number = tag.slice(1),
        national = sheets[id].nationalId;
      const row = { id, hint: sheetPlace(id), road: false };
      if (!code || [tag, number, national].includes(code)) hits.push(row);
      else if ([tag, number, national].some((x) => x.startsWith(code)))
        prefixes.push(row);
    }
    return hits.concat(prefixes);
  }

  const terms = q.split(" ");
  function score(hint: string) {
    const name = compact(hint);
    if (!terms.every((t) => name.includes(t))) return Infinity;
    if (name === code || name.replace(/^CENTRO(STORICO)?DI/, "") === code)
      return 0;
    return name.startsWith(code) ? 1 : 2;
  }
  const hits = new Map<string, { hit: Hit; rank: number }>();
  function consider(id: string, hint: string, road: boolean, rank: number) {
    if (rank < (hits.get(id)?.rank ?? Infinity))
      hits.set(id, { hit: { id, hint, road }, rank });
  }
  for (const id of index.fogli) {
    for (const { zone, area } of sheets[id].parts) {
      if (area <= 0) continue;
      const hint = place(zone);
      consider(id, hint, false, score(hint) + (100 - area) / 100);
    }
  }
  for (const name of Object.keys(dots)) {
    const rank = score(name);
    if (!Number.isFinite(rank)) continue;
    for (const id of streetSheets(name))
      consider(id, roadName(name), true, rank);
  }
  return index.fogli
    .flatMap((id) => hits.get(id) ?? [])
    .sort((a, b) => a.rank - b.rank)
    .map((r) => r.hit);
}
