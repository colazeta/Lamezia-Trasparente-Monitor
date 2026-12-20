import { returnCache } from "@/lib/spatial/atlasJourney";

export const base = import.meta.env.BASE_URL + "ciclabilita/";
export const modes = {
  rete: "Rete",
  pendenze: "Pendenze",
  accesso: "15 minuti",
  incidenti: "Incidenti",
} as const;
export type Mode = keyof typeof modes;
export const services = {
  station: "Stazioni",
  school: "Scuole",
  hospital: "Ospedale",
  townhall: "Municipio",
  sport: "Impianti sportivi",
} as const;
export type Service = keyof typeof services;
export const categories = {
  pista_mappata_osm: "Piste mappate",
  esempio_su_piste_osm: "Esempi su pista",
  progetto_ricostruito_indicativo: "Progetti indicativi",
  ipotesi_di_studio: "Ipotesi di studio",
  area_da_verificare: "Da verificare",
} as const;
export type Category = keyof typeof categories;
export type XY = [number, number];
export type Feature = {
  id: string;
  properties: {
    nome: string;
    categoria: Category;
    conteggio_piste: boolean;
    descrizione?: string;
    nota: string;
    fonte?: string;
    fonti?: string;
    lunghezza_m: number;
    da?: string;
    a?: string;
    salita_m: number;
    discesa_m: number;
    quota_distanza_entro_3_pct: number;
    pendenza_massima_assoluta_100m_pct: number;
    pendenza_massima_assoluta_200m_pct: number;
    inizio_finestra_massima_m: number;
  };
  geometry:
    | { type: "Point"; coordinates: XY }
    | { type: "LineString"; coordinates: XY[] };
};
export type Section = {
  id: string;
  point: XY;
  polygons: XY[][][];
  population: number | null;
  times: Record<Service, number | null>;
};
export type Stop = { name: string; point: XY; kind: Service };
export type Segment = {
  road: string;
  code: string;
  km: number;
  lines: XY[][];
  counts: number[][];
};
export type Road = [string, [number, XY[]][]];
export type Data = {
  network: { features: Feature[] };
  access: { sections: Section[]; stops: Stop[] };
  comparison: {
    radius: number;
    segments: Segment[];
    routes: Record<string, { near: number[]; profile?: XY[] }>;
  };
  grades: Road[];
};
// These snapshots also supply the territorial overlays. Keep the unfiltered
// data for the specialist page only after the overlay validator has run.
export const cyclingSnapshots = {
  piste: returnCache<Data["network"]>("journey"),
  incidenti: returnCache<Data["comparison"]>("journey"),
};

export async function fetchData(signal: AbortSignal): Promise<Data> {
  async function get(name: string) {
    const res = await fetch(base + name, { signal });
    if (!res.ok) throw new Error(name);
    return res.json();
  }
  const [network, access, comparison, grades] = await Promise.all([
    cyclingSnapshots.piste.read() ?? get("rete.geojson"),
    get("accesso.json"),
    cyclingSnapshots.incidenti.read() ?? get("confronto.json"),
    get("pendenze.json"),
  ]);
  if (
    !network?.features?.length ||
    !access?.sections?.length ||
    !comparison?.segments?.length ||
    !grades?.length
  )
    throw new Error("Dati incompleti");
  return { network, access, comparison, grades };
}
export function reach(sections: Section[], service: Service, minutes: number) {
  let covered = 0,
    estimated = 0,
    missing = 0,
    matched = 0;
  for (const { population, times } of sections) {
    if (population === null) continue;
    matched++;
    const t = times[service];
    if (t === null) {
      missing += population;
      continue;
    }
    estimated += population;
    if (t <= minutes * 60) covered += population;
  }
  return {
    covered,
    estimated,
    missing,
    matched,
    percent: estimated ? (100 * covered) / estimated : null,
  };
}
export function sumCounts(rows: Segment[], year: string) {
  const counts = [0, 0, 0, 0];
  for (const row of rows)
    row.counts.forEach((values, j) => {
      if (year === "tutti" || String(j + 2023) === year)
        values.forEach((v, i) => {
          counts[i] += v;
        });
    });
  return counts;
}
export function geometry(f: Feature): XY[] {
  const g = f.geometry;
  return (g.type === "Point" ? [g.coordinates] : g.coordinates).map(
    ([lon, lat]) => [lat, lon],
  );
}
export const integer = (n: number) =>
  n.toLocaleString("it-IT", {
    useGrouping: "always",
    maximumFractionDigits: 0,
  });
export const decimal = (n: number, digits = 1) =>
  n.toLocaleString("it-IT", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
export const km = (n: number) => decimal(n / 1000, 2) + " km";
export const segmentName = (s: Segment) =>
  s.road + " · km " + s.km + "–" + (s.km + 1);
export const timeLabel = (t: number | null) =>
  t === null ? "Tempo non stimato" : Math.ceil(t / 60) + " min";
// Shared, fixed cartographic scales. Leaflet Canvas requires resolved colours.
export const mapInk = {
  outline: "hsl(0 0% 100%)",
  street: "hsl(200.00 10.11% 65.10%)",
  focus: "hsl(212.73 69.62% 15.49%)",
  origin: "hsl(205.00 63.83% 18.43%)",
  service: "hsl(212.81 66.67% 18.82%)",
} as const;
export const gradeColors = [
  "hsl(170.44 87.60% 25.29%)",
  "hsl(36.39 92.89% 38.63%)",
  "hsl(354.86 56.45% 51.37%)",
  "hsl(302.93 55.41% 29.02%)",
];
export const timeColors = [
  "hsl(176.47 85.86% 19.41%)",
  "hsl(171.82 75.86% 34.12%)",
  "hsl(164.18 47.64% 62.55%)",
  "hsl(229.09 13.75% 68.63%)",
  "hsl(223.64 16.92% 87.25%)",
];
export const incidentColors = [
  "hsl(213.85 16.88% 45.29%)",
  "hsl(35.75 85.78% 44.12%)",
  "hsl(345.71 67.74% 42.55%)",
];
export function gradeColor(g: number) {
  return gradeColors[g <= 3 ? 0 : g <= 5 ? 1 : g <= 8 ? 2 : 3];
}
export function availability(t: number | null, minutes: number) {
  return timeColors[
    t === null ? 4 : t > minutes * 60 ? 3 : t <= 300 ? 0 : t <= 600 ? 1 : 2
  ];
}
export const ink: Record<Category, string> = {
  pista_mappata_osm: "hsl(166.12 100.00% 23.73%)",
  esempio_su_piste_osm: "hsl(166.12 100.00% 23.73%)",
  ipotesi_di_studio: "hsl(218.25 70.80% 44.31%)",
  progetto_ricostruito_indicativo: "hsl(276.84 45.97% 48.63%)",
  area_da_verificare: "hsl(32.67 92.66% 42.75%)",
};
