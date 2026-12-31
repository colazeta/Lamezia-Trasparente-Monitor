import { filterAtlas, geoMode, placeIdsForRecord, zoneWeights } from "./query";
import type { CivicIndex, CivicRecord } from "./types";
import type { GeoMatch } from "./geography";

// Editorial display guard against volatile differences over sparse cohorts.
// This is not a statistical significance test.
export const minimumUnits = 5;
export const minimumResidents = 100;
export const comparableBase = (weight: number) => weight + 1e-8 >= minimumUnits;

export const territoryLevels = {
  zone: "Zone",
  comune: "Comune",
  quartieri: "Quartieri",
  localita: "Località e frazioni ISTAT",
  sezioni: "Sezioni censuarie",
  strade: "Strade e piazze",
  edifici: "Edifici e impianti",
  microaree: "Altre aree",
  fogli: "Fogli catastali",
} as const;
export type TerritoryLevel = keyof typeof territoryLevels;

export function territoryLevel(place: GeoMatch): TerritoryLevel {
  if(place.kind==="comune")return "comune";
  if (place.id.startsWith("zona:")) return "zone";
  if (place.id.startsWith("sez:")) return "sezioni";
  if (place.id.startsWith("foglio:")) return "fogli";
  if (place.id.startsWith("loc:")) return "localita";
  if (place.kind === "strada") return "strade";
  if (place.kind === "edificio") return "edifici";
  if (place.kind === "quartiere") return "quartieri";
  return "microaree";
}

// One institutional occurrence per act or meeting, even if several agenda
// items mention the same place. An agenda entry does not certify a debate.
function attentionKey(r: CivicRecord): string | undefined {
  if (geoMode(r) !== "diretto") return;
  if (r.kind === "delibera" || r.kind === "determina" || r.kind === "atto")
    return r.id;
  if (
    (r.kind === "consiglio" || r.kind === "commissione") &&
    (r.sessionEvidence === "agenda" || r.sessionEvidence === "discussion")
  ) {
    return r.relations?.find((k) => k.startsWith("seduta:")) ?? r.id;
  }
  return undefined;
}
function demandKey(r: CivicRecord): string | undefined {
  if (geoMode(r) !== "diretto") return;
  if (
    r.kind === "proposta" ||
    (r.kind === "segnalazione" && !r.id.startsWith("segnalazione:notte:"))
  )
    return r.id;
  return undefined;
}

export const memoryGroups = {
  attenzione: "Atti e sedute",
  richieste: "Richieste civiche",
  segnalazioni: "Segnalazioni e monitoraggi",
  impegni: "Impegni di mandato",
  risorse: "Progetti con fondi PNRR",
  conclusi: "Lotti conclusi",
  discussioni: "Discussioni documentate",
} as const;
export type MemoryGroup = keyof typeof memoryGroups;
export function inGroup(r: CivicRecord, group: MemoryGroup) {
  switch (group) {
    case "attenzione":
      return !!attentionKey(r);
    case "richieste":
      return !!demandKey(r);
    case "segnalazioni":
      return r.kind === "segnalazione" || r.kind === "monitoraggio";
    case "impegni":
      return r.kind === "programma";
    case "risorse":
      return r.kind === "progetto" && !!r.funding;
    case "conclusi":
      return r.kind === "contratto" && r.phase === "realizzato";
    case "discussioni":
      return r.sessionEvidence === "discussion";
  }
}
function distinct(
  records: CivicRecord[],
  key: (r: CivicRecord) => string | undefined,
) {
  return new Set(records.map(key).filter(Boolean)).size;
}

// The visible register includes individual agenda items. Deduplicate them
// by session again within each time bucket, using the same definitions.
export function activitySeries(records: CivicRecord[], monthly: boolean) {
  const groups = new Map<string, CivicRecord[]>();
  for (const record of records) {
    if (!attentionKey(record) && !demandKey(record)) continue;
    const period = record.date?.slice(0, monthly ? 7 : 4) ?? "nd";
    if (!groups.has(period)) groups.set(period, []);
    groups.get(period)!.push(record);
  }
  return [...groups]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([period, group]) => ({
      period,
      attention: distinct(group, attentionKey),
      requests: distinct(group, demandKey),
    }));
}

type UnitMap = Map<string, Set<string>>;
/** A meeting has many records: a place that comes back in a debate counts once. */
function addUnit(units: UnitMap, key: string | undefined, ids: string[]) {
  if (!key || !ids.length) return;
  const set = units.get(key) ?? new Set<string>();
  for (const id of ids) set.add(id);
  units.set(key, set);
}

// Fractional counting applies to shares only. The profile always shows the
// complete document in each relevant place. No splitting of actual euros.
function allocate(units: UnitMap, weigh: (ids: Set<string>) => Map<string, number>) {
  const weights = new Map<string, number>();
  for (const ids of units.values()) {
    const areas = weigh(ids);
    const total = [...areas.values()].reduce((n, weight) => n + weight, 0);
    for (const [id, weight] of areas)
      weights.set(id, (weights.get(id) ?? 0) + weight / total);
  }
  return weights;
}
function share(value: number, total: number): number | null {
  return total > 0 ? (100 * value) / total : null;
}
function difference(a: number | null, b: number | null) {
  return a === null || b === null ? null : a - b;
}

const money = (values: number[]) =>
  values.length
    ? values.reduce((n, value) => n + Math.round(value * 100), 0) / 100
    : null;
