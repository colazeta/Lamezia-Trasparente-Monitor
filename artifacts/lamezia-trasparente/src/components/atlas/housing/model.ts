import market from "@/data/casa/market.json?raw";
import spatial from "@/data/casa/geo.json?raw";
import ctx from "@/data/casa/context.json?raw";
import census from "@/data/casa/incroci.json?raw";
import trades from "@/data/casa/volumi.json?raw";
import listings from "@/data/casa/annunci.json";

type Dict<T> = Record<string, T>;
export type Measure = "sale" | "rent";
type Bounds = [
  number | null,
  number | null,
  string,
  number | null,
  number | null,
  string,
];
export type Value = {
  lo: number;
  hi: number;
  mid: number;
  basis: string;
  estimated: boolean;
  coverage: number;
  parts: [string, number][];
};
export type Settings = {
  kind: string;
  fixed: boolean;
  real: boolean;
  metric: Measure;
  tolerance: number;
};
export const M: {
  periods: string[];
  raw: Dict<Dict<Dict<Bounds>>>;
  names: Dict<Dict<string>>;
  links: Dict<Dict<string>>;
  cities: Dict<string>;
  bench: Dict<Dict<Dict<Dict<[number, number]>>>>;
} = JSON.parse(market);
export const G: {
  index: Dict<string>;
  weights: Dict<Dict<[string, number][]>>;
  shapes: Dict<Dict<string>>;
  geometries: Dict<string[][]>;
} = JSON.parse(spatial);
export const C: {
  foi: Dict<number>;
  income: Dict<Dict<number>>;
  ipabSem: Dict<number>;
  ipab: Dict<number>;
  ipabSud: Dict<number>;
  taeg: Dict<number>;
} = JSON.parse(ctx);
export type Local = {
  airportKm: number | null;
  stationKm: number | null;
  homesChangePct: number | null;
  unoccupiedDeltaPp: number | null;
  population: number | null;
  households: number | null;
  homes: number | null;
  unoccupied: number | null;
  unoccupiedPct: number | null;
  over65Pct: number | null;
  popChangePct: number | null;
  areaCoveragePct: number | null;
  splitPct: number | null;
  sensitivityPct: number | null;
  schools: number | null;
  pharmacies: number | null;
  section: string | null;
};
export const I: { zones: Dict<Local>; municipal: Dict<number | string> } =
  JSON.parse(census);
export const V: {
  years: number[];
  ntn: Dict<number[]>;
  imi: Dict<Dict<number>>;
  events: {
    date: string;
    area: string;
    detail: string;
    title: string;
    url: string;
  }[];
  stock: Dict<Dict<{ total: number; occupied: number; unoccupied: number }>>;
  sources: { title: string; url: string }[];
} = JSON.parse(trades);
export const ads = listings.rows;
export const times = M.periods,
  last = times.length - 1,
  origin = times.findIndex((p) => G.index[p]);
export const groups = Array.from(
  new Set(times.flatMap((p) => Object.keys(M.raw[p]))),
);
export const defaults: Settings = {
  kind: "Abitazioni civili|NORMALE",
  fixed: true,
  real: false,
  metric: "sale",
  tolerance: 0.95,
};
export const year = (i: number) => times[i]?.slice(0, 4);
export const stamp = (i: number) => year(i) + "-S" + times[i]?.slice(-1);
export const label = (i: number) =>
  times[i] ? year(i) + " · " + times[i].slice(-1) + "° sem." : "—";
export const short = (i: number) =>
  times[i] ? year(i) + " S" + times[i].slice(-1) : "—";
export const fmt = (n: number | null | undefined, d = 0) =>
  n == null || !Number.isFinite(n)
    ? "—"
    : n.toLocaleString("it-IT", { maximumFractionDigits: d });
export const pct = (n: number | null) =>
  n == null ? "—" : (n > 0 ? "+" : "") + fmt(n, 1) + "%";
export const ratio = (
  n: number | null | undefined,
  b: number | null | undefined,
) =>
  n != null && b ? (Math.abs(n - b) < 1e-10 ? 0 : 100 * (n / b - 1)) : null;
export const unit = (m: Measure) => (m === "sale" ? "€/m²" : "€/m² al mese");
export const basis = (v?: string) =>
  v === "L" ? "lorda" : v === "N" ? "netta" : "—";
export const places: Dict<string> = {
  B5: "Centro storico di Nicastro",
  B6: "Centro di Nicastro",
  C4: "Nicastro alta",
  C5: "Bella · Madonna della Spina",
  C6: "Nicastro ovest · Stadio e ospedale",
  C7: "Nicastro sud · Via dei Bizantini",
  D18: "Via del Progresso est",
  D19: "Nicastro sud · Via Perugini",
  D20: "Nicastro e Sambiase · Savutano",
  D21: "Nicastro e Sambiase · Via Marconi",
  D22: "Sambiase · Via delle Terme",
  D23: "Centro di Sambiase",
  E21: "Sant’Eufemia",
  E25: "Area aeroportuale",
  E26: "Lungomare",
  E27: "Terme di Caronte · Bagni",
  E28: "Via del Progresso sud",
  E29: "Nicastro e Sambiase sud",
  E9: "Magolà",
  R2: "Zona rurale",
};
export const title = (z: string, i = last) =>
  (G.index[times[i]] && i >= times.indexOf("20242") && places[z]) ||
  (M.names[times[i]]?.[z] || z)
    .toLowerCase()
    .replace(/\x60/g, "’")
    .replace(/^[a-z]|\b(?!di\b|da\b|a\b|e\b|via\b|del\b|della\b)[a-z]/g, (x) =>
      x.toUpperCase(),
    )
    .replace(/\?/g, "");
