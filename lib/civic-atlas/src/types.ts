import type { CivicClassification, CivicPhase } from "./classification";
import type { PopulationContext } from "./population";
import type { GeoMatch } from "./geography";
import type { StreetAreaIndex } from "./street-areas";

export const civicKinds = {
  delibera: "Delibere",
  determina: "Determine",
  atto: "Altri atti",
  proposta: "Proposte",
  consiglio: "Consiglio",
  commissione: "Commissioni",
  segnalazione: "Segnalazioni",
  monitoraggio: "Monitoraggi civici",
  intervento: "Interventi",
  progetto: "Progetti",
  contratto: "Contratti",
  programma: "Programma",
  tema: "Temi monitorati",
} as const;
export type CivicKind = keyof typeof civicKinds;
export type CivicSource = { label: string; url: string };
export type GeoHint = {
  text: string;
  source: CivicSource;
  method: "documento" | "repertorio" | "intersezione";
  placeId?: string;
};
export type PlaceEvidence = {
  method: "testo" | "documento" | "repertorio" | "intersezione" | "CUP" | "CIG";
  source: CivicSource;
  via?: string;
};
export type GeographicScope =
  | "locale"
  | "comunale"
  | "generale"
  | "limitato"
  | "da_verificare";
export type ProjectFunding = {
  cup: string;
  funded: number;
  paid?: number;
  asOf: string;
  source: CivicSource;
};
export type CivicInput = {
  funding?: ProjectFunding;
  proponent?: string;
  firstReported?: string;
  reportStatus?: string;
  sessionEvidence?: "agenda" | "reported" | "discussion" | "notice";
  /** Stable, namespaced identifier, e.g. proposta:<id>. */
  id: string;
  kind: CivicKind;
  title: string;
  /** Public evidence only. Used for extraction, never stored in the index. */
  text?: string;
  date?: string | null;
  body?: string;
  href: string;
  sources: CivicSource[];
  themeIds?: readonly string[];
  phase?: CivicPhase;
  phaseEvidence?: string;
  /** Other identifiers for the SAME document, never a project code. */
  aliases?: string[];
  /** Cross-references to distinct documents e.g. progetto:<CUP>, cig:<CIG>. */
  relations?: string[];
  /** Explicitly exclude place inference e.g. for sensitive cases. */
  noGeo?: boolean;
  geoIds?: string[];
  geoHints?: GeoHint[];
  /** A documented municipality-wide scope, never just the issuer's address. */
  citywide?: boolean;
  edition?: "canonical";
};
export type CivicRecord = Omit<
  CivicInput,
  "text" | "themeIds" | "noGeo" | "geoIds" | "geoHints" | "citywide"
> &
  CivicClassification & {
    placeIds: string[];
    geoScope?: GeographicScope;
    placeEvidence?: Record<string, PlaceEvidence>;
    scopeEvidence?: string;
    placeConfidence: Record<string, GeoMatch["confidence"]>;
  };
export type CivicIndex = {
  version: string;
  sourceHash: string;
  population?: PopulationContext;
  streetAreas?: StreetAreaIndex;
  placeLinks?: import("./place-graph").PlaceLink[];
  archiveIndex?: import("./archive-places").ArchiveIndex;
  articleIndex?: ReturnType<typeof import("./article-places").articlePlaces>;
  live?: {
    reports: boolean;
    themes: boolean;
    canonical: boolean;
    monitoring: boolean;
    fundamental: boolean;
  };
  places: Record<string, GeoMatch>;
  /** The unit of comparison. Added by the static build. */
  zones?: import("./zones").AnalysisZones;
  records: CivicRecord[];
  sections: Record<string, string[]>;
};
