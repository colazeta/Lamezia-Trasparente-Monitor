import { useEffect, useState } from "react";
import {
  EVIDENCE_AREA_LABELS,
  EVIDENCE_INTERVENTION_TYPE_LABELS,
  type EvidenceIntervention,
} from "../data/evidenceInterventions";
import { index, localStudy, resources } from "./evidenceSource";
export {
  EVIDENCE_AREA_LABELS,
  EVIDENCE_IMPLEMENTABILITY,
  EVIDENCE_IMPLEMENTABILITY_LABELS,
  EVIDENCE_INTERVENTION_TYPE_LABELS,
  EVIDENCE_STRENGTHS,
  EVIDENCE_STRENGTH_LABELS,
  type EvidenceImplementability,
  type EvidenceIntervention,
  type EvidenceInterventionType,
  type EvidenceStrength,
  type EvidenceThematicArea,
} from "../data/evidenceInterventions";
export const EVIDENCE_INTERVENTIONS = index;
export function getEvidenceCountries() {
  return [...new Set(index.map((item) => item.country))].sort((a, b) =>
    a.localeCompare(b, "it"),
  );
}
export function getEvidenceAreas() {
  return [...new Set(index.map((item) => item.primaryArea))].sort((a, b) =>
    EVIDENCE_AREA_LABELS[a].localeCompare(EVIDENCE_AREA_LABELS[b], "it"),
  );
}
export function getEvidenceInterventionTypes() {
  return [...new Set(index.flatMap((item) => item.interventionTypes))].sort(
    (a, b) =>
      EVIDENCE_INTERVENTION_TYPE_LABELS[a].localeCompare(
        EVIDENCE_INTERVENTION_TYPE_LABELS[b],
        "it",
      ),
  );
}

type LoadedStudy = {
  id: string;
  item: EvidenceIntervention | null;
  error: boolean;
};
export function useEvidenceIntervention(id?: string) {
  const [loaded, setLoaded] = useState<LoadedStudy | null>(null);
  const url = id && resources.get(id);
  useEffect(() => {
    if (!id || !url) return;
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Scheda non disponibile");
        const item: EvidenceIntervention = await response.json();
        if (item?.id !== id || item.evidenceStrength === "da_verificare")
          throw new Error("Scheda non valida");
        if (!controller.signal.aborted) setLoaded({ id, item, error: false });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setLoaded({ id, item: null, error: true });
      });
    return () => controller.abort();
  }, [id, url]);
  if (!id || !url)
    return { item: id ? localStudy(id) : null, loading: false, error: false };
  if (loaded?.id === id) return { ...loaded, loading: false };
  return { item: null, loading: true, error: false };
}
