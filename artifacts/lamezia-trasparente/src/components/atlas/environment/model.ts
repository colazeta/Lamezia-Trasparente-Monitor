import { z } from "zod";
import history from "./history.json";
import sir from "./sir.json";
import snapshot from "./snapshot.json";

export const feedURL =
  "https://raw.githubusercontent.com/colazeta/Lamezia-Trasparente-Monitor/data/osservatorio-ambiente/monitor.json";
export const methodURL =
  "https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/geo/osservatorio-ambientale.md";
export const sources = history.sources;
export const border = history.border;
export const sirSources = sir.sources;
export const names = {
  N: "Suomi NPP",
  N20: "NOAA-20",
  N21: "NOAA-21",
  FCI: "Meteosat-12",
};
export const params = {
  NO2: "NO₂",
  CO: "CO",
  O3: "O₃",
  PM10: "PM₁₀",
  "PM2.5": "PM₂,₅",
};
const time = z.string().datetime();
const coord = {
  x: z.number().min(16.19).max(16.42),
  y: z.number().min(38.82).max(39.05),
};
const point = z
  .object({
    ...coord,
    t: time,
    end: time.optional(),
    available: time.optional(),
    mw: z.number().nonnegative().max(1e6),
    size: z.number().positive().max(8000),
    s: z.enum(["N", "N20", "N21", "FCI"]),
    q: z.union([z.enum(["high", "nominal"]), z.number().min(0).max(100)]),
  })
  .refine((r) => (r.s === "FCI") === (typeof r.q === "number"));
const sample = z.object({
  name: z.enum(["NO2", "CO", "O3", "PM10", "PM2.5"]),
  t: z.union([time, z.string().date()]),
  v: z.number().finite(),
  median: z.number().finite().nullable(),
  n: z.number().int().nonnegative(),
});
export const schema = z.object({
  schema: z.literal(1),
  checked: time,
  since: time.optional(),
  cycle: time.optional(),
  N20: time.optional(),
  N21: time.optional(),
  airChecked: time.optional(),
  missing: z.array(time).max(40),
  gaps: z.array(z.tuple([time, time])),
  problems: z.array(z.string().max(12)),
  points: z.array(point).max(25000),
  air: z.array(sample).max(5),
  wind: z
    .object({
      t: time,
      km: z.number().min(0).max(500),
      deg: z.number().min(0).max(360).nullable(),
    })
    .optional(),
});
export type Feed = z.infer<typeof schema>;
export const initial = schema.parse(snapshot);
export type Reading = z.infer<typeof point>;
export type XY = { x: number; y: number };
const localDay = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Rome",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const localHour = new Intl.DateTimeFormat("it-IT", {
  timeZone: "Europe/Rome",
  hour: "2-digit",
  minute: "2-digit",
});
export const day = (t: string) =>
  t.length === 10 ? t : localDay.format(new Date(t));
export const hour = (t: string) => localHour.format(new Date(t));
export const shortDate = (t: string) => day(t).split("-").reverse().join("/");
export const when = (t: string | undefined) =>
  t ? shortDate(t) + (t.length > 10 ? " · " + hour(t) : "") : "dato assente";
/** This indicator describes the satellite cycle only, not the air or wind feed. */
export function satelliteCycleLabel(
  status: "loading" | "updated" | "offline",
  cycle: Feed["cycle"],
  now = Date.now(),
) {
  if (status === "loading") return "Verifica Meteosat…";
  if (status === "offline") return "Ultimo ciclo Meteosat in archivio";
  if (!cycle) return "Ciclo Meteosat non disponibile";
  return now - Date.parse(cycle) > 2 * 3600000
    ? "Ciclo Meteosat in ritardo"
    : "Ultimo ciclo Meteosat";
}
export const fmt = (n: number, digits = 1) =>
  n.toLocaleString("it-IT", { maximumFractionDigits: digits });
