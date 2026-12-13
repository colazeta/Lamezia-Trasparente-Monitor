import { eventSites } from "./geo-events";
import { classifyCivic, CIVIC_CLASSIFICATION_VERSION } from "./classification";
import { geoEntity, resolveGeography, type GeoMatch } from "./geography";
import { sections } from "./geo-data.generated";
import { sectionAreas } from "./geo-sections";
import { withGeoFrame } from "./geo-frames";
import { territorialScope, linkGeography } from "./geo-links";
import type {
  PlaceEvidence,
  CivicIndex,
  CivicInput,
  CivicRecord,
} from "./types";

export const civicAtlasVersion = "1+geo.4+" + CIVIC_CLASSIFICATION_VERSION;

const unique = <T>(values: T[]) => [...new Set(values)];

export function publicLink(url: string) {
  if (
    !url ||
    /\/papca\/display\/|\/data\/public\/albo\/documents\//i.test(url) ||
    /[\u0000-\u001f\\]/.test(url)
  )
    return false;
  if (/^\/(?!\/)/.test(url)) return true;
  try {
    const link = new URL(url);
    return (
      ["https:", "http:"].includes(link.protocol) &&
      !link.username &&
      !link.password
    );
  } catch {
    return false;
  }
}

// A CUP names a project, not the administrative decision that cites it.
function citedIds(text: string) {
  const links: string[] = [];
  for (const match of text
    .toUpperCase()
    .matchAll(
      /\b(C[.]?U[.]?P[.]?|C[.]?I[.]?G[.]?)\s*[:.#–-]?\s*([A-Z0-9]{10,15})\b/g,
    )) {
    const code = match[2];
    if (match[1].includes("U") && /^[A-Z]\d{2}[A-Z]\d{11}$/.test(code))
      links.push("progetto:" + code);
    if (
      match[1].includes("I") &&
      code.length === 10 &&
      /\d/.test(code) &&
      !/^0+$/.test(code)
    )
      links.push("contratto:" + code);
  }
  return links;
}

// Merge only explicitly equivalent identities. Transitive overlaps are common
// when a later Albo edition also carries an archive identifier.
function identityGroups(input: CivicInput[]) {
  const groups = new Map<string, Set<CivicInput>>();
  for (const row of input) {
    const ids = [row.id, ...(row.aliases ?? [])];
    const found = unique(ids.flatMap((id) => groups.get(id) ?? []));
    const group = found[0] ?? new Set<CivicInput>();
    group.add(row);
    for (const other of found.slice(1)) {
      for (const alias of other) {
        group.add(alias);
        for (const id of [alias.id, ...(alias.aliases ?? [])])
          groups.set(id, group);
      }
    }
    for (const id of ids) groups.set(id, group);
  }
  return unique([...groups.values()]);
}

export function buildCivicIndex(
  input: CivicInput[],
  sourceHash: string,
): CivicIndex {
  const places: CivicIndex["places"] = {};
  function register(place: GeoMatch | undefined) {
    if (!place || places[place.id]) return;
    places[place.id] = withGeoFrame(geoEntity(place.id) ?? place);
    if (place.street) register(geoEntity(place.street.id));
    if (place.parentId) register(geoEntity(place.parentId));
  }
  const sectionLookup = Object.fromEntries(
    Object.keys(sections).map((id) => {
      const ids = sectionAreas(id);
      for (const key of ids) register(geoEntity(key));
      return [id, ids];
    }),
  );
  const records = identityGroups(input).map((group) => {
    const rows = [...group].sort(
      (a, b) =>
        Number(b.kind === "delibera") - Number(a.kind === "delibera") ||
        Number(Boolean(b.phase)) - Number(Boolean(a.phase)) ||
        a.id.localeCompare(b.id, "it"),
    );
    const primary = rows[0];
    const { id, kind, title, href, body, date, edition } = primary;
    const funding = primary.funding;
    if (
      funding &&
      (kind !== "progetto" ||
        id !== "progetto:" + funding.cup ||
        !/^[A-Z]\d{2}[A-Z]\d{11}$/.test(funding.cup) ||
        !publicLink(funding.source.url) ||
        !Number.isFinite(funding.funded) ||
        funding.funded <= 0 ||
        (funding.paid != null &&
          (!Number.isFinite(funding.paid) ||
            funding.paid < 0 ||
            funding.paid > funding.funded)) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(funding.asOf) ||
        !Number.isFinite(Date.parse(funding.asOf)) ||
        new Date(funding.asOf).toISOString().slice(0, 10) !== funding.asOf)
    )
      throw new Error("Invalid funding evidence for " + id);
    const sources = [
      ...new Map(
        rows
          .flatMap((r) => r.sources)
          .filter((s) => publicLink(s.url))
          .map((s) => [JSON.stringify([s.url, s.label]), s]),
      ).values(),
    ];
    if (!id || !title.trim() || !publicLink(href) || !sources.length) {
      throw new Error("Missing public evidence for " + id);
    }
    const aliases = unique(
      rows.flatMap((row) => [row.id, ...(row.aliases ?? [])]),
    )
      .filter((key) => key !== id)
      .sort();
    const text = unique(
      rows.flatMap((row) => [row.title, row.text ?? ""]),
    ).join(" · ");
    const relations = unique([
      ...rows.flatMap((row) => row.relations ?? []),
      ...citedIds(text),
    ])
      .filter((key) => key !== id && !aliases.includes(key))
      .sort();
    const classification = classifyCivic({
      ...primary,
      text,
      themeIds: unique(rows.flatMap((row) => row.themeIds ?? [])),
    });
    const placeConfidence: CivicRecord["placeConfidence"] = {};
    const placeEvidence: Record<string, PlaceEvidence> = {};
    const blocked = rows.some((row) => row.noGeo);
    const add = (match: GeoMatch, evidence: PlaceEvidence) => {
      if (placeConfidence[match.id]) return;
      register(match);
      placeConfidence[match.id] =
        evidence.method === "intersezione" ? "media" : match.confidence;
      placeEvidence[match.id] = evidence;
    };
    const exact = (key: string) => {
      const match = geoEntity(key);
      if (!match) throw new Error("Unknown place in " + id + ": " + key);
      return match;
    };
    if (!blocked) {
      // Preserve direct evidence before adding structured fields. No text
      // extracted for geography can affect topics, status, or public titles.
      for (const row of rows) {
        const source = row.sources.find((s) => publicLink(s.url)) ?? sources[0];
        for (const match of resolveGeography(
          [row.title, row.text ?? ""].join(" · "),
        ))
          add(match, { method: "testo", source });
        for (const key of row.geoIds ?? [])
          add(exact(key), { method: "repertorio", source });
      }
      for (const hint of rows.flatMap((row) => [
        ...(row.geoHints ?? []),
        ...eventSites(row),
      ])) {
        if (!publicLink(hint.source.url) || !hint.source.label.trim()) continue;
        const matches = hint.placeId
          ? [exact(hint.placeId)]
          : resolveGeography(hint.text);
        for (const match of matches)
          add(match, { method: hint.method, source: hint.source });
      }
    }
    const scope = Object.keys(placeConfidence).length
      ? { geoScope: "locale" as const }
      : territorialScope(
          title,
          rows.some((row) => !!row.citywide),
          blocked,
        );
    return {
      id,
      kind,
      title,
      href,
      date,
      body,
      sources,
      edition,
      ...(funding && !blocked && { funding }),
      ...(primary.proponent &&
        !blocked &&
        kind === "proposta" && { proponent: primary.proponent }),
      ...(primary.firstReported &&
        !blocked && { firstReported: primary.firstReported }),
      ...(primary.reportStatus &&
        !blocked && { reportStatus: primary.reportStatus }),
      ...(primary.sessionEvidence && {
        sessionEvidence: primary.sessionEvidence,
      }),
      aliases,
      relations,
      ...classification,
      ...scope,
      placeEvidence,
      placeIds: Object.keys(placeConfidence),
      placeConfidence,
    } satisfies CivicRecord;
  });
  const linked = linkGeography(records);
  for (const row of linked)
    for (const id of row.placeIds) register(geoEntity(id));
  return {
    version: civicAtlasVersion,
    sourceHash,
    records: sortRecords(linked),
    places,
    sections: sectionLookup,
  };
}

export function sortRecords(records: CivicRecord[]) {
  return records.sort(
    (a, b) =>
      (b.date ?? "").localeCompare(a.date ?? "") ||
      a.id.localeCompare(b.id, "it"),
  );
}

// Recalculate indirect associations against the currently published edition.
// Keeping the previously inferred locations would defeat a correction or withdrawal.
export function reconcileGeography(data: CivicIndex): CivicIndex {
  const records = linkGeography(data.records);
  const places = { ...data.places };
  function include(id: string) {
    if (places[id]) return;
    const match = geoEntity(id);
    if (!match) throw new Error("Unknown place " + id);
    places[id] = withGeoFrame(match);
    if (match.street) include(match.street.id);
    if (match.parentId) include(match.parentId);
  }
  for (const record of records) for (const id of record.placeIds) include(id);
  return { ...data, records, places };
}
