import type { SpatialScope, StreetAreaIndex } from "./street-areas";

export const recentContextMethod = "anncsu-recent-aggregate-context";
export type RecentStreetContext = {
  date: string;
  verifiedAt: string;
  url: string;
  sha256: string;
  rows: { odonymId: string; areaId: string; scope: SpatialScope }[];
};

type Receipt = {
  schemaVersion: string;
  source: {
    url: string;
    edition: string;
    sha256: string;
    verifiedAt: string;
    licence: string;
  };
  inputs: {
    microSha256: string;
    censusGeometrySha256: string;
    registerSha256: string;
  };
  baseline: {
    unresolvedRoads: number;
    registeredRoads: number;
    reviewedCandidates: number;
    acceptedRoads: number;
    acceptedAssociations: number;
  };
  entries: {
    id: string;
    label: string;
    sourceAddresses: number;
    distinctPositions: number;
    sameAccessKeys: number;
    previousStatus: string;
    aggregateSections: string[];
    areas: string[];
  }[];
};
type Micro = {
  audit: { civicsDate: string };
  sources: {
    anncsu: string;
    anncsuSha256: string;
    displaySha256: string;
    licence: string;
  };
  roads: Record<string, [string, string, number][]>;
};
type CensusFeature = {
  properties: {
    sezione_censimento_id: string;
    istat_location_2021: { loc21_id: string; tipo_loc: number };
  };
};

/** Validate the aggregate receipt against the independently published micro
 * distribution and the frozen prior register. No address points leave the
 * offline audit. A changed input requires a new reviewed receipt. */
export function readRecentStreetContext(
  candidate: unknown,
  micro: Micro,
  registerCsv: string,
  census: CensusFeature[],
  baseline: StreetAreaIndex,
  hashes: Receipt["inputs"],
): RecentStreetContext {
  const r = candidate as Receipt;
  const fail = (why: string): never => {
    throw Error("Recent ANNCSU context: " + why);
  };
  if (
    !r ||
    r.schemaVersion !== "anncsu-recent-context.v1" ||
    !r.source ||
    !r.inputs ||
    !r.baseline ||
    !Array.isArray(r.entries)
  )
    fail("schema");
  if (
    r.source.url !== micro.sources.anncsu ||
    r.source.edition !== micro.audit.civicsDate ||
    r.source.sha256 !== micro.sources.anncsuSha256 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(r.source.verifiedAt) ||
    r.source.verifiedAt < r.source.edition ||
    !/^[a-f0-9]{64}$/.test(r.source.sha256) ||
    r.source.licence !== "https://creativecommons.org/licenses/by/4.0/"
  )
    fail("source");
  if (
    r.inputs.microSha256 !== hashes.microSha256 ||
    r.inputs.registerSha256 !== hashes.registerSha256 ||
    r.inputs.censusGeometrySha256 !== hashes.censusGeometrySha256 ||
    micro.sources.displaySha256 !== hashes.censusGeometrySha256
  )
    fail("input edition");
  // The baseline count is historical audit metadata; unrelated documentary
  // additions must not invalidate an otherwise unchanged source receipt.
  if (
    r.baseline.registeredRoads !== baseline.coverage.roads ||
    r.entries.length !== r.baseline.acceptedRoads ||
    r.baseline.reviewedCandidates < r.entries.length
  )
    fail("baseline");
  const register = new Map<string, { name: string; count: number }>();
  const names = new Map<string, number>();
  for (const line of registerCsv.trim().split(/\r?\n/).slice(1)) {
    const [mun, istat, id, , name, , count] = line.split(";");
    if (
      mun !== "M208" ||
      istat !== "079160" ||
      !name ||
      !/^\d+$/.test(count) ||
      register.has("anncsu:" + id)
    )
      fail("register row");
    register.set("anncsu:" + id, { name, count: Number(count) });
    names.set(name, (names.get(name) ?? 0) + 1);
  }
  const sections = new Map(
    census.map((f) => [
      f.properties.sezione_censimento_id,
      f.properties.istat_location_2021,
    ]),
  );
  if (sections.size !== census.length) fail("duplicate section");
  const unresolved = new Set(baseline.unresolvedIds);
  const dispositions = new Map(
    baseline.spatial?.dispositions.map((k) => [k.odonymId, k.status]),
  );
  const seen = new Set<string>();
  const rows: RecentStreetContext["rows"] = [];
  let auditedAssociations = 0;
  for (const a of r.entries) {
    const old = register.get(a.id);
    if (
      !old ||
      old.name !== a.label ||
      names.get(a.label) !== 1 ||
      seen.has(a.id) ||
      (unresolved.has(a.id) && dispositions.get(a.id) !== a.previousStatus) ||
      a.previousStatus !== "disconnected-positions" ||
      !Number.isInteger(a.sourceAddresses) ||
      a.sourceAddresses !== old.count ||
      a.sameAccessKeys !== a.sourceAddresses ||
      !Number.isInteger(a.distinctPositions) ||
      a.distinctPositions < 3 ||
      a.distinctPositions > a.sourceAddresses
    )
      fail("identity or support " + a.id);
    seen.add(a.id);
    const aggregate = micro.roads[a.label];
    if (
      !aggregate ||
      !aggregate.length ||
      aggregate.some(
        (x) =>
          x.length !== 3 ||
          !sections.has(x[0]) ||
          !Number.isInteger(x[2]) ||
          x[2] < 1,
      ) ||
      new Set(aggregate.map((x) => x[0] + "|" + x[1])).size !==
        aggregate.length ||
      aggregate.reduce((s, x) => s + x[2], 0) !== a.sourceAddresses
    )
      fail("aggregate count " + a.id);
    const secs = [...new Set(aggregate.map((x) => x[0]))].sort();
    if (JSON.stringify(secs) !== JSON.stringify(a.aggregateSections))
      fail("section set " + a.id);
    const locs = new Set(secs.map((x) => sections.get(x)!.loc21_id));
    const allowed: string[] = [];
    if (secs.length === 1) allowed.push("sez:" + secs[0]);
    if (locs.size === 1 && secs.every((x) => sections.get(x)!.tipo_loc !== 4))
      allowed.push("loc:" + [...locs][0]);
    if (
      !allowed.length ||
      !Array.isArray(a.areas) ||
      JSON.stringify(allowed) !== JSON.stringify(a.areas)
    )
      fail("area scope " + a.id);
    auditedAssociations += allowed.length;
    // If a later independent source has already linked this road, do not add
    // a duplicate recovery. The audited older receipt remains reproducible.
    if (!unresolved.has(a.id)) continue;
    for (const areaId of allowed)
      rows.push({
        odonymId: a.id,
        areaId,
        scope: areaId.startsWith("sez:")
          ? "census-section-context"
          : "statistical-locality-context",
      });
  }
  if (auditedAssociations !== r.baseline.acceptedAssociations)
    fail("association total");
  return {
    date: r.source.edition,
    verifiedAt: r.source.verifiedAt,
    url: r.source.url,
    sha256: r.source.sha256,
    rows,
  };
}
