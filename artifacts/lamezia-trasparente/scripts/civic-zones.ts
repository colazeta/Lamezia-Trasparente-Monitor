import { readFileSync } from "node:fs";
import type { AnalysisZones } from "../../../lib/civic-atlas/src/zones";
import { zoneKey } from "../../../lib/civic-atlas/src/zones";
import catalogue from "../../../data/processed/territorio/zone_analisi_lamezia.json";
import { populationOf, type CensusFeature } from "./civic-population";
import { minima } from "../src/lib/atlante/regole";

type Share = number | string | [zone: number, share: number][];

/**
 * The zones of the catalogue in the terms of the civic index. Same file and
 * same rules as the Atlante and the zone pages: nothing is decided here.
 */
export function analysisZones(
  placeIds: readonly string[],
  census: readonly CensusFeature[],
): AnalysisZones {
  const { zone } = catalogue;
  const { luoghi } = JSON.parse(
    readFileSync(new URL("../public/data/atlante/zone.json", import.meta.url), "utf8"),
  ) as { luoghi: Record<string, Share> };
  const sections = new Map(
    census.map((f) => [Number(f.properties.sezione_censimento_id.slice(6)), f]),
  );
  const residents = zone.map((z) => populationOf(z.sezioni.map((n) => sections.get(n)!)));
  /** «A Nicastro»: every zone of the old town, by residents. */
  const sharesOfTown = (letters: string) =>
    zone.flatMap((z, i) => letters.includes(z.comune) ? [[i, residents[i].population ?? 0] as const] : []);
  const links: AnalysisZones["links"] = {};
  const towns: AnalysisZones["towns"] = {};
  for (const id of placeIds) {
    if (!Object.hasOwn(luoghi, id)) continue;
    const share = luoghi[id];
    if (typeof share === "string") towns[id] = share;
    const parts = typeof share === "string" ? sharesOfTown(share)
      : typeof share === "number" ? [[share, 1] as const]
      : share.filter(([, n]) => n >= minima(id));
    const total = parts.reduce((n, [, part]) => n + part, 0);
    if (total) links[id] = parts.map(([i, n]) => [zoneKey(zone[i].id), n / total]);
  }
  return {
    places: Object.fromEntries(zone.map((z) => [zoneKey(z.id), {
      id: zoneKey(z.id),
      label: z.nome,
      kind: "zona" as const,
      confidence: "alta" as const,
      source: "Catalogo delle zone di ’a Lumera, confini del progetto",
      sourceUrl: "/zone/" + z.id,
    }])),
    population: Object.fromEntries(zone.map((z, i) => [zoneKey(z.id), residents[i]])),
    links,
    towns,
  };
}
