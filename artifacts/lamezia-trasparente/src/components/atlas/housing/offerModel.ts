import raw from "@/data/casa/offerte.json?raw";
import { median, ratio, type Measure } from "./model";

export const services = {
  bus: "Fermata bus",
  school: "Scuola",
  pharmacy: "Farmacia",
  station: "Stazione",
  hospital: "Ospedale",
  sport: "Impianto sportivo",
  townhall: "Municipio",
};
export type Service = keyof typeof services;
export type Point = [number, number];
type Proximity = { min: number; max: number; name: string; points: Point[] };
type Street = {
  zones: string[];
  cells: Point[];
  accesses: number;
  covered: number;
  nearby: Partial<Record<Service, Proximity>>;
};
export type Observation = {
  id: string;
  source: string;
  ref: string;
  url: string;
  date: string;
  market: Measure;
  street: string;
  price: number;
  area: number;
  commercial: number | null;
  basis?: "abitazione" | "calpestabile" | "dichiarata";
  priceReview?: boolean;
  rooms: number | null;
  floor: number;
  condition: string | null;
  extra: string | null;
};
export const archive: {
  observations: Observation[];
  streets: Record<string, Street>;
  geography: string;
  streetsDate: string;
  pharmacyDate: string;
  pharmacyTotal: number;
  counts: Record<Service, number>;
} = JSON.parse(raw);
export const months = [
  ...new Set(archive.observations.map((r) => r.date.slice(0, 7))),
]
  .sort()
  .reverse();
export const perMetre = (r: Observation) =>
  r.commercial && !r.priceReview ? r.price / r.commercial : null;
export const mapped = (r: Observation) =>
  archive.streets[r.street].cells.length > 0;
export const zonesOf = (r: Observation) => archive.streets[r.street].zones;
export const zoneOf = (r: Observation) =>
  zonesOf(r).length === 1 ? zonesOf(r)[0] : "other";

export function snapshot(rows: Observation[], month: string, market: Measure) {
  const latest = new Map<string, Observation>();
  for (const r of rows) {
    if (r.market !== market || r.date.slice(0, 7) !== month) continue;
    if ((latest.get(r.id)?.date ?? "") < r.date) latest.set(r.id, r);
  }
  return [...latest.values()].sort(
    (a, b) =>
      Number(mapped(b)) - Number(mapped(a)) ||
      a.street.localeCompare(b.street, "it") ||
      a.price - b.price,
  );
}

export const previousMonth = (month: string) => {
  const date = new Date(month + "-01T00:00:00Z");
  date.setUTCMonth(date.getUTCMonth() - 1);
  return date.toISOString().slice(0, 7);
};
export const minimum = 5;
export function analyse(current: Observation[], before: Observation[]) {
  const valid = current.filter((row) => perMetre(row) !== null);
  const sources = [...new Set(valid.map((row) => row.source))];
  const old = before.filter((row) => perMetre(row) !== null);
  const prior = new Map(old.map((r) => [r.id, r]));
  const pairs = valid.flatMap((r) => {
    const p = prior.get(r.id);
    return p &&
      p.market === r.market &&
      p.commercial === r.commercial &&
      p.area === r.area &&
      (p.basis ?? "abitazione") === (r.basis ?? "abitazione") &&
      p.condition === r.condition &&
      p.extra === r.extra
      ? [100 * (r.price / p.price - 1)]
      : [];
  });
  const centre = (rows: Observation[]) =>
    rows.length >= minimum ? median(rows.map((r) => perMetre(r)!)) : null;
  return {
    n: valid.length,
    sources,
    median: centre(valid),
    previous: old.length,
    change: ratio(centre(valid), centre(old)),
    paired: pairs.length,
    revision: pairs.length >= minimum ? median(pairs) : null,
    cuts: pairs.filter((x) => x < 0).length,
    entrants: valid.filter((r) => !prior.has(r.id)).length,
  };
}

// A difference in the denominator can be demonstrated even with one snapshot.
export function areaExample(rows: Observation[]) {
  const seen = new Map<string, Observation>();
  for (const r of rows) {
    if (
      perMetre(r) === null ||
      (r.basis ?? "abitazione") !== "abitazione" ||
      zoneOf(r) === "other"
    )
      continue;
    const k = [zoneOf(r), r.market, r.area, r.price].join("/");
    const first = seen.get(k);
    if (first && first.street !== r.street && first.commercial !== r.commercial)
      return [first, r];
    seen.set(k, r);
  }
  return null;
}

export function distanceLabel(p: Proximity) {
  // Outward rounding avoids implying precise distances from a dwelling.
  const lo = Math.floor(p.min / 50) * 50,
    hi = Math.ceil(p.max / 50) * 50;
  if (!lo) return "entro " + hi + " m";
  return (lo === hi ? "≈ " + lo : lo + "–" + hi) + " m";
}
export const closeTo = (r: Observation, key: Service | "") =>
  !key || (archive.streets[r.street].nearby[key]?.max ?? Infinity) <= 500;

// Compare like-for-like groups, never pool unrelated zones to cross the threshold.
export function serviceComparison(
  rows: Observation[],
  selected: Observation,
  key: Service,
) {
  const z = zoneOf(selected);
  if (
    z === "other" ||
    !selected.condition ||
    !selected.extra ||
    perMetre(selected) === null ||
    selected.basis === "dichiarata"
  )
    return null;
  const near: number[] = [],
    far: number[] = [];
  for (const row of rows) {
    if (
      row.market !== selected.market ||
      row.date.slice(0, 7) !== selected.date.slice(0, 7) ||
      zoneOf(row) !== z ||
      row.condition !== selected.condition ||
      row.extra !== selected.extra ||
      (row.basis ?? "abitazione") !== (selected.basis ?? "abitazione") ||
      Math.abs(row.area - selected.area) * 10 > selected.area
    )
      continue;
    const street = archive.streets[row.street];
    const d = street.nearby[key],
      price = perMetre(row);
    if (!d || price === null || street.covered < 0.7 * street.accesses)
      continue;
    if (d.max <= 500) near.push(price);
    else if (d.min > 500) far.push(price);
  }
  if (Math.min(near.length, far.length) < minimum) return null;
  return {
    near: median(near)!,
    far: median(far)!,
    nNear: near.length,
    nFar: far.length,
  };
}
