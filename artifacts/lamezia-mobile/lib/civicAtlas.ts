import { PUBLIC_SITE_ORIGIN } from "../../lamezia-trasparente/src/data/publicRoutes";
import { distribution, placeIdsForRecord } from "../../../lib/civic-atlas/src/query";
import type { CivicIndex } from "../../../lib/civic-atlas/src/types";

// The app's Expo host serves the API, not necessarily the public website.
// Never use a document URL from the feed to construct a navigation target.
export const atlasUrl = PUBLIC_SITE_ORIGIN + "/data/atlante-civico.json";
export type AtlasMode = "luogo" | "argomento";

export function atlasLink(mode: AtlasMode, id: string, map = false) {
  const route = map ? "/atlante-territoriale?menzioni=1&" : "/temi?";
  return PUBLIC_SITE_ORIGIN + route + mode + "=" + encodeURIComponent(id);
}

export function atlasRows(index: CivicIndex) {
  if (
    !index?.version?.startsWith("1+") ||
    !index.places ||
    !Array.isArray(index.records)
  ) {
    throw new Error("Edizione dell’atlante non riconosciuta");
  }
  const themes = new Map<string, string>();
  const onMap = new Set<string>();
  const hasMap = (id: string) => {
    const place = index.places[id];
    return !!place.bounds || (place.lat != null && place.lon != null);
  };
  for (const row of index.records) {
    const mapped = placeIdsForRecord(index, row).some(hasMap);
    for (const theme of row.themes) {
      themes.set(theme.id, theme.label);
      if (mapped) onMap.add(theme.id);
    }
  }
  // Apply the same ancestor and distinct-reference rules as both web atlases.
  return {
    luogo: distribution(index.records, (r) => placeIdsForRecord(index, r)).map(
      ([id, count]) => {
        const { label, kind } = index.places[id];
        return {
          id, count, label,
          kind: kind === "localita" ? "località" : kind,
          map: hasMap(id),
        };
      },
    ),
    argomento: distribution(index.records, (r) => r.themes.map((t) => t.id)).map(
      ([id, count]) => ({
        id, count, label: themes.get(id)!, kind: "", map: onMap.has(id),
      }),
    ),
  };
}

export async function fetchAtlasRows(signal: AbortSignal) {
  const response = await fetch(atlasUrl, { signal, cache: "no-cache" });
  if (!response.ok) throw new Error("Atlante non disponibile");
  return atlasRows(await response.json());
}

const fold = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim();

export function searchAtlas(rows: ReturnType<typeof atlasRows>[AtlasMode], query: string) {
  const words = fold(query).split(" ");
  return rows.filter(({ label, kind }) => {
    const name = fold(kind + " " + label);
    return words.every((word) => name.includes(word));
  });
}
