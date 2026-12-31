import type { CivicIndex, GeoMatch } from "./civicAtlas";
import { zonaInPunto } from "./zonaInPunto";
import { zonaDiSezione, zoneCitta } from "./zoneCitta";
import { soloComune, zoneDiLuogo, zoneIndicate } from "./zoneDiLuogo";

export const zonaPrefix = "zona:";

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
export function withZones(index: CivicIndex): CivicIndex {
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
    // «A Nicastro»: tutte le sue zone, in proporzione ai residenti.
    if (soloComune(id)) {
      const zone = zoneIndicate([id]).comuni.flatMap((c) => c.zone), residenti = zone.reduce((n, z) => n + z.residenti, 0);
      places[id] = { ...place, townZones: Object.fromEntries(zone.map((z) => [zonaPrefix + z.id, z.residenti / residenti])) };
      continue;
    }
    const known = zoneDiLuogo(id);
    // Un edificio fuori dal repertorio ha comunque una sezione o un punto.
    const own =
      known.length || place.kind !== "edificio"
        ? undefined
        : place.sectionId
          ? zonaDiSezione(place.sectionId)
          : place.precision === "punto" && place.lat != null && place.lon != null
            ? zonaInPunto([place.lat, place.lon])
            : undefined;
    const zones = (known.length ? known : own ? [own] : []).map(
      (z) => zonaPrefix + z.id,
    );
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