export const zones = (i: number, fixed: boolean) =>
  Object.keys({
    ...M.names[times[fixed ? last : i]],
    ...G.shapes[G.index[times[fixed ? last : i]]],
  }).sort((a, b) => a.localeCompare(b, "it", { numeric: true }));
export function median(values: number[]) {
  if (!values.length) return null;
  const s = values.slice().sort((a, b) => a - b);
  return (s[Math.floor(s.length / 2)] + s[Math.floor((s.length - 1) / 2)]) / 2;
}
export function money(i: number, real: boolean) {
  return real ? 100 / C.foi[stamp(i)] : 1;
}
export function quote(z: string, i: number, s: Settings): Value | null {
  const p = times[i];
  if (!p || !Number.isFinite(money(i, s.real))) return null;
  const data = M.raw[p]?.[s.kind],
    key = G.index[p];
  if (!data || (s.fixed && z === "E25")) return null;
  const j = s.metric === "sale" ? 0 : 3;
  const direct = !s.fixed || i === last;
  const parts: [string, number][] = direct
    ? [[z, 1]]
    : (G.weights[key]?.[z] ?? []);
  const bins: Dict<Value> = {};
  for (const [code, w] of parts) {
    const row = data[code];
    if (!row || !row[j]) continue;
    const b = String(row[j + 2]);
    const v = (bins[b] ??= {
      lo: 0,
      hi: 0,
      mid: 0,
      coverage: 0,
      basis: b,
      estimated: false,
      parts: [],
    });
    v.coverage += w;
    v.lo += Number(row[j]) * w;
    v.hi += Number(row[j + 1]) * w;
    v.parts.push([code, w]);
  }
  const v = Object.values(bins).find((x) => x.coverage >= s.tolerance - 1e-7);
  if (!v) return null;
  v.estimated =
    !direct &&
    !(
      v.parts.length === 1 &&
      v.parts[0][0] === z &&
      G.shapes[key]?.[z] === G.shapes[G.index[times[last]]]?.[z] &&
      v.coverage > 0.99999
    );
  const factor = money(i, s.real) / v.coverage;
  v.lo *= factor;
  v.hi *= factor;
  v.mid = (v.lo + v.hi) / 2;
  return v;
}
export function historyFor(z: string, end: number, s: Settings) {
  const ref = quote(z, end, s),
    p = times[end],
    geom = G.shapes[G.index[p]]?.[z];
  return times.map((t, i) => {
    if (
      !s.fixed &&
      i !== end &&
      (!geom ||
        G.shapes[G.index[t]]?.[z] !== geom ||
        M.links[t]?.[z] !== M.links[p]?.[z])
    )
      return null;
    const v = quote(z, i, s);
    return ref && v?.basis !== ref.basis ? null : v;
  });
}
export function stats(z: string, end: number, start: number, s: Settings) {
  const seq = historyFor(z, end, s),
    v = seq[end],
    b = seq[start],
    delta = (k: number) => ratio(v?.mid, seq[k]?.mid);
  const values = seq.slice(0, end + 1).flatMap((x) => (x ? [x.mid] : [])),
    first = seq.slice(0, end + 1).findIndex(Boolean);
  const peak = values.length ? Math.max(...values) : null;
  return {
    seq,
    v,
    b,
    first,
    peak,
    year: delta(end - 2),
    five: delta(end - 10),
    ten: delta(end - 20),
    total: delta(first),
    change: delta(start),
    drawdown: ratio(v?.mid, peak),
    growth:
      v && b && end > start
        ? 100 * ((v.mid / b.mid) ** (2 / (end - start)) - 1)
        : null,
  };
}
export function yieldPct(s: Value | null, r: Value | null) {
  return s &&
    r &&
    s.basis === r.basis &&
    JSON.stringify(s.parts) === JSON.stringify(r.parts)
    ? (1200 * r.mid) / s.mid
    : null;
}
export function asIndex(a: (number | null)[], start: number) {
  const base = a[start];
  return a.map((x) => (base && x != null ? (100 * x) / base : null));
}
export function series(
  data: Dict<[number, number]> | undefined,
  real: boolean,
) {
  return times.map((p, i) =>
    data?.[p] && Number.isFinite(money(i, real))
      ? data[p][0] * money(i, real)
      : null,
  );
}
export function csvFile(rows: unknown[][]) {
  return (
    "\ufeff" +
    rows
      .map((row) =>
        row
          .map((cell) => {
            const str =
              typeof cell === "number"
                ? String(cell).replace(".", ",")
                : String(cell ?? "").replace(/^(?=[=+@-])/, "'");
            return '"' + str.replace(/"/g, '""') + '"';
          })
          .join(";"),
      )
      .join("\r\n")
  );
}
export function saveFile(name: string, data: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type })),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function geometry(id: string): GeoJSON.MultiPolygon {
  const coordinates = G.geometries[id].map((poly) =>
    poly.map((str) => {
      const ring: number[][] = [];
      const pos = [0, 0];
      let coord = 0,
        n = 0,
        bits = 0;
      for (const char of str) {
        const u = char.charCodeAt(0) - 63;
        n += (u & 31) << bits;
        if (u >= 32) {
          bits += 5;
          continue;
        }
        pos[coord] += n & 1 ? -(1 + (n >> 1)) : n >> 1;
        if (coord) ring.push([pos[0] / 100000, pos[1] / 100000]);
        coord = 1 - coord;
        bits = 0;
        n = 0;
      }
      return ring;
    }),
  );
  return { type: "MultiPolygon", coordinates };
}
