import {
  ATLANTE_INDICATORS,
  getSectionId,
  readIndicatorValue,
  type AtlanteFeature,
} from "@/data/atlanteTerritoriale";
import type { CivicRecord } from "@/lib/civicAtlas";

export const services = {
  school: "Scuola",
  station: "Stazione",
  sport: "Impianto sportivo",
  hospital: "Ospedale",
  townhall: "Municipio",
};
type Service = keyof typeof services;
export const serviceKeys = Object.keys(services) as Service[];
export type Times = Record<Service, number | null>;
export type Road = { place: string; count: number };
export type Context = {
  sections: Record<string, { times: Times; aci: number[]; news: number[] }>;
  aci: Road[] | null;
  news: Road[] | null;
  asOf: string;
};

export function validContext(data: Context) {
  const sources = ["aci", "news"] as const;
  return (
    !!data?.sections &&
    typeof data.asOf === "string" &&
    sources.every(
      (k) =>
        data[k] === null ||
        (Array.isArray(data[k]) &&
          data[k].every(
            (r) =>
              typeof r?.place === "string" &&
              Number.isSafeInteger(r.count) &&
              r.count >= 0,
          )),
    ) &&
    Object.keys(data.sections).length > 0 &&
    Object.entries(data.sections).every(
      ([id, row]) =>
        /^079160\d{7}$/.test(id) &&
        row?.times &&
        serviceKeys.every(
          (k) =>
            row.times[k] === null ||
            (Number.isSafeInteger(row.times[k]) && row.times[k]! >= 0),
        ) &&
        sources.every(
          (k) =>
            Array.isArray(row[k]) &&
            row[k].every(
              (i) =>
                Number.isSafeInteger(i) && i >= 0 && i < (data[k]?.length ?? 0),
            ),
        ),
    )
  );
}

const definitions = new Map(ATLANTE_INDICATORS.map((d) => [d.id, d]));
function value(f: AtlanteFeature, id: string) {
  return readIndicatorValue(f, definitions.get(id)!);
}

export function censusTotals(features: AtlanteFeature[], id: string) {
  const observed = features.map((f) => value(f, id)).filter((v) => v !== null);
  return {
    count: observed.length,
    total: observed.length ? observed.reduce((n, v) => n + v, 0) : null,
  };
}

export function accessRows(features: AtlanteFeature[], data: Context) {
  return serviceKeys.map((key) => {
    let observed = 0,
      near = 0,
      residents = 0,
      served = 0,
      seconds: number | null = null;
    for (const f of features) {
      const t = data.sections[getSectionId(f)]?.times[key];
      if (t == null) continue;
      if (features.length === 1) seconds = t;
      observed++;
      const population = value(f, "popolazione-residente");
      if (population != null) residents += population;
      if (t <= 900) {
        near++;
        if (population != null) served += population;
      }
    }
    return { key, seconds, observed, near, residents, served };
  });
}

export function nearbyRoads(
  features: AtlanteFeature[],
  data: Context,
  source: "aci" | "news",
) {
  const roads = data[source];
  if (!roads) return null;
  const ids = new Set(
    features.flatMap((f) => data.sections[getSectionId(f)]?.[source] ?? []),
  );
  return roads.filter((_, i) => ids.has(i));
}

// Only administrative records. A building and its parent can refer to the same act.
type Entry = Pick<CivicRecord, "id" | "kind">;
export function attention(
  groups: ReadonlyMap<string, { records: Entry[] }>,
  ids: string[],
) {
  const records = new Map<string, Entry>();
  for (const id of ids)
    for (const row of groups.get(id)?.records ?? []) records.set(row.id, row);
  const items = [...records.values()];
  return {
    acts: items.filter((r) =>
      ["delibera", "determina", "atto"].includes(r.kind),
    ).length,
    proposals: items.filter((r) => r.kind === "proposta").length,
    projects: items.filter(
      (r) => r.kind === "progetto" || r.kind === "intervento",
    ).length,
  };
}
