import {
  cyclingSnapshots,
  geometry,
  type Data,
} from "@/components/ciclabilita/model";
import { checkedPoints, type PointKey } from "@/lib/spatial/atlasPoints";
import type { MobilityKey } from "@/lib/spatial/atlasView";
import { getSpatialLayer } from "@/lib/spatial/layerRegistry";
import { isAtlasLayerPublicationEligible } from "@/lib/spatial/publicationPolicy";
import { withPublicBasePath } from "@/lib/publicBasePath";

type Point = [number, number];
export type Lines = Point[][];

export const mobilitySources = {
  fermate: getSpatialLayer("bus-stops")!,
  notte: getSpatialLayer("night-priorities")!,
  piste: getSpatialLayer("cycleways")!,
  incidenti: getSpatialLayer("injury-road-segments")!,
};

// The two existing public products have different coordinate orders.
// Reject a broken snapshot instead of drawing a partial or displaced line.
export function mobilityLines(
  key: Exclude<MobilityKey, PointKey>,
  data: unknown,
): Lines {
  const lines: Lines = [];
  if (key === "piste") {
    for (const feature of (data as Data["network"]).features) {
      const { properties } = feature;
      if (
        properties.categoria !== "pista_mappata_osm" ||
        properties.conteggio_piste !== true
      )
        continue;
      if (feature.geometry.type !== "LineString")
        throw Error("Geometria inattesa");
      lines.push(geometry(feature));
    }
  } else {
    for (const { counts, lines: paths } of (data as Data["comparison"])
      .segments) {
      if (
        counts.length !== 3 ||
        !counts.every(([n]) => Number.isSafeInteger(n) && n >= 0)
      )
        throw Error("Serie ACI incompleta");
      if (counts.some(([n]) => n > 0)) {
        if (!paths.length) throw Error("Tratto senza geometria");
        lines.push(...paths);
      }
    }
  }
  if (
    !lines.length ||
    !lines.every(
      (line) =>
        line.length >= 2 &&
        line.every(
          ([lat, lon]) =>
            Number.isFinite(lat) &&
            Number.isFinite(lon) &&
            lat >= 38.8 &&
            lat <= 39.1 &&
            lon >= 16.1 &&
            lon <= 16.5,
        ),
    )
  )
    throw Error("Geometrie non disponibili");
  return lines;
}

async function fetchLayer(key: MobilityKey, signal: AbortSignal) {
  const { id, dataPath } = mobilitySources[key];
  if (!isAtlasLayerPublicationEligible(id) || !dataPath?.startsWith("/"))
    throw Error("Livello non disponibile");
  const response = await fetch(withPublicBasePath(dataPath as `/${string}`), {
    signal,
  });
  if (!response.ok) throw Error("Dati non disponibili");
  return response.json();
}

export async function loadMobilityLines(
  key: Exclude<MobilityKey, PointKey>,
  signal: AbortSignal,
) {
  cyclingSnapshots[key].clear();
  const raw = await fetchLayer(key, signal);
  const lines = mobilityLines(key, raw);
  if (!signal.aborted) cyclingSnapshots[key].save(raw);
  return lines;
}

export async function loadMobilityPoints(key: PointKey, signal: AbortSignal) {
  return checkedPoints(key, await fetchLayer(key, signal));
}
