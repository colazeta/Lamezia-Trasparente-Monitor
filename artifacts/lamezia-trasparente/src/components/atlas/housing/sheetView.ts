import { median } from "./model";
import type { Row } from "./changeModel";

export const tone = (n: number | null) =>
  n == null ? "na" : n > 0 ? "up" : n < 0 ? "down" : "flat";
export const filters = {
  all: "Tutti",
  up: "In aumento",
  down: "In calo",
  flat: "Stabili",
  na: "Senza confronto",
  changed: "Cambio zona OMI",
};
export type Filter = keyof typeof filters;
export function readFilter(q: URLSearchParams): Filter {
  const name = q.get("esito") ?? "";
  return Object.hasOwn(filters, name) ? (name as Filter) : "all";
}
export const matches = (r: Row, f: Filter) =>
  f === "all" || (f === "changed" ? r.changed > 0 : tone(r.change) === f);

export function overview(rows: Row[]) {
  const counts = {
    all: rows.length,
    up: 0,
    down: 0,
    flat: 0,
    na: 0,
    changed: 0,
  };
  const values: number[] = [];
  for (const r of rows) {
    counts[tone(r.change)]++;
    if (r.change != null) values.push(r.change);
    if (r.changed) counts.changed++;
  }
  return { counts, valid: values.length, mid: median(values) };
}
export function displayed(rows: Row[], filter: Filter, sort: string) {
  return rows
    .filter((r) => matches(r, filter))
    .sort((a, b) => {
      if (sort === "abc")
        return a.name.localeCompare(b.name, "it", { numeric: true });
      if (a.change == null || b.change == null)
        return Number(a.change == null) - Number(b.change == null);
      const delta =
        sort === "euros"
          ? Math.abs(b.diff!) - Math.abs(a.diff!)
          : sort === "asc"
            ? a.change - b.change
            : b.change - a.change;
      return delta || (b.included ?? 0) - (a.included ?? 0);
    });
}

// Illustrative sheets only. Keep the full set in the table and on the map.
export function highlights(rows: Row[], filter: Filter) {
  const valid = rows.filter(
    (r) => r.change != null && (r.included == null || r.included >= 10),
  );
  const sorted = displayed(valid, filter, filter === "down" ? "asc" : "desc");
  if (filter !== "all") return sorted.slice(0, 4);
  const up = sorted.filter((r) => r.change! > 0);
  const down = displayed(sorted, "down", "asc");
  const a = up.slice(0, Math.max(2, 4 - down.length));
  return [
    ...a,
    ...down.slice(0, 4 - a.length),
    ...sorted.filter((r) => r.change === 0),
  ].slice(0, 4);
}
