import { QueryClient, useQuery } from "@tanstack/react-query";
import type { CivicIndex } from "../../../../lib/civic-atlas/src/types";
import { withPublicBasePath } from "./publicBasePath";
import { leggiZone } from "./atlante/zone";
import { withZones } from "./civicZones";

export * from "../../../../lib/civic-atlas/src/types";
export * from "../../../../lib/civic-atlas/src/query";
export type { GeoMatch } from "../../../../lib/civic-atlas/src/geography";

const cache = new QueryClient();
export const atlasUrl = withPublicBasePath("/data/atlante-civico.json");

export async function fetchAtlas(signal: AbortSignal): Promise<CivicIndex> {
  const response = await fetch(atlasUrl, { signal, cache: "no-cache" });
  if (!response.ok) throw new Error("Atlante non disponibile");
  const index = (await response.json()) as CivicIndex;
  if (
    !index?.version?.startsWith("1+") ||
    !Array.isArray(index.records) ||
    !index.places ||
    !index.sections
  )
    throw new Error("Edizione dell’atlante non riconosciuta");
  return index;
}

// Senza il catalogo delle zone l’indice resta consultabile per luogo.
const byZone = async (index: CivicIndex) => {
  const zones = await leggiZone().catch(() => null);
  return zones ? withZones(index, zones) : index;
};

// Both atlases and civic search use the same release. Render it immediately,
// then refresh live services independently of the static host's availability.
export function useCivicAtlas(enabled = true) {
  const edition = useQuery(
    {
      queryKey: [atlasUrl],
      queryFn: async ({ signal }) => byZone(await fetchAtlas(signal)),
      enabled,
      staleTime: 120000,
      refetchInterval: 300000,
      retry: false,
    },
    cache,
  );
  const latest = useQuery(
    {
      queryKey: [atlasUrl, "live", edition.dataUpdatedAt],
      queryFn: async ({ signal }) =>
        byZone(
          await (await import("./civicLive")).refreshAtlas(edition.data!, signal),
        ),
      enabled: enabled && !!edition.data,
      staleTime: 120000,
      retry: false,
    },
    cache,
  );
  return {
    data: latest.data ?? edition.data,
    isLoading: edition.isLoading,
    isError: edition.isError && !edition.data,
    refreshing: latest.isFetching,
    retry: edition.refetch,
  };
}
