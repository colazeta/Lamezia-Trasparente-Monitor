import { PUBLIC_SITE_ORIGIN } from "../../lamezia-trasparente/src/data/publicRoutes";
import { distribution, placeIdsForRecord } from "../../../lib/civic-atlas/src/query";
import type { CivicIndex } from "../../../lib/civic-atlas/src/types";

// The app's Expo host serves the API, not necessarily the public website.
// Never use a document URL from the feed to construct a navigation target.
export const atlasUrl = PUBLIC_SITE_ORIGIN + "/data/atlante-civico.json";
export const territoryComparisonUrl = PUBLIC_SITE_ORIGIN + "/temi?vista=territori";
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
  // Keep the catalogue separate from the distribution: an unreferenced
  // place remains searchable without adding any occurrence to the counts.
  const counts = distribution(index.records, (r) => placeIdsForRecord(index, r));
  const cited = new Set(counts.map(([id]) => id));
  const placeRow = (id: string, count: number) => {
    const { label, kind } = index.places[id];
    return {
      id, count, label,
      kind: kind === "localita" ? "località" : kind,
      map: hasMap(id),
    };
  };
  const names = new Intl.Collator("it", { numeric: true, sensitivity: "base" });
  return {
    luogo: counts.map(([id, count]) => placeRow(id, count)),
    unreferenced: Object.keys(index.places)
      .filter((id) => !cited.has(id))
      .map((id) => placeRow(id, 0))
      .sort((a, b) => names.compare(a.label, b.label)),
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
  const cleaned = fold(query);
  if (!cleaned) return rows;
  const words = cleaned.split(" ");
  return rows.filter(({ id, label, kind }) => {
    const name = fold(kind + " " + label);
    // Look up a section or cadastral sheet by number, without matching
    // "1" to "10" or "101". Also accept a full census code.
    const numbered = id.startsWith("sez:") || id.startsWith("foglio:");
    return words.every((word) => numbered && /^\d+$/.test(word)
      ? name.split(" ").includes(word) || id.endsWith(":" + word)
      : name.includes(word));
  });
}
