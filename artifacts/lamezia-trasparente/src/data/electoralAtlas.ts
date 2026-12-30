import { nomiZone, zoneDiSeggio } from "@/lib/zoneCitta";
import { withPublicBasePath } from "@/lib/publicBasePath";
import {
  getSpatialLayer,
  isAtlasLayerPublicationEligible,
} from "@/lib/spatial";

const release = "LT079160-2025-v01";
const layer = getSpatialLayer("electoral-estimates-2025-v01");
export const base = withPublicBasePath("/data/elezioni/2025/v01/");
export const canMap =
  layer?.atlasStatus === "thematic" &&
  layer.dataPath === "/data/elezioni/2025/v01/sezioni_2025.geojson" &&
  isAtlasLayerPublicationEligible(layer.id);

export const candidates = [
  {
    id: "murone",
    name: "Mario Murone",
    short: "Murone",
    color: "var(--vote-murone)",
  },
  {
    id: "lomoro",
    name: "Doris Lo Moro",
    short: "Lo Moro",
    color: "var(--vote-lo-moro)",
  },
  {
    id: "bevila",
    name: "Gianpaolo Bevilacqua",
    short: "Bevilacqua",
    color: "var(--vote-bevilacqua)",
  },
];
export type Round = 1 | 2;
export type List = { id: string; name: string; mayor: string };
export type Result = {
  id: number;
  registered: number;
  votes: Record<string, number>;
  valid: number;
  voters: number;
  turnout: number | null;
  delta: number | null;
  first: string;
  listValid: number;
};
export type Results = { lists: List[]; rounds: Record<Round, Result[]> };
export type Street = [number, string];
type Area = GeoJSON.MultiPolygon | GeoJSON.Polygon;
type Evidence = {
  sezione: number;
  supporto: string;
  pct_150m: number;
  n_voci: number;
  tot_voci: number;
};
export type MapData = {
  geo: GeoJSON.FeatureCollection<Area, Evidence>;
  far: GeoJSON.Feature<Area>;
};
const number = new Intl.NumberFormat("it-IT", { useGrouping: "always", maximumFractionDigits: 0 });
const percentage = new Intl.NumberFormat("it-IT", {
  useGrouping: "always",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export const count = (n: number) => number.format(n);
export const percent = (n: number | null) =>
  n === null ? "n.d." : percentage.format(n) + "%";
export const points = (n: number | null) =>
  n === null ? "n.d." : percentage.format(n) + " p.p.";
export const share = (r: Result, id: string) =>
  (100 * r.votes[id]) / (/^l\d{2}$/.test(id) ? r.listValid : r.valid);
export const section = (id: number) =>
  id === 0
    ? "Intero comune"
    : id === 78
      ? "Sezione 78 · Ospedale"
      : "Sezione " + id;
/** Le zone del catalogo dove vivono gli elettori della sezione. */
export const zonesOf = (id: number) => nomiZone(zoneDiSeggio(id));

function check(condition: unknown): asserts condition {
  if (!condition) throw Error("Edizione elettorale incoerente");
}

// Only for these three fixed, unquoted exports. Reject a changed CSV dialect.
function records(csv: string) {
  check(!csv.includes('"'));
  const [head, ...rows] = csv.trim().split(/\r?\n/);
  const fields = head.split(",");
  return rows.map((line) => {
    const values = line.split(",");
    check(values.length === fields.length);
    return Object.fromEntries(
      fields.map((key, index) => [key, values[index]]),
    ) as Record<string, string>;
  });
}

export function readResults(
  csv: string,
  totals: string,
  names: string,
): Results {
  const lists = records(names).map((l, i) => {
    check(
      +l.lista === i + 1 &&
        l.nome &&
        candidates.some((c) => c.name === l.candidato),
    );
    return {
      id: "l" + l.lista.padStart(2, "0"),
      name: l.nome,
      mayor: l.candidato,
    };
  });
  const rows = records(csv).sort((a, b) => +a.sezione - +b.sezione);
  const total = records(totals);
  check(
    lists.length === 14 && total.length === 1 && total[0].sezione === "COMUNE",
  );
  check(rows.length === 78 && rows.every((r, i) => +r.sezione === i + 1));
  function readRound(turn: Round) {
    const people = candidates.slice(0, turn === 1 ? 3 : 2);
    const results = [...total, ...rows].map((r, id): Result => {
      const field = (k: string) => {
        check(/^\d+$/.test(r[k]));
        return Number(r[k]);
      };
      const registered = field("elettori"),
        valid = field("validi" + turn),
        voters = field("votanti" + turn);
      const listValid = field("val_liste");
      check(
        (registered === 0) === (id === 78) &&
          valid > 0 &&
          valid <= voters &&
          listValid > 0,
      );
      const votes = Object.fromEntries([
        ...people.map((c) => [c.id, field(c.id + turn)]),
        ...lists.map((l) => [l.id, field(l.id)]),
      ]) as Record<string, number>;
      const sum = (keys: { id: string }[]) =>
        keys.reduce((s, k) => s + votes[k.id], 0);
      check(sum(people) === valid && sum(lists) === listValid);
      const first = people.reduce((a, b) =>
        votes[a.id] >= votes[b.id] ? a : b,
      );
      check(r["primo" + turn] === first.short);
      return {
        id,
        registered,
        valid,
        voters,
        votes,
        first: first.short,
        listValid,
        turnout: registered ? (100 * voters) / registered : null,
        delta: registered
          ? (100 * (field("votanti2") - field("votanti1"))) / registered
          : null,
      };
    });
    const [city, ...sections] = results;
    const matches = (fn: (r: Result) => number) =>
      sections.reduce((s, r) => s + fn(r), 0) === fn(city);
    check(
      matches((r) => r.registered) &&
        matches((r) => r.voters) &&
        matches((r) => r.valid),
    );
    check(Object.keys(city.votes).every((id) => matches((r) => r.votes[id])));
    return results;
  }
  return { lists, rounds: { 1: readRound(1), 2: readRound(2) } };
}

async function file(name: string, signal: AbortSignal) {
  const res = await fetch(base + name, { signal });
  check(res.ok);
  return res.text();
}
export async function loadResults(signal: AbortSignal) {
  const [rows, total, names] = await Promise.all(
    ["risultati_2025.csv", "totali_2025.csv", "liste_2025.csv"].map((n) =>
      file(n, signal),
    ),
  );
  return readResults(rows, total, names);
}

export async function loadStreets(signal: AbortSignal): Promise<Street[]> {
  const rows = JSON.parse(await file("vie.json", signal));
  check(
    Array.isArray(rows) &&
      rows.length === 1293 &&
      rows.every(
        (r) =>
          Array.isArray(r) &&
          Number.isInteger(r[0]) &&
          r[0] >= 1 &&
          r[0] <= 77 &&
          typeof r[1] === "string",
      ),
  );
  return rows;
}

// The geometry, list of addresses and election counts fail independently.
export async function loadMap(signal: AbortSignal): Promise<MapData> {
  check(canMap);
  const [boundaries, mask] = await Promise.all(
    ["sezioni_2025.geojson", "fuori_150m.geojson"].map((n) => file(n, signal)),
  );
  const geo = JSON.parse(boundaries),
    far = JSON.parse(mask);
  check(geo.type === "FeatureCollection" && geo.features.length === 77);
  const ids = new Set<number>();
  for (const { properties: p, geometry } of geo.features) {
    check(
      ["Polygon", "MultiPolygon"].includes(geometry.type) &&
        geometry.coordinates.length,
    );
    check(
      p.versione === release &&
        p.istat === "079160" &&
        p.stato === "stimato" &&
        p.geometry_role === "approximate_area" &&
        p.verification_status === "needs_review" &&
        p.is_inferred === true &&
        ["medio", "basso", "debole"].includes(p.supporto) &&
        Number.isInteger(p.sezione) &&
        p.sezione >= 1 &&
        p.sezione <= 77,
    );
    ids.add(p.sezione);
  }
  check(
    ids.size === 77 &&
      far.type === "Feature" &&
      far.properties.raggio_m === 150 &&
      ["Polygon", "MultiPolygon"].includes(far.geometry.type),
  );
  return { geo, far };
}

const palette = [
  "var(--vote-scale-1)",
  "var(--vote-scale-2)",
  "var(--vote-scale-3)",
  "var(--vote-scale-4)",
  "var(--vote-scale-5)",
];
const support = ["debole", "basso", "medio"];
export function indicator(theme: string, turn: Round, lists: List[]) {
  const people = candidates.slice(0, turn === 1 ? 3 : 2);
  if (theme === "first")
    return {
      legend: people.map((c) => [c.short, c.color]),
      color: (r: Result) =>
        people.find((c) => c.short === r.first)?.color ?? "var(--vote-missing)",
      value: (r: Result) => r.first,
      score: (r: Result) => Math.max(...people.map((c) => share(r, c.id))),
      note: "Il colore indica chi ha ricevuto più voti nella sezione.",
    };
  if (theme === "support") {
    const colors = [
      "var(--vote-weak)",
      "var(--vote-low)",
      "var(--vote-medium)",
    ];
    return {
      legend: support.map((k, i) => [k, colors[i]]),
      color: (_: Result, quality: string) =>
        colors[support.indexOf(quality)] ?? "var(--vote-missing)",
      value: (_: Result, quality: string) => quality || "n.d.",
      score: (_: Result, quality: string) =>
        quality ? support.indexOf(quality) : null,
      note: "Il supporto misura la disponibilità e la coerenza dei riscontri geografici. Anche con supporto medio il confine resta stimato.",
    };
  }
  const list = lists.some((l) => l.id === theme);
  const thresholds = list
    ? [2, 5, 10, 15]
    : theme === "delta"
      ? [-20, -15, -10, -5]
      : theme === "turnout"
        ? [35, 45, 55, 65]
        : [20, 35, 50, 65];
  function score(r: Result) {
    return theme === "delta"
      ? r.delta
      : theme === "turnout"
        ? r.turnout
        : share(r, theme);
  }
  const unit = theme === "delta" ? " p.p." : "%";
  const scale = theme === "delta" ? [...palette].reverse() : palette;
  return {
    legend: scale.map((color, i) => [
      i === 0
        ? "< " + thresholds[0] + unit
        : i === 4
          ? "≥ " + thresholds[3] + unit
          : thresholds[i - 1] + " a < " + thresholds[i] + unit,
      color,
    ]),
    color: (r: Result) => {
      const n = score(r);
      return n === null
        ? "var(--vote-missing)"
        : scale[thresholds.filter((t) => n >= t).length];
    },
    value: (r: Result) =>
      theme === "delta" ? points(r.delta) : percent(score(r)),
    score,
    note: list
      ? "Percentuale sui voti validi di lista al primo turno."
      : theme === "delta"
        ? "Affluenza al ballottaggio meno affluenza al primo turno, in punti percentuali."
        : theme === "turnout"
          ? "Votanti in percentuale sugli iscritti."
          : "Percentuale sui voti validi per il sindaco.",
  };
}
