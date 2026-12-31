import { zonaDiSezione } from "@/lib/zoneCitta";
import census from "@/data/casa/micro.json?raw";
import maps from "@/data/casa/fogli.json?raw";
import links from "@/data/casa/strade.json?raw";
import rent from "@/data/casa/accordo.json?raw";
import { csvFile, fmt, last, times } from "./model";

export type Part = { zone: string; area: number; n?: number };
type Shape = {
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon;
  parts: Part[];
};
type Section = Shape & {
  pop: number | null;
  homes: number | null;
  unoccupied: number | null;
  pop21: number | null;
  homes21: number | null;
  unoccupied21: number | null;
};
type Sheet = Shape & { nationalId: string; coveredPct: number };
type Row = [string, string, number];
export type Dot = [number, number, number];
export type Selection = { layer: "vie" | "sezioni" | "fogli"; id: string };
export type Colour = "sale" | "rent" | "homes";
export const {
  sections,
  roads,
  dots,
  audit,
  period,
}: {
  sections: Record<string, Section>;
  roads: Record<string, Row[]>;
  dots: Record<string, Dot[]>;
  audit: Record<string, number>;
  period: string;
} = JSON.parse(census);
export const {
  sheets,
  audit: sheetAudit,
}: { sheets: Record<string, Sheet>; audit: Record<string, number | string> } =
  JSON.parse(maps);
