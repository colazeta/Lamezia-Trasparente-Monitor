import packed from "@/data/casa/panel.json?raw";
import {
  M,
  G,
  defaults,
  last,
  times,
  quote,
  title,
  zones,
  money,
  fmt,
  unit,
  csvFile,
  type Measure,
} from "./model";
import { display, index, aligned, period, type Selection } from "./microModel";

export type LocalLayer = Selection["layer"];
export type Level = LocalLayer | "zone";
export type Period = {
  start: number;
  end: number;
  metric: Measure;
  real: boolean;
};
export type View = Period & { layer: Level; id: string };
type PanelRow = [number, number];
type Panel = Record<LocalLayer, Record<string, PanelRow[]>> & {
  periods: string[];
  profiles: (string | null)[][];
  audit: { civicsDate: string; civicsJoined: number };
};
export const panel: Panel = JSON.parse(packed);
const positions = times.map((p) => panel.periods.indexOf(p));
export const available = times
  .map((_, i) => i)
  .filter((i) => positions[i] >= 0 && G.index[times[i]]);
export const ready =
  aligned && panel.periods.at(-1) === period && available.at(-1) === last;
export const layers = {
  sezioni: "Sezioni ISTAT",
  vie: "Vie",
  fogli: "Fogli catastali",
  zone: "Zone OMI",
};
export const levels = Object.keys(layers) as Level[];
export const areaIds = { ...index, zone: zones(last, true) };
export const nameOf = (layer: Level, id: string) =>
  layer === "zone" ? id + " · " + title(id) : display(layer, id);
export const threshold = 0.95;
const minimum = 3;
export const presets = [
  [1, "6 mesi"],
  [2, "1 anno"],
  [6, "3 anni"],
  [10, "5 anni"],
  [20, "10 anni"],
] as const;
export type Pair = {
  from: string;
  to: string;
  n: number;
  a: number;
  b: number;
};
export type Row = {
  id: string;
  name: string;
  before: number | null;
  after: number | null;
  change: number | null;
  diff: number | null;
  total: number | null;
  included: number | null;
  coverage: number | null;
  changed: number;
  basis: string;
  pairs: Pair[];
  reason: string;
  estimated: boolean;
  cohort: PanelRow[];
};
export const readView = (q: URLSearchParams): View => {
  const z = q.get("livello") as Level,
    area = q.get("area") ?? q.get("foglio") ?? "",
    layer = levels.includes(z) && areaIds[z].includes(area) ? z : "fogli",
    id = areaIds[layer].includes(area) ? area : "";
  const i = times.indexOf(q.get("al") ?? ""),
    j = times.indexOf(q.get("dal") ?? "");
  const end = available.includes(i) && i > available[0] ? i : last;
  const start =
    available.includes(j) && j < end
      ? j
      : available.includes(end - 2)
        ? end - 2
        : (available.filter((v) => v < end).at(-1) ?? available[0]);
  return {
    layer,
    id,
    start,
    end,
    metric: (q.get("mercato") ?? q.get("mappa")) === "rent" ? "rent" : "sale",
    real: q.get("euro") === "2025",
  };
};
export function linkTo(v: View) {
  const q = new URLSearchParams({
    tema: "casa",
    scala: "variazioni",
    livello: v.layer,
    dal: times[v.start],
    al: times[v.end],
    mercato: v.metric,
  });
  if (v.id) q.set("area", v.id);
  if (v.real) q.set("euro", "2025");
  return "?" + q.toString();
}
export const clean = (n: number) => (Math.abs(n) < 1e-9 ? 0 : n);
export const sign = (n: number, d: number) => {
  if (!n) return "0";
  if (Math.abs(n) < 0.5 * 10 ** -d)
    return (
      (n < 0 ? "−" : "+") +
      fmt(Math.abs(n), Math.max(d, 1 - Math.floor(Math.log10(Math.abs(n)))))
    );
  return (n > 0 ? "+" : "−") + fmt(Math.abs(n), d);
};
export const percent = (n: number | null) =>
  n == null ? "—" : sign(n, 1) + "%";
const precision = (metric: Measure) => (metric === "sale" ? 2 : 3);
const round = (n: number | null, d: number) =>
  n == null ? "" : Number(n.toFixed(d));