export function distance(a: XY, b: XY) {
  return Math.hypot((a.x - b.x) * 86700, (a.y - b.y) * 111100);
}
// Orientation only. These anchors give no information on the source of a signal.
export const places: [string, number, number][] = [
  ["Nicastro", 38.974, 16.3194],
  ["Sambiase", 38.969, 16.2805],
  ["S. Eufemia", 38.924, 16.251],
  ["Aeroporto", 38.903, 16.241],
  ["S. Pietro Lametino", 38.87, 16.278],
];
export function relative(p: XY) {
  const anchors = places.map(([name, y, x]) => ({ name, x, y }));
  const closest = anchors.sort((a, b) => distance(a, p) - distance(b, p))[0];
  const d = distance(closest, p);
  if (d < 500) return "Entro 0,5 km dal riferimento " + closest.name;
  const a = Math.atan2((p.x - closest.x) * 86700, (p.y - closest.y) * 111100);
  const sector = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"][
    (Math.round((a * 4) / Math.PI) + 8) % 8
  ];
  return (
    fmt(d / 1000) +
    " km a " +
    sector +
    (closest.name === "Aeroporto" ? " dell’aeroporto" : " di " + closest.name)
  );
}
export function inTown(p: XY) {
  let inside = false;
  for (let i = 0, j = border.length - 1; i < border.length; j = i++) {
    const [a, b] = border[j],
      [c, d] = border[i];
    if (b > p.y !== d > p.y && p.x < a + ((c - a) * (p.y - b)) / (d - b))
      inside = !inside;
  }
  return inside;
}
export function validUpdate(input: unknown, previous: Feed, now: number) {
  const next = schema.parse(input);
  if (
    next.checked < previous.checked ||
    Date.parse(next.checked) > now + 300000 ||
    next.points.some((p) => !inTown(p) || Date.parse(p.t) > now + 300000)
  )
    throw Error("Acquisizione incoerente");
  return next;
}

// A site or a station is never promoted to an ignition point. Only a reviewed
// primary source with an explicit locator can fill this field.
export const ignitionSchema = z
  .object({
    ...coord,
    authority: z.string().trim().min(2),
    url: z.string().url().startsWith("https://"),
    locator: z.string().trim().min(2),
    accuracy: z.number().positive(),
    evidence: z.literal("innesco esplicito"),
  })
  .refine(inTown);
type Certificate = z.infer<typeof ignitionSchema>;
export type Case = {
  id: string;
  date: string;
  place: string;
  url: string;
  source: string;
  note: string;
  points: Reading[];
  ignition?: Certificate;
};
const arpa = "https://www.arpacal.it/notizie/";
export const cases: Case[] = [
  {
    id: "ex-sir-20260628",
    date: "2026-06-28",
    place: "Area ex SIR",
    url: sir.sources.arp43448,
    source: "ARPACAL · 15 luglio 2026",
    note: "Incendio di pneumatici nell’area industriale. ARPACAL individua l’impianto coinvolto. Il punto d’innesco resta da accertare.",
    points: z.array(point).parse(sir.points),
  },
  {
    id: "rotoli-20250713",
    date: "2025-07-13",
    place: "Contrada Rotoli",
    url:
      arpa +
      "incendio-in-impianto-di-trattamento-rifiuti-a-lamezia-terme-arpacal-presente-sul-posto-per-attivare-il-monitoraggio-ambientale",
    source: "ARPACAL · 14 luglio 2025",
    note: "ARPACAL indica le 15:30 per l’inizio del rogo in un impianto di trattamento rifiuti. Senza coordinate di innesco né un riscontro nei due archivi VIIRS per quella data, la scheda resta fuori mappa.",
    points: [],
  },
];

export type Origin = XY & {
  basis?: { t: string; s: Reading["s"]; count: number };
  radius: number;
  method: "VIIRS" | "FCI" | "documentato";
};
export type Episode = {
  id: string;
  date: string;
  points: Reading[];
  origin: Origin | null;
  record?: Case;
  repeat?: string;
};
export const trusted = (p: Reading) => typeof p.q !== "number" || p.q >= 50;
const timeMs = (p: Reading) => Date.parse(p.t);
const key = (p: Reading) => [p.t, p.s, p.x, p.y].join("_");
const ordered = (a: Reading, b: Reading) =>
  timeMs(a) - timeMs(b) || key(a).localeCompare(key(b));
