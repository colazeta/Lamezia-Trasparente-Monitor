import type { GeoMatch } from "./geography";
import type { PopulationArea } from "./population";
import type { CivicIndex, CivicRecord } from "./types";

/**
 * The analysis zones, the unit used to add up and compare. They stay out of
 * `places`: a zone is not a place named by a source, so it never becomes a
 * marker, a mention or a gap in the register.
 *
 * Catalogue: data/processed/territorio/zone_analisi_lamezia.json
 * Method: docs/geo/zone-di-analisi.md
 */
export type AnalysisZones = {
  places: Record<string, GeoMatch>;
  population: Record<string, PopulationArea>;
  /** Share of each registered place in each zone. Shares of a place add up to one. */
  links: Record<string, [zone: string, share: number][]>;
};
export const zoneKey = (id: string) => "zona:" + id;
export const isZone = (id: string) => id.startsWith("zona:");
/** The page of a zone. */
export const zoneHref = (key: string) => "/zone/" + key.slice(5);

/** A place of the register or an analysis zone. */
export function entity(data: CivicIndex, id: string): GeoMatch | undefined {
  const source = isZone(id) ? data.zones?.places : data.places;
  return source && Object.hasOwn(source, id) ? source[id] : undefined;
}

/**
 * How a record is divided among the zones: first among its places, then each
 * place among its zones. «A Nicastro» has no zone, so it adds nothing.
 */
export function zoneShares(data: CivicIndex, record: CivicRecord) {
  const shares = new Map<string, number>();
  const located = record.placeIds.flatMap((id) => {
    const links = data.zones?.links;
    return links && Object.hasOwn(links, id) ? [links[id]] : [];
  });
  for (const links of located)
    for (const [zone, share] of links)
      shares.set(zone, (shares.get(zone) ?? 0) + share / located.length);
  return shares;
}
