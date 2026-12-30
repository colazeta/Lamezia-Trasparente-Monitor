import type { CivicIndex, GeoMatch } from "./civicAtlas";
import type { Zone } from "./atlante/zone";
import { zonaDiSezione, zoneCitta } from "./zoneCitta";

export const zonaPrefix = "zona:";
/** Un luogo appartiene a una zona se almeno un quarto della sua area ci cade dentro. */
export const QUOTA_MINIMA = 0.25;

const counts = ["sections", "covered", "previousCovered", "matched"] as const;
const people = [
  "population",
  "previous",
  "children",
  "seniors",
  "comparablePopulation",
  "comparablePrevious",
] as const;

/**
 * Porta l’indice civico alle zone del catalogo: ogni luogo citato dice in
 * quali zone cade, ogni zona è un luogo con i suoi residenti.
 */
export function withZones(
  index: CivicIndex,
  data: Pick<Zone, "luoghi">,
): CivicIndex {
  const ids = zoneCitta.map((z) => zonaPrefix + z.id);
  const places: Record<string, GeoMatch> = {};
  for (const z of zoneCitta) {
    places[zonaPrefix + z.id] = {
      id: zonaPrefix + z.id,
      label: z.nome,
      kind: "zona",
      confidence: "alta",
      source: "Zone di ’a Lumera, su sezioni ISTAT 2021",
      sourceUrl: "/zone/" + z.id,
      precision: "centroide",
      lat: z.lat,
      lon: z.lon,
    };
  }
  for (const [id, place] of Object.entries(index.places)) {
    if (id.startsWith(zonaPrefix)) continue;
    const share = Object.hasOwn(data.luoghi, id) ? data.luoghi[id] : undefined;
    const zones =
      share === undefined
        ? []
        : typeof share === "number"
          ? [ids[share]]
          : share.flatMap(([z, part]) => (part >= QUOTA_MINIMA ? [ids[z]] : []));
    places[id] = zones.length ? { ...place, zoneIds: zones } : place;
  }
  if (!index.population) return { ...index, places };
  const byPlace = { ...index.population.byPlace };
  for (const id of ids) delete byPlace[id];
  for (const [id, area] of Object.entries(index.population.byPlace)) {
    const zone = id.startsWith("sez:") && zonaDiSezione(id.slice(4));
    if (!zone) continue;
    const key = zonaPrefix + zone.id;
    const total = (byPlace[key] ??= {
      sections: 0,
      covered: 0,
      previousCovered: 0,
      matched: 0,
      population: null,
      previous: null,
      children: null,
      seniors: null,
      comparablePopulation: null,
      comparablePrevious: null,
    });
    for (const k of counts) total[k] += area[k];
    for (const k of people)
      if (area[k] !== null) total[k] = (total[k] ?? 0) + area[k];
  }
  return { ...index, places, population: { ...index.population, byPlace } };
}