const standards = z.array(point).parse(history.points);
export function locate(
  points: Reading[],
  confirmed?: Certificate,
): Origin | null {
  if (confirmed) {
    const { x, y, accuracy } = ignitionSchema.parse(confirmed);
    return { x, y, radius: accuracy, method: "documentato" };
  }
  const eligible = points.filter(trusted).sort(ordered);
  const first = eligible[0];
  if (!first) return null;
  // Limit refinement to the first hour. Subsequent spread cannot shift the origin.
  const best =
    eligible.find(
      (p) => p.s !== "FCI" && timeMs(p) - timeMs(first) <= 3600000,
    ) ?? first;
  const group = eligible.filter((p) => p.t === best.t && p.s === best.s);
  const mean = {
    x: group.reduce((n, p) => n + p.x, 0) / group.length,
    y: group.reduce((n, p) => n + p.y, 0) / group.length,
  };
  const radius = Math.max(
    best.s === "FCI" ? 1000 : 300,
    ...group.map((p) => distance(p, mean) + p.size),
  );
  return {
    ...mean,
    basis: { t: best.t, s: best.s, count: group.length },
    radius: Math.ceil(radius / 50) * 50,
    method: best.s === "FCI" ? "FCI" : "VIIRS",
  };
}
export function visibleReadings(e: Episode, cycle: string) {
  if (!cycle) return e.points;
  const basis = e.origin?.basis;
  if (cycle === "basis")
    return basis
      ? e.points.filter((p) => p.t === basis.t && p.s === basis.s && trusted(p))
      : [];
  return e.points.filter((p) => p.t === cycle);
}
export function repeat(points: Reading[]) {
  const cycles = new Map<number, Reading[]>();
  for (const p of points
    .filter((p) => p.s === "FCI" && trusted(p))
    .sort(ordered)) {
    const t = Math.floor(timeMs(p) / 600000);
    for (const earlier of [t - 1, t - 2]) {
      if (
        cycles
          .get(earlier)
          ?.some(
            (q) => timeMs(p) - timeMs(q) <= 1200000 && distance(q, p) <= 2500,
          )
      )
        return p.t;
    }
    cycles.set(t, [...(cycles.get(t) ?? []), p]);
  }
  return undefined;
}
function episode(points: Reading[], record?: Case): Episode {
  const head = points[0];
  return {
    id: record?.id ?? key(head).replace(/[:.]/g, ""),
    date: record?.date ?? day(head.t),
    record,
    points,
    origin: locate(points, record?.ignition),
    repeat: repeat(points),
  };
}
// Bound time and distance to the first observation, not to the most recent neighbour.
export function group(rows: Reading[], reviewed: Case[] = []) {
  const locked = reviewed.map((c) => episode([...c.points].sort(ordered), c));
  const used = new Set(locked.flatMap((e) => e.points.map(key)));
  const clusters: Reading[][] = [];
  const seen = new Set<string>();
  const active: Reading[][] = [];
  for (const p of [...rows].sort(ordered)) {
    const id = key(p);
    if (!trusted(p) || used.has(id) || seen.has(id)) continue;
    seen.add(id);
    while (active.length && timeMs(p) - timeMs(active[0][0]) > 3 * 3600000)
      active.shift();
    const cluster = active
      .filter(
        (c) =>
          distance(c[0], p) <=
          (p.s === "FCI" || c[0].s === "FCI" ? 2500 : 1000),
      )
      .sort((a, b) => distance(a[0], p) - distance(b[0], p))[0];
    if (cluster) cluster.push(p);
    else {
      const fresh = [p];
      active.push(fresh);
      clusters.push(fresh);
    }
  }
  return [...locked, ...clusters.map((c) => episode(c))].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      (b.points[0]?.t ?? "").localeCompare(a.points[0]?.t ?? "") ||
      a.id.localeCompare(b.id),
  );
}
export function registry(feed: Feed) {
  return group([...standards, ...feed.points], cases);
}
export const level = (e: Episode) =>
  e.record?.ignition
    ? "Innesco documentato"
    : e.record
      ? "Sito documentato"
      : e.repeat
        ? "Segnale ripetuto"
        : "Da verificare";
export const gridId = (p: XY) =>
  [Math.floor((p.x - 16.19) * 86.7), Math.floor((p.y - 38.82) * 111.1)].join(
    "-",
  );
