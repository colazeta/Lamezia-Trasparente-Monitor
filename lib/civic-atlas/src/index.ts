import { classifyCivic, CIVIC_CLASSIFICATION_VERSION } from "./classification";
import { geoEntity, resolveGeography, type GeoMatch } from "./geography";
import { sections } from "./geo-data.generated";
import { sectionAreas } from "./geo-sections";
import type { CivicIndex, CivicInput, CivicRecord } from "./types";

export const civicAtlasVersion = "1+" + CIVIC_CLASSIFICATION_VERSION;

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
    places[place.id] = geoEntity(place.id) ?? place;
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
    if (!rows.some((row) => row.noGeo)) {
      const explicit = unique(rows.flatMap((row) => row.geoIds ?? []));
      const resolved = resolveGeography(text);
      for (const key of explicit) {
        const match = geoEntity(key);
        if (!match) throw new Error("Unknown place in " + id + ": " + key);
        resolved.push(match);
      }
      for (const match of resolved) {
        register(match);
        placeConfidence[match.id] = match.confidence;
      }
    }
    return {
      id,
      kind,
      title,
      href,
      date,
      body,
      sources,
      edition,
      aliases,
      relations,
      ...classification,
      placeIds: Object.keys(placeConfidence),
      placeConfidence,
    } satisfies CivicRecord;
  });
  return {
    version: civicAtlasVersion,
    sourceHash,
    records: sortRecords(records),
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
