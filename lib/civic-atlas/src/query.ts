import type { CivicIndex, CivicRecord } from "./types";

export const civicPhases = {
  menzione: "Menzione",
  proposto: "Proposto",
  deliberato: "Deliberato",
  finanziato: "Finanziato",
  realizzato: "Realizzato",
} as const;

export const geoModes = {
  diretto: "Luogo indicato dalle fonti",
  collegato: "Tramite CUP o CIG",
  comunale: "Ambito comunale",
  generale: "Senza sede locale specifica",
  limitato: "Dati limitati",
  da_verificare: "Da localizzare",
  mappa: "Con posizione in mappa",
  senza_mappa: "Solo nome del luogo",
} as const;

export function geoMode(row: CivicRecord) {
  if (row.placeIds.length)
    return row.placeIds.every((id) => row.placeEvidence?.[id]?.via)
      ? "collegato"
      : "diretto";
  return row.geoScope && row.geoScope !== "locale"
    ? row.geoScope
    : "da_verificare";
}

// Count only the geography of the reference itself. A point or frame for
// the parent district cannot locate an otherwise unmapped street.
export function geoFilters(data: CivicIndex, row: CivicRecord) {
  const mode = geoMode(row);
  if (!row.placeIds.length) return [mode];
  const mapped = row.placeIds.some((id) => {
    const p = data.places[id];
    return p && (p.bounds || (p.lat != null && p.lon != null));
  });
  return [mode, mapped ? "mappa" : "senza_mappa"];
}

/**
 * Zones of the places that a source names, with a weight. A place counts one in
 * each of its zones. «A Nicastro» counts one over all the zones of Nicastro, by
 * residents, unless the source also names a place inside it.
 */
export function zoneWeights(data: CivicIndex, placeIds: Iterable<string>) {
  const named = [...placeIds].flatMap((id) => (Object.hasOwn(data.places, id) ? [data.places[id]] : []));
  const weights = new Map(named.flatMap((p) => p.zoneIds ?? []).map((id) => [id, 1]));
  // The narrowest town first: a wider one that overlaps says nothing more.
  const towns = named.flatMap((p) => (p.townZones ? [Object.entries(p.townZones)] : []))
    .sort((a, b) => a.length - b.length);
  for (const zones of towns) {
    if (zones.some(([id]) => weights.has(id))) continue;
    for (const [id, share] of zones) weights.set(id, share);
  }
  return weights;
}

export function placeIdsForRecord(data: CivicIndex, record: CivicRecord) {
  const ids = new Set(record.placeIds);
  for (const id of zoneWeights(data, record.placeIds).keys()) ids.add(id);
  for (const id of ids) {
    const p = data.places[id];
    if (
      p?.kind === "edificio" &&
      p.precision === "punto" &&
      record.placeIds.includes(id) &&
      !record.placeEvidence?.[id]?.via
    ) {
      if (p.sectionId && data.places["sez:" + p.sectionId])
        ids.add("sez:" + p.sectionId);
      if (p.sheetId && data.places["foglio:" + p.sheetId])
        ids.add("foglio:" + p.sheetId);
    }
    if (p?.street && data.places[p.street.id]) ids.add(p.street.id);
    const parent = p?.parentId ?? p?.contextId;
    if (parent) ids.add(parent);
  }
  return [...ids];
}

export function recordsForPlace(data: CivicIndex, id: string) {
  return data.records.filter((record) =>
    placeIdsForRecord(data, record).includes(id),
  );
}

export function identity(row: CivicRecord) {
  return [row.id, ...(row.aliases ?? [])];
}

// Keep direct references separate from a shared key. In particular two
// points in the same meeting do not describe the same decision or outcome.
export function recordLinks(rows: CivicRecord[], ref: string) {
  const aliases = new Map<string, string>();
  for (const r of rows) for (const key of identity(r)) aliases.set(key, r.id);
  const canonical = (key: string) => aliases.get(key) ?? key;
  const id = canonical(ref);
  const selected = rows.find((row) => row.id === id);
  const outgoing = new Set((selected?.relations ?? []).map(canonical));
  const links = new Map<CivicRecord, string>();
  for (const r of rows) {
    if (r === selected) {
      links.set(r, "");
      continue;
    }
    const related = (r.relations ?? []).map(canonical);
    const incoming = related.includes(id);
    if (outgoing.has(r.id) || incoming) {
      links.set(
        r,
        !selected
          ? ""
          : outgoing.has(r.id)
            ? incoming
              ? "Rimando reciproco"
              : "Citata nella scheda selezionata"
            : "Cita la scheda selezionata",
      );
      continue;
    }
    const common = related.filter((key) => outgoing.has(key));
    if (!common.length) continue;
    const find = (prefix: string) =>
      common
        .find((key) => key.startsWith(prefix + ":"))
        ?.slice(prefix.length + 1);
    const cig = find("contratto"),
      cup = find("progetto"),
      protocol = find("protocollo");
    let reason = "Riferimento in comune";
    if (cig && /^[A-Z0-9]{10}$/.test(cig)) reason = "Stesso CIG · " + cig;
    else if (cup && /^[A-Z]\d{2}[A-Z]\d{11}$/.test(cup))
      reason = "Stesso CUP · " + cup;
    else if (protocol)
      reason =
        "Stesso protocollo citato · " + protocol.split(":").reverse().join("/");
    else if (find("seduta")) reason = "Stessa scheda di seduta";
    else if (find("filone")) reason = "Stesso filone di proposte";
    else if (find("albo")) reason = "Stesso riferimento all’Albo";
    links.set(r, reason);
  }
  return links;
}

export function linkedRecords(rows: CivicRecord[], ref: string) {
  return [...recordLinks(rows, ref).keys()];
}

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export function filterAtlas(data: CivicIndex, query: URLSearchParams) {
  const ref = query.get("rif");
  const area = query.get("luogo");
  const topic = query.get("argomento");
  const year = query.get("anno");
  const phase = query.get("fase");
  const type = query.get("tipo");
  const mode = query.get("ambito");
  const month = query.get("mese");
  const words = fold(query.get("q") || "")
    .split(" ")
    .filter(Boolean);
  return (ref ? linkedRecords(data.records, ref) : data.records).filter(
    (row) => {
      if (
        (mode &&
          Object.hasOwn(geoModes, mode) &&
          !geoFilters(data, row).includes(mode)) ||
        (type && row.kind !== type) ||
        (phase && row.phase !== phase) ||
        (year && (row.date?.slice(0, 4) || "nd") !== year) ||
        (month && row.date?.slice(0, 7) !== month) ||
        (topic && !row.themes.some((t) => t.id === topic))
      )
        return false;
      const ids = placeIdsForRecord(data, row);
      if (area && (area === "nd" ? ids.length : !ids.includes(area)))
        return false;
      if (!words.length) return true;
      const haystack = fold(
        [
          row.title,
          row.body,
          row.proponent,
          ...identity(row),
          ...(row.relations ?? []),
          ...row.themes.map((t) => t.label),
          ...ids.flatMap((i) => [
            data.places[i]?.label,
            data.places[i]?.sourceLabel,
          ]),
        ].join(" "),
      );
      return words.every((w) => haystack.includes(w));
    },
  );
}

export function distribution(
  rows: CivicRecord[],
  pick: (row: CivicRecord) => string[],
) {
  const counts = new Map<string, number>();
  for (const row of rows)
    for (const key of new Set(pick(row)))
      counts.set(key, (counts.get(key) ?? 0) + 1);
  return [...counts].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "it"),
  );
}