export function bounds(id: string): [[number, number], [number, number]] {
  const [x, y] = id.split("-").map(Number);
  return [
    [38.82 + y / 111.1, 16.19 + x / 86.7],
    [38.82 + (y + 1) / 111.1, 16.19 + (x + 1) / 86.7],
  ];
}
export function cellLocation(id: string) {
  const [[south, west], [north, east]] = bounds(id);
  return relative({ x: (west + east) / 2, y: (south + north) / 2 });
}
export function recurrence(events: Episode[]) {
  const cells = new Map<string, Episode[]>();
  for (const e of events)
    if (e.origin) {
      const id = gridId(e.origin);
      cells.set(id, [...(cells.get(id) ?? []), e]);
    }
  return [...cells]
    .map(([id, list]) => ({
      id,
      list,
      days: new Set(list.map((e) => e.date)).size,
      years: new Set(list.map((e) => e.date.slice(0, 4))).size,
    }))
    .filter((c) => c.days >= 2)
    .sort(
      (a, b) =>
        b.days - a.days || b.years - a.years || a.id.localeCompare(b.id),
    );
}
export function sourceFor(p: Reading) {
  if (p.s === "FCI") {
    const d = new Date(p.t);
    d.setUTCMinutes(Math.floor(d.getUTCMinutes() / 10) * 10, 0, 0);
    const x = Math.round((p.x - 16.19) * 5000),
      y = Math.round((39.05 - p.y) * 5000);
    return (
      "https://adaguc.lsasvcs.ipma.pt/adaguc-server?DATASET=MTG-FRP&SERVICE=WMS&VERSION=1.1.1&LAYERS=FRP_details&STYLES=&TIME=" +
      d.toISOString().replace(".000", "") +
      "&SRS=EPSG:4326&BBOX=16.19,38.82,16.42,39.05&WIDTH=1150&HEIGHT=1150&FORMAT=image/png&TRANSPARENT=TRUE&REQUEST=GetFeatureInfo&QUERY_LAYERS=FRP_details&X=" +
      x +
      "&Y=" +
      y +
      "&INFO_FORMAT=application/json&FEATURE_COUNT=30"
    );
  }
  if (p.available && p.s === "N21")
    return p.t.startsWith("2026-06-28")
      ? sir.sources["v_n21_124403.nc"]
      : sir.sources["v_n21_010220.nc"];
  const year = p.t.slice(0, 4);
  if (year <= "2025") {
    const family = p.s === "N" ? "viirs-snpp" : "viirs-jpss1";
    return (
      "https://firms.modaps.eosdis.nasa.gov/data/country/" +
      family +
      "/" +
      year +
      "/" +
      family +
      "_" +
      year +
      "_Italy.csv"
    );
  }
  const n = p.s === "N20" ? 20 : 21;
  return (
    "https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-" +
    n +
    "-viirs-c2/csv/J" +
    (n - 19) +
    "_VIIRS_C2_Europe_7d.csv"
  );
}
export const at = (p: XY) => p.y.toFixed(3) + "° N · " + p.x.toFixed(3) + "° E";
export const label = (e: Episode) =>
  e.record?.place ??
  (e.origin ? "Zona " + gridId(e.origin) : "Luogo non localizzato");
export function polygon(o: Origin) {
  const ring = Array.from({ length: 48 }, (_, i) => {
    const a = (2 * Math.PI * i) / 48;
    return [
      o.x + (o.radius * Math.cos(a)) / 86700,
      o.y + (o.radius * Math.sin(a)) / 111100,
    ];
  });
  return { type: "Polygon", coordinates: [[...ring, ring[0]]] };
}
export function geo(events: Episode[]) {
  return {
    type: "FeatureCollection",
    features: events.map((e) => {
      const o = e.origin,
        proof = e.record?.ignition;
      return {
        type: "Feature",
        id: e.id,
        geometry: o
          ? proof
            ? { type: "Point", coordinates: [o.x, o.y] }
            : polygon(o)
          : null,
        properties: {
          id: e.id,
          data: e.date,
          sito: e.record?.place ?? null,
          stato: level(e),
          prima_osservazione: e.points[0]?.t ?? null,
          metodo: o?.method ?? null,
          base_stima: o?.basis ?? null,
          raggio_m: o?.radius ?? null,
          rilevazioni: e.points.length,
          fonte_sito: e.record?.url ?? null,
          fonte_innesco: proof?.url ?? null,
          riferimento: proof?.locator ?? null,
          ente: proof?.authority ?? null,
          zona: o ? gridId(o) : null,
          limite: proof
            ? "Punto da fonte documentale"
            : o
              ? "Area indicativa, innesco non accertato"
              : "Località priva di coordinate documentate",
          metodologia: methodURL,
          misure: e.points.map((p) => ({ ...p, fonte: sourceFor(p) })),
        },
      };
    }),
  };
}
