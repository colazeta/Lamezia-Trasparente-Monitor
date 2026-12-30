import { territoryLevel, type TerritoryProfile } from "@/lib/territoryMemory";
import type { GeoMatch } from "@/lib/civicAtlas";

export const num = (n: number, digits = 0) =>
  n.toLocaleString("it-IT", { maximumFractionDigits: digits, useGrouping: "always" });
export const countLabel = (n: number, singular: string, plural: string) =>
  num(n) + " " + (n === 1 ? singular : plural);
export const percent = (n: number) =>
  n > 0 && n < 0.05 ? "<0,1%" : num(n, 1) + "%";
export const gapText = (n: number) =>
  Math.abs(n) < 1e-8
    ? "0 p.p."
    : Math.abs(n) < 0.05
      ? (n > 0 ? "+" : "−") + "<0,1 p.p."
      : (n > 0 ? "+" : "") + num(n, 1) + " p.p.";
export const euros = (n: number) =>
  n.toLocaleString("it-IT", { style: "currency", useGrouping: "always", currency: "EUR" });
export const compactEuros = (n: number) =>
  n >= 1000000
    ? num(n / 1000000, 2) + " mln €"
    : n >= 1000
      ? num(n / 1000, 1) + " mila €"
      : euros(n);
export const dateLabel = (iso: string) =>
  new Date(iso.slice(0, 10) + "T00:00:00Z").toLocaleDateString("it-IT", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export const indicators = {
  attention: "Atti e sedute",
  requests: "Richieste civiche",
  funded: "Fondi PNRR collegati",
  delivered: "Lotti conclusi",
  demandGap: "Attenzione e richieste",
  populationGap: "Attenzione e residenti",
  perThousand: "Atti e sedute per 1.000 residenti",
} as const;
export type Indicator = keyof typeof indicators;
export const ratio = (key: Indicator) =>
  key === "populationGap" || key === "demandGap";
export function displayValue(row: TerritoryProfile, key: Indicator) {
  const n = row[key];
  if (n === null) return "n.d.";
  if (key === "funded") return compactEuros(n);
  if (ratio(key)) return gapText(n);
  return num(n, 2);
}

export const hasPopulation = (level: string) =>
  level === "zone" || level === "localita" || level === "sezioni";
export function comparisonUrl(
  query: URLSearchParams,
  place?: GeoMatch,
  measure?: Indicator,
) {
  const p = new URLSearchParams(query);
  for (const key of ["pagina", "registro", "cercaArea", "misura"])
    p.delete(key);
  p.set("vista", "territori");
  if (place) {
    p.set("luogo", place.id);
    p.set("livello", territoryLevel(place));
  } else {
    p.delete("luogo");
    p.delete("livello");
  }
  if (measure) p.set("misura", measure);
  return "/temi?" + p;
}
export function profileUrl(query: URLSearchParams, id?: string) {
  const p = new URLSearchParams(query);
  for (const key of [
    "vista",
    "livello",
    "misura",
    "cercaArea",
    "pagina",
    "registro",
    "luogo",
    "conDati",
  ])
    p.delete(key);
  if (id) p.set("luogo", id);
  return "/temi" + (p.size ? "?" + p : "");
}