export function projectTotals(records: CivicRecord[]) {
  const ledger = new Map<string, CivicRecord>();
  for (const r of records) {
    if (
      r.kind !== "progetto" ||
      !r.funding ||
      r.id !== "progetto:" + r.funding.cup
    )
      continue;
    ledger.set(r.funding.cup, r);
  }
  const projects = [...ledger.values()];
  const finance = projects.map((p) => p.funding!);
  const payments = finance.flatMap((f) => (f.paid != null ? [f.paid] : []));
  const dates = new Set(finance.map((f) => f.asOf));
  const asOf = dates.size === 1 ? finance[0].asOf : null;
  return {
    projects,
    asOf,
    funded: asOf ? money(finance.map((f) => f.funded)) : null,
    paid: asOf ? money(payments) : null,
    paidCount: payments.length,
  };
}

export function territoryComparison(
  data: CivicIndex,
  query: URLSearchParams,
  level: TerritoryLevel,
) {
  const filters = new URLSearchParams(query);
  filters.delete("luogo");
  const rows = filterAtlas(data, filters);
  const grouped = new Map<string, CivicRecord[]>();
  const administrative: UnitMap = new Map(),
    demand: UnitMap = new Map();
  const members = Object.values(data.places).filter(
    (p) => territoryLevel(p) === level,
  );
  const pool = new Set(members.map((p) => p.id));
  const withPopulation = new Set(
    members
      .filter((p) => (data.population?.byPlace[p.id]?.population ?? 0) > 0)
      .map((p) => p.id),
  );
  const populationTotal = [...withPopulation].reduce(
    (n, id) => n + data.population!.byPlace[id].population!,
    0,
  );
  for (const row of rows) {
    const ids = placeIdsForRecord(data, row).filter((id) => pool.has(id));
    for (const id of ids) {
      if (!grouped.has(id)) grouped.set(id, []);
      grouped.get(id)!.push(row);
    }
    // Zones are weighed on the places of the whole unit, once they are all known.
    const areas = level !== "zone" ? ids : ids.length ? row.placeIds : [];
    addUnit(administrative, attentionKey(row), areas);
    addUnit(demand, demandKey(row), areas);
  }
  const weigh = (ids: Set<string>) =>
    level === "zone" ? zoneWeights(data, ids) : new Map([...ids].map((id) => [id, 1]));
  const attentionWeights = allocate(administrative, weigh);
  const demandWeights = allocate(demand, weigh);
  // Denominator restricted to the same set of places with positive observed
  // population. Preserve weights assigned outside that set as exclusions.
  const comparableAttention = [...withPopulation].reduce(
    (n, id) => n + (attentionWeights.get(id) ?? 0),
    0,
  );
  const totals = {
    attention: administrative.size,
    requests: demand.size,
    population: populationTotal,
    comparableAttention,
    withPopulation: withPopulation.size,
    areas: members.length,
    represented: grouped.size,
    documents: rows.length,
  };
  return members.map((place) => {
    const id = place.id;
    const records = grouped.get(id) ?? [];
    const population = data.population?.byPlace[id];
    const residents = population?.population ?? null;
    const weightedAttention = attentionWeights.get(id) ?? 0;
    const weightedRequests = demandWeights.get(id) ?? 0;
    const attentionShare = share(weightedAttention, totals.attention);
    const demandShare = share(weightedRequests, totals.requests);
    const comparableShare = withPopulation.has(id)
      ? share(weightedAttention, comparableAttention)
      : null;
    const populationShare = withPopulation.has(id)
      ? share(residents!, populationTotal)
      : null;
    const projects = projectTotals(records);
    const substantive = weightedAttention > 0 || weightedRequests > 0;
    const attention = distinct(records, attentionKey);
    const requests = distinct(records, demandKey);
    return {
      place,
      level,
      records,
      totals,
      population,
      residents,
      attention,
      requests,
      weightedAttention,
      weightedRequests,
      attentionShare,
      demandShare,
      populationShare,
      comparableShare,
      // Do not turn two missing series into a fictitious match. Only a
      // population-bearing geography can yield an inhabitant-based measure.
      demandGap:
        substantive &&
        members.length > 1 &&
        comparableBase(totals.attention) &&
        comparableBase(totals.requests)
          ? difference(attentionShare, demandShare)
          : null,
      populationGap:
        withPopulation.size > 1 && comparableBase(comparableAttention)
          ? difference(comparableShare, populationShare)
          : null,
      perThousand:
        residents != null &&
        residents >= minimumResidents &&
        comparableBase(comparableAttention)
          ? (1000 * weightedAttention) / residents
          : null,
      sessions: distinct(records, (r) =>
        r.sessionEvidence ? attentionKey(r) : undefined,
      ),
      discussions: records.filter((r) => inGroup(r, "discussioni")).length,
      commitments: records.filter((r) => inGroup(r, "impegni")).length,
      reports: records.filter((r) => inGroup(r, "segnalazioni")).length,
      delivered: distinct(records, (r) =>
        inGroup(r, "conclusi") ? r.id : undefined,
      ),
      linked: records.filter((r) => geoMode(r) === "collegato").length,
      ...projects,
    };
  });
}
export type TerritoryProfile = ReturnType<typeof territoryComparison>[number];
export function territoryProfile(
  data: CivicIndex,
  query: URLSearchParams,
  id: string,
): TerritoryProfile {
  if (!Object.hasOwn(data.places, id))
    throw new Error("Luogo assente dall’indice");
  return territoryComparison(data, query, territoryLevel(data.places[id])).find(
    (p) => p.place.id === id,
  )!;
}
