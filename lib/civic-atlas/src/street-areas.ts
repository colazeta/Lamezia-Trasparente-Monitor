import type { GeoMatch } from "./geography";
import { locations, odonyms, provenance } from "./geo-data.generated";
import { extraStreetEvidence, extraStreetSource, reviewedStreetEvidence } from "./street-extra-evidence";
import { streetAreaSources, streetAreaEvidence, streetAreaReview } from "./street-area-evidence";

export type StreetAreaAssociation = {
  id: string;
  odonymId: string;
  areaId: string;
  source: { label: string; url: string; date: string };
  method: string;
  scope: "declared-locality" | "service-context" | "document-context" | SpatialScope;
  support?: string;
  confidence?: string;
  additionalSources?: string[];
  matchMethod: string;
  reportedLabel: string;
};
export type SpatialScope = "census-section-context" | "statistical-locality-context" | "cadastral-section-context";
export type SpatialResult = {
  relations: { odonymId: string; areaId: string; scope: SpatialScope; support: string; confidence: string }[];
  dispositions: { odonymId: string; status: string }[];
  references: { named: { odonymId: string; targetId: string }[]; electoral: { odonymId: string; sections: number[]; matchMethod: string }[] };
  audit: Record<string, number>;
};
export const cadastralContexts = {
  "catasto:A": { label: "Sezione catastale A — Nicastro", historicalArea: "quartiere:nicastro", reference: "https://www.regione.calabria.it/dipartimento-agricoltura-aree-interne-e-politiche-di-connessione-territoriale/usi-civici-decreti-dirigenziali-anno-2026/" },
  "catasto:B": { label: "Sezione catastale B — Sambiase", historicalArea: "quartiere:sambiase", reference: "https://www.regione.calabria.it/ambiente-agricoltura-ed-energia/usi-civici/usi-civici-decreti-dirigenziali/usi-civici-decreti-dirigenziali-anno-2025/" },
  "catasto:C": { label: "Sezione catastale C — Sant’Eufemia", historicalArea: "loc:07916010011", reference: "https://www.regione.calabria.it/ambiente-agricoltura-ed-energia/usi-civici/usi-civici-decreti-dirigenziali/usi-civici-decreti-dirigenziali-anno-2025/" },
} as const;
export const electoralSource = "https://www.comune.lamezia-terme.cz.it/s3prod/uploads/ckeditor/attachments/1/2/3/0/3/0/Stradario_elettorale.pdf";
export type StreetAreaIndex = {
  edition: string;
  registeredIds: string[];
  associations: StreetAreaAssociation[];
  unresolvedIds: string[];
  spatial?: SpatialResult;
  resolution: Record<string, "documented" | "spatial-context" | "reference-only" | "unresolved">;
  unmatchedSourceLabels: typeof streetAreaReview;
  coverage: {
    registered: number; roads: number; linkedOdonyms: number;
    linkedRoads: number; unresolvedRoads: number; neighbourhoods: number;
    statisticalLocalities: number; sourceAssertions: number;
    documentedRoads: number; spatialRoads: number; referenceOnlyRoads: number; noContextRoads: number; classified: number;
  };
};
export function buildStreetAreaIndex(places: Record<string, GeoMatch>, spatial?: SpatialResult): StreetAreaIndex {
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
  for (const row of extraStreetEvidence) {
    if (places[row.odonymId]?.label !== row.odonym) throw Error("Changed odonym " + row.odonymId);
    append({odonymId:row.odonymId,areaId:row.areaId,source:extraStreetSource,method:"municipal-service-context",scope:"service-context",matchMethod:"exact-typed",reportedLabel:row.reportedLabel},"municipal-2025-08-14");
  }
  for (const row of reviewedStreetEvidence) {
    const { sourceId, odonym, ...association } = row;
    if (places[row.odonymId]?.label !== odonym) throw Error("Changed reviewed odonym " + row.odonymId);
    append({...association,matchMethod:"explicit-name-reviewed"},sourceId);
  }
  const documented = new Set(associations.map(a => a.odonymId));
  const spatialIds = new Set<string>();
  const referenceIds = new Set<string>();
  if (spatial) {
    if (spatial.dispositions.length !== registeredIds.length || new Set(spatial.dispositions.map(x => x.odonymId)).size !== registeredIds.length || spatial.dispositions.some(x => !registeredIds.includes(x.odonymId))) throw Error("Incomplete street spatial review");
    for (const row of spatial.relations) {
      if (!registeredIds.includes(row.odonymId)) throw Error("Unknown spatial odonym");
      const cadastral = row.scope === "cadastral-section-context";
      const source = cadastral
        ? {label:"ANNCSU · accessi e fogli catastali INSPIRE",url:provenance.sheets.sourceUrl,date:"2026-06-02"}
        : {label:"ANNCSU · accessi e basi territoriali ISTAT 2021",url:provenance.istat.sourceUrl,date:"2026-06-02"};
      append({...row,source,additionalSources:[provenance.anncsu.sourceUrl],method:"access-point-polygon-context",matchMethod:"national-id-and-unambiguous-polygon",reportedLabel:places[row.odonymId].label},"spatial-2026-06-02");
      spatialIds.add(row.odonymId);
    }
    for (const row of spatial.references.named) {
      if (!registeredIds.includes(row.odonymId)||!registeredIds.includes(row.targetId)) throw Error("Unknown named reference");
      referenceIds.add(row.odonymId);
    }
    for (const row of spatial.references.electoral) {
      if (!registeredIds.includes(row.odonymId)) throw Error("Unknown electoral reference");
      referenceIds.add(row.odonymId);
    }
  }
  const linked = new Set(associations.map(a => a.odonymId));
  const resolution: StreetAreaIndex["resolution"] = Object.fromEntries(registeredIds.map(id=>[id, documented.has(id)?"documented":spatialIds.has(id)?"spatial-context":referenceIds.has(id)?"reference-only":"unresolved"]));
  const roads = registeredIds.filter(id => places[id].kind === "strada");
  const linkedRoads = roads.filter(id => linked.has(id)).length;
  return {
    edition: "ANNCSU 2026-06-02 · ISTAT BT 2021",
    registeredIds,
    associations: associations.sort((a,b) => a.id.localeCompare(b.id)),
    unresolvedIds: registeredIds.filter(id => !linked.has(id)),
    unmatchedSourceLabels: streetAreaReview,
    spatial,
    resolution,
    coverage: {
      registered: registeredIds.length, roads: roads.length,
      linkedOdonyms: linked.size, linkedRoads, unresolvedRoads: roads.length - linkedRoads,
      neighbourhoods: Object.values(places).filter(p => p.kind === "quartiere").length,
      statisticalLocalities: Object.keys(locations).length, sourceAssertions: associations.length,
      documentedRoads: roads.filter(id=>documented.has(id)).length,
      spatialRoads: roads.filter(id=>spatialIds.has(id)).length,
      referenceOnlyRoads: roads.filter(id=>resolution[id]==="reference-only").length,
      noContextRoads: roads.filter(id=>resolution[id]==="unresolved").length,
      classified: Object.keys(resolution).length,
    },
  };
}

// A source assertion is navigable from either end. It is not a polygon or a
// parent relation; never add these links to the roll-up of administrative acts.
export function streetAreaRelations(index: StreetAreaIndex | undefined, id: string) {
  return (index?.associations ?? []).filter(a => a.odonymId === id || a.areaId === id);
}
