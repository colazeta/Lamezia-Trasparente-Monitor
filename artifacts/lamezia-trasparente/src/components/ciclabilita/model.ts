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
export async function fetchData(signal: AbortSignal): Promise<Data> {
  async function get(name: string) {
    const res = await fetch(base + name, { signal });
    if (!res.ok) throw new Error(name);
    return res.json();
  }
  const [network, access, comparison, grades] = await Promise.all(
    ["rete.geojson", "accesso.json", "confronto.json", "pendenze.json"].map(
      get,
    ),
  );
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
export const gradeColors = ["#087967", "#be7607", "#c93d49", "#73216f"];
export const timeColors = [
  "#075c57",
  "#159987",
  "#72cdb5",
  "#a4a8ba",
  "#d9dce4",
];
export const incidentColors = ["#607187", "#d18310", "#b62346"];
export function gradeColor(g: number) {
  return gradeColors[g <= 3 ? 0 : g <= 5 ? 1 : g <= 8 ? 2 : 3];
}
export function availability(t: number | null, minutes: number) {
  return timeColors[
    t === null ? 4 : t > minutes * 60 ? 3 : t <= 300 ? 0 : t <= 600 ? 1 : 2
  ];
}
export const ink: Record<Category, string> = {
  pista_mappata_osm: "#00795d",
  esempio_su_piste_osm: "#00795d",
  ipotesi_di_studio: "#215bc1",
  progetto_ricostruito_indicativo: "#8943b5",
  area_da_verificare: "#d27608",
};
