import type { GeoMatch } from "./geography";
import { telling } from "./old-towns";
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
  /** Places of which only the old town is known. Their shares follow the residents. */
  towns?: Record<string, string>;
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
 * place among its zones. «A Nicastro» counts for all the zones of Nicastro,
 * unless the record also names a place inside it.
 */
export function zoneShares(data: CivicIndex, record: Pick<CivicRecord, "placeIds">) {
  const shares = new Map<string, number>();
  const { links = {}, towns = {} } = data.zones ?? {};
  const located = telling(record.placeIds.flatMap((id) =>
    Object.hasOwn(links, id)
      ? [{ id, zones: links[id].map(([zone]) => zone), town: Object.hasOwn(towns, id) ? towns[id] : undefined }]
      : [],
  )).map(({ id }) => links[id]);
  for (const links of located)
    for (const [zone, share] of links)
      shares.set(zone, (shares.get(zone) ?? 0) + share / located.length);
  return shares;
}