export const marketLinks: Record<string, string> = JSON.parse(links);
export const profiles = {
  normale: "Normale",
  economica: "Economica",
  ville: "Ville e villini",
};
export const agreement: {
  zones: Record<
    string,
    Record<keyof typeof profiles, [number, number]> & {
      name: string;
      page: number;
    }
  >;
  notes: string[];
  sources: { title: string; url: string }[];
  unit: string;
} = JSON.parse(rent);
export const aligned = period === times[last] && sheetAudit.period === period;
export const roadName = (s: string) =>
  s
    .toLocaleLowerCase("it")
    .replace(/(^|[ '])([a-zà-ú])/g, (m, c, v) => c + v.toLocaleUpperCase("it"))
    .replace(/\b(Del|Della|Delle|Dei|Degli|Di|Al|Da|De|E)\b/g, (a) =>
      a.toLowerCase(),
    );
export const numberOf = (s: string) => Number(s.slice(6));
export const display = (layer: Selection["layer"], id: string) =>
  layer === "vie"
    ? roadName(id)
    : layer === "fogli"
      ? "Foglio " + id
      : [zonaDiSezione(id)?.nome, "sezione " + numberOf(id)]
          .filter(Boolean)
          .join(", ");
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .trim();
const byName = Object.keys(roads).sort((a, b) => a.localeCompare(b, "it"));
export const examples = [
  "CORSO GIOVANNI NICOTERA",
  "VIA DELLE TERME",
  "VIA DELLE NAZIONI",
  "VIA DEL PROGRESSO",
].filter((k) => Object.hasOwn(roads, k));
export const initial: Selection = {
  layer: "vie",
  id: examples[0] ?? byName[0],
};
export const index = {
  vie: byName,
  sezioni: Object.keys(sections).sort(),
  fogli: Object.keys(sheets).sort((a, b) =>
    a.localeCompare(b, "it", { numeric: true }),
  ),
};
export function readSelection(q: URLSearchParams): Selection {
  const layer = q.get("scala");
  if (layer === "fogli" || layer === "sezioni" || layer === "vie") {
    const id =
      q.get(
        layer === "vie" ? "via" : layer === "fogli" ? "foglio" : "sezione",
      ) ?? "";
    if (index[layer].includes(id)) return { layer, id };
    if (layer !== "vie") return { layer, id: index[layer][0] };
  }
  return initial;
}
export function lookup(layer: Selection["layer"], txt: string, linked = false) {
  const terms = norm(txt).split(" ");
  return index[layer]
    .filter((k) => {
      if (layer === "vie" && linked && !marketLinks[k]) return false;
      const a = norm(
        display(layer, k) +
          (layer === "fogli"
            ? " " + sheets[k].nationalId
            : layer === "sezioni"
              ? " " + k
              : ""),
      );
      return terms.every((t) => a.includes(t));
    })
    .sort((a, b) => {
      const score = (k: string) => {
        const v = norm(
          layer === "vie" ? k : layer === "fogli" ? k : String(numberOf(k)),
        );
        const q = terms.join(" ");
        return !q
          ? 0
          : v === q
            ? 0
            : v.startsWith(q)
              ? 1
              : v.includes(" " + q)
                ? 2
                : 3;
      };
      return score(a) - score(b);
    });
}
export function details({ layer, id }: Selection) {
  const bySheet = layer === "fogli",
    road = layer === "vie",
    rows = road ? roads[id] : [];
  const ids = road ? [...new Set(rows.map((r) => r[0]))] : [id];
  const counts: Record<string, number> = {};
  for (const [, z, n] of rows) counts[z] = (counts[z] ?? 0) + n;
  const parts: Part[] = road
    ? Object.entries(counts)
        .map(([zone, n]) => ({ zone, n, area: 0 }))
        .sort((a, b) => b.n - a.n)
    : (bySheet ? sheets : sections)[id].parts;
  return {
    bySheet,
    road,
    rows,
    ids,
    parts,
    total: rows.reduce((n, r) => n + r[2], 0),
    markers: road ? (dots[id] ?? []) : [],
  };
}
export function vacancy(id: string, year = 2023) {
  const a = sections[id],
    n = year === 2023 ? a?.homes : a?.homes21,
    v = year === 2023 ? a?.unoccupied : a?.unoccupied21;
  return n != null && v != null && n >= 30 ? (100 * v) / n : null;
}
export function summary(layer: Selection["layer"], id: string) {
  const d = details({ layer, id });
  return layer === "vie"
    ? fmt(d.total) +
        " civici · " +
        d.ids.length +
        (d.ids.length === 1 ? " sezione" : " sezioni")
    : layer === "fogli"
      ? sheets[id].nationalId
      : fmt(sections[id].homes) + " abitazioni";
}
export const related = (id: string) =>
  byName
    .flatMap((road) => {
      const n = roads[road]
        .filter((r) => r[0] === id)
        .reduce((acc, r) => acc + r[2], 0);
      return n ? [{ road, n }] : [];
    })
    .sort((a, b) => b.n - a.n);
export function exportText(s: Selection) {
  const d = details(s);
  const source =
    "ISTAT, ANNCSU, Agenzia delle Entrate - OMI, AgID · CC BY 4.0 · a Lumera";
  return csvFile([
    [
      "livello",
      "selezione",
      "sezione_istat",
      "foglio",
      "zona_omi",
      "semestre_omi",
      "civici_abbinati",
      "quota_area_pct",
      "fonte",
    ],
    ...(d.road
      ? d.rows.map(([id, z, n]) => [
          s.layer,
          s.id,
          id,
          "",
          z,
          period,
          n,
          null,
          source,
        ])
      : d.parts.map((x) => [
          s.layer,
          s.id,
          d.bySheet ? "" : s.id,
          d.bySheet ? sheets[s.id].nationalId : "",
          x.zone,
          period,
          x.n ?? null,
          x.area,
          source,
        ])),
  ]);
}
export function exportGeo(s: Selection) {
  const d = details(s);
  return JSON.stringify({
    type: "FeatureCollection",
    attribution:
      "ISTAT, ANNCSU, Agenzia delle Entrate - OMI e Catasto via AgID · CC BY 4.0 · a Lumera",
    features: d.ids.map((id) => ({
      type: "Feature",
      geometry: (d.bySheet ? sheets : sections)[id].geometry,
      properties: {
        id,
        geografia: d.bySheet ? "Foglio catastale" : "Sezione ISTAT",
        selezione: s.id,
        periodo_omi: period,
        ...(d.bySheet
          ? { codice: sheets[id].nationalId }
          : {
              abitazioni_2023: sections[id].homes,
              senza_residenti_2023: sections[id].unoccupied,
              residenti_2023: sections[id].pop,
            }),
        zone_omi: d.road
          ? d.rows
              .filter((r) => r[0] === id)
              .map((r) => r[1])
              .join(",")
          : d.parts.map((r) => r.zone).join(","),
        civici_via: d.road
          ? d.rows.filter((r) => r[0] === id).reduce((k, r) => k + r[2], 0)
          : null,
      },
    })),
  });
}
