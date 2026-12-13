import type { CivicIndex, CivicRecord } from "./types";

export const civicPhases = {
  menzione: "Menzione",
  proposto: "Proposto",
  deliberato: "Deliberato",
  finanziato: "Finanziato",
  realizzato: "Realizzato",
} as const;

export function placeIdsForRecord(data: CivicIndex, record: CivicRecord) {
  const ids = new Set(record.placeIds);
  for (const id of ids) {
    const parent = data.places[id]?.parentId;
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

export function linkedRecords(rows: CivicRecord[], ref: string) {
  const subjects = rows.filter((row) => identity(row).includes(ref));
  const keys = new Set([
    ref,
    ...subjects.flatMap((r) => [...identity(r), ...(r.relations ?? [])]),
  ]);
  return rows.filter((r) =>
    [...identity(r), ...(r.relations ?? [])].some((id) => keys.has(id)),
  );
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
  const month = query.get("mese");
  const words = fold(query.get("q") || "")
    .split(" ")
    .filter(Boolean);
  return (ref ? linkedRecords(data.records, ref) : data.records).filter(
    (row) => {
      if (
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
          ...identity(row),
          ...(row.relations ?? []),
          ...row.themes.map((t) => t.label),
          ...ids.map((i) => data.places[i]?.label),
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
