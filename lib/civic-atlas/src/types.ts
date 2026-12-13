import type { CivicClassification, CivicPhase } from "./classification";
import type { GeoMatch } from "./geography";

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
export type CivicInput = {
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
  edition?: "canonical";
};
export type CivicRecord = Omit<
  CivicInput,
  "text" | "themeIds" | "noGeo" | "geoIds"
> &
  CivicClassification & {
    placeIds: string[];
    placeConfidence: Record<string, GeoMatch["confidence"]>;
  };
export type CivicIndex = {
  version: string;
  sourceHash: string;
  live?: {
    reports: boolean;
    themes: boolean;
    canonical: boolean;
    monitoring: boolean;
    fundamental: boolean;
  };
  places: Record<string, GeoMatch>;
  records: CivicRecord[];
  sections: Record<string, string[]>;
};
