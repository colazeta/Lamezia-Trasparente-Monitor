import streets from "@/data/atlas-streets.json";
import { calendar, memoryResources } from "./civicCalendar";
import { zonaInPunto } from "./zonaInPunto";
import type { ZonaCitta } from "./zoneCitta";
import { zoneDiLuogo } from "./zoneDiLuogo";

const known = new Map<string, ZonaCitta | undefined>();
/** La zona di una storia: prima il luogo del repertorio, poi la via, poi la località. */
export function memoryZone(key: string): ZonaCitta | undefined {
  if (known.has(key)) return known.get(key);
  const place = memoryResources.places[key];
  const listed = (place?.atlasIds ?? []).flatMap((id) => zoneDiLuogo(id))[0];
  const bounds = streets.streets.find((s) => s.name === place?.street)?.bounds;
  const zone =
    listed ??
    (bounds
      ? zonaInPunto([
          (bounds[0][0] + bounds[1][0]) / 2,
          (bounds[0][1] + bounds[1][1]) / 2,
        ])
      : place?.locality
        ? zoneDiLuogo("loc:" + place.locality)[0]
        : undefined);
  known.set(key, zone);
  return zone;
}
export const storiesInZone = (zone: string) =>
  calendar.episodes.filter((e) => memoryZone(e.place)?.id === zone);
