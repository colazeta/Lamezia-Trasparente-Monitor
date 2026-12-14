import type { GeoMatch } from "./geography";
import { locations, odonyms, provenance } from "./geo-data.generated";
import { streetAreaSources, streetAreaEvidence, streetAreaReview } from "./street-area-evidence";

export type StreetAreaAssociation = {
  id: string;
  odonymId: string;
  areaId: string;
  source: { label: string; url: string; date: string };
  method: string;
  scope: "declared-locality" | "service-context";
  matchMethod: string;
  reportedLabel: string;
};
export type StreetAreaIndex = {
  edition: string;
  registeredIds: string[];
  associations: StreetAreaAssociation[];
  unresolvedIds: string[];
  unmatchedSourceLabels: typeof streetAreaReview;
  coverage: {
    registered: number; roads: number; linkedOdonyms: number;
    linkedRoads: number; unresolvedRoads: number; neighbourhoods: number;
    statisticalLocalities: number; sourceAssertions: number;
  };
};
export function buildStreetAreaIndex(places: Record<string, GeoMatch>): StreetAreaIndex {
  const registeredIds = Object.keys(odonyms).map(code => "anncsu:" + code).sort();
  const associations: StreetAreaAssociation[] = [];
  const seen = new Set<string>();
  const append = (a: Omit<StreetAreaAssociation, "id">, sourceId: string) => {
    const id = [a.odonymId, a.areaId, sourceId].join("|");
    if (seen.has(id)) throw new Error("Duplicate street-area assertion " + id);
    if (!places[a.odonymId] || !places[a.areaId] || a.odonymId === a.areaId)
      throw new Error("Missing or invalid street-area endpoint " + id);
    if (!["quartiere", "frazione", "localita", "microarea"].includes(places[a.areaId].kind))
      throw new Error("Invalid area type " + id);
    seen.add(id);
    associations.push({ id, ...a });
  };
  for (const id of registeredIds) {
    const [label, parent] = odonyms[id.slice(7)];
    const p = places[id];
    if (!p || p.label !== label) throw new Error("Missing ANNCSU entry " + id);
    if (parent) {
      if (!p.parentId) throw new Error("Unresolved declared locality " + id);
      append({
        odonymId: id, areaId: p.parentId,
        source: {label: provenance.anncsu.source, url: provenance.anncsu.sourceUrl, date: "2026-06-02"},
        method: "anncsu-locality", scope: "declared-locality",
        matchMethod: "official-register-id", reportedLabel: label,
      }, "anncsu-2026-06-02");
    }
  }
  for (const row of streetAreaEvidence) {
    if (places[row.odonymId]?.label !== row.odonym)
      throw new Error("Review changed ANNCSU label " + row.odonymId);
    const { method, ...source } = streetAreaSources[row.sourceId];
    append({
      odonymId: row.odonymId, areaId: row.areaId, source, method,
      scope: "service-context", matchMethod: row.matchMethod,
      reportedLabel: row.reportedLabel,
    }, row.sourceId);
  }
  for (const code of Object.keys(locations)) {
    if (!places["loc:" + code]) throw new Error("Missing ISTAT locality " + code);
  }
  const linked = new Set(associations.map(a => a.odonymId));
  const roads = registeredIds.filter(id => places[id].kind === "strada");
  const linkedRoads = roads.filter(id => linked.has(id)).length;
  return {
    edition: "ANNCSU 2026-06-02 · ISTAT BT 2021",
    registeredIds,
    associations: associations.sort((a,b) => a.id.localeCompare(b.id)),
    unresolvedIds: registeredIds.filter(id => !linked.has(id)),
    unmatchedSourceLabels: streetAreaReview,
    coverage: {
      registered: registeredIds.length, roads: roads.length,
      linkedOdonyms: linked.size, linkedRoads, unresolvedRoads: roads.length - linkedRoads,
      neighbourhoods: Object.values(places).filter(p => p.kind === "quartiere").length,
      statisticalLocalities: Object.keys(locations).length, sourceAssertions: associations.length,
    },
  };
}

// A source assertion is navigable from either end. It is not a polygon or a
// parent relation; never add these links to the roll-up of administrative acts.
export function streetAreaRelations(index: StreetAreaIndex | undefined, id: string) {
  return (index?.associations ?? []).filter(a => a.odonymId === id || a.areaId === id);
}