function makeRow(layer: Level, id: string): Row {
  return {
    id,
    name: nameOf(layer, id),
    before: null,
    after: null,
    change: null,
    diff: null,
    total: null,
    included: null,
    coverage: null,
    changed: 0,
    basis: "",
    pairs: [],
    reason: "",
    estimated: layer !== "zone",
    cohort: [],
  };
}
function values(r: Row, a: number, b: number, base: string) {
  r.before = a;
  r.after = b;
  r.diff = clean(b - a);
  r.change = clean(100 * (b / a - 1));
  r.basis = base;
  return r;
}
function raw(z: string | null, i: number, m: Measure, real: boolean) {
  if (!z) return null;
  const v = M.raw[times[i]]?.[defaults.kind]?.[z];
  const j = m === "sale" ? 0 : 3;
  if (!v) return null;
  const lo = Number(v[j]),
    hi = Number(v[j + 1]),
    basis = v[j + 2],
    factor = money(i, real);
  if (
    !Number.isFinite(factor) ||
    lo <= 0 ||
    hi < lo ||
    (basis !== "L" && basis !== "N")
  )
    return null;
  return { mid: (factor * (lo + hi)) / 2, basis, z };
}
export function localRow(layer: LocalLayer, id: string, o: Period) {
  const r = makeRow(layer, id),
    rows = panel[layer][id] ?? [];
  const total = rows.reduce((n, x) => n + x[1], 0);
  r.total = total;
  r.included = 0;
  if (!total) {
    r.reason = "Nessun civico associato in modo univoco a quest’area.";
    return r;
  }
  const bins = new Map<
    string,
    {
      n: number;
      a: number;
      b: number;
      changed: number;
      groups: Map<string, Pair>;
      cohort: PanelRow[];
    }
  >();
  let mismatch = 0;
  for (const [k, n] of rows) {
    const prof = panel.profiles[k],
      a = raw(prof[positions[o.start]], o.start, o.metric, o.real),
      b = raw(prof[positions[o.end]], o.end, o.metric, o.real);
    if (!a || !b) continue;
    if (a.basis !== b.basis) {
      mismatch += n;
      continue;
    }
    const group = bins.get(a.basis) ?? {
      n: 0,
      a: 0,
      b: 0,
      changed: 0,
      groups: new Map<string, Pair>(),
      cohort: [] as PanelRow[],
    };
    group.n += n;
    group.a += n * a.mid;
    group.b += n * b.mid;
    group.cohort.push([k, n]);
    if (a.z !== b.z) group.changed += n;
    const code = a.z + "-" + b.z;
    const pair = group.groups.get(code) ?? {
      from: a.z,
      to: b.z,
      n: 0,
      a: a.mid,
      b: b.mid,
    };
    pair.n += n;
    group.groups.set(code, pair);
    bins.set(a.basis, group);
  }
  const top = [...bins].sort((a, b) => b[1].n - a[1].n)[0];
  const v = top?.[1];
  r.included = v?.n ?? 0;
  r.coverage = r.included / total;
  if (!v || r.coverage < threshold || v.n < minimum) {
    r.reason =
      r.coverage < threshold
        ? mismatch
          ? "La base di superficie cambia fra netta e lorda. Meno del 95% dei civici è confrontabile."
          : "Meno del 95% dei civici ha quotazioni e zone confrontabili ai due estremi."
        : "Servono almeno 3 civici confrontabili.";
    return r;
  }
  r.cohort = v.cohort;
  r.changed = v.changed;
  r.pairs = [...v.groups.values()].sort((a, b) => b.n - a.n);
  return values(r, v.a / v.n, v.b / v.n, top[0]);
}
export function zoneRow(id: string, o: Period) {
  const r = makeRow("zone", id),
    s = { ...defaults, metric: o.metric, real: o.real };
  const a = quote(id, o.start, s),
    b = quote(id, o.end, s);
  if (!a || !b || a.basis !== b.basis) {
    r.reason =
      !a || !b
        ? "Quotazione mancante o copertura territoriale sotto il 95%."
        : "Superficie lorda e netta non confrontabili.";
    return r;
  }
  r.estimated = a.estimated || b.estimated;
  r.coverage = Math.min(1, a.coverage, b.coverage);
  return values(r, a.mid, b.mid, b.basis);
}
export function compute(layer: Level, o: Period): Record<string, Row> {
  return Object.fromEntries(
    areaIds[layer].map((id) => [
      id,
      layer === "zone" ? zoneRow(id, o) : localRow(layer, id, o),
    ]),
  );
}
export function pathFor(r: Row, v: View) {
  if (r.change == null) return [];
  return times.slice(v.start, v.end + 1).map((_, k) => {
    const i = k + v.start;
    if (i === v.start) return r.before;
    if (i === v.end) return r.after;
    if (v.layer === "zone") {
      const val = quote(v.id, i, {
        ...defaults,
        metric: v.metric,
        real: v.real,
      });
      return val?.basis === r.basis ? val.mid : null;
    }
    let sum = 0;
    for (const [j, n] of r.cohort) {
      const price = raw(panel.profiles[j][positions[i]], i, v.metric, v.real);
      if (!price || price.basis !== r.basis) return null;
      sum += price.mid * n;
    }
    return sum / (r.included as number);
  });
}
export function downloadRows(rows: Row[], v: View) {
  const dec = precision(v.metric);
  return csvFile([
    [
      "livello",
      "codice_o_via",
      "nome",
      "semestre_iniziale",
      "semestre_finale",
      "mercato",
      "tipologia",
      "euro",
      "unita",
      "superficie",
      "inizio",
      "fine",
      "differenza",
      "variazione_pct",
      "civici_abbinati",
      "civici_confrontati",
      "civici_con_cambio_codice",
      "copertura_pct",
      "metodo",
      "nota",
      "fonte",
      "verifica_trascrizione",
      "verifica_url",
    ],
    ...rows.map((r) => [
      v.layer,
      r.id,
      r.name,
      times[v.start],
      times[v.end],
      v.metric === "rent" ? "affitti" : "vendite",
      defaults.kind,
      v.real ? "2025" : "correnti",
      unit(v.metric),
      r.basis,
      round(r.before, dec),
      round(r.after, dec),
      round(r.diff, dec),
      round(r.change, 6),
      r.total,
      r.included,
      r.total != null && r.change != null ? r.changed : null,
      r.coverage == null ? "" : round(100 * r.coverage, 3),
      v.layer === "zone"
        ? r.estimated
          ? "raccordo per superficie"
          : "zona OMI"
        : "stima a civici costanti",
      r.reason || (r.included != null && r.included < 10 ? "Pochi civici" : ""),
      "Elaborazione Lamezia Trasparente su Agenzia Entrate - OMI, ANNCSU, ISTAT e AgID",
      "Dati elaborati da Zornade (riscontro campionario della trascrizione OMI; non fonte dei valori esportati)",
      "https://zornade.com",
    ]),
  ]);
}
