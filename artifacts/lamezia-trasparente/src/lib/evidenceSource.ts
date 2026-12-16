// Dev and tests use the same verified rows as the production asset compiler.
import { EVIDENCE_INTERVENTIONS as archive } from "../data/evidenceInterventionsArchive";

export const publicStudies = archive.filter(
  (item) => item.evidenceStrength !== "da_verificare",
);
export const index = publicStudies.map(
  ({
    id,
    title,
    authority,
    territory,
    country,
    implementationYear,
    primaryArea,
    interventionTypes,
    evidenceStrength,
    implementability,
    tags,
    problem,
    measure,
    results,
    effectSize,
    evaluationMethod,
  }) => ({
    id,
    title,
    authority,
    territory,
    country,
    implementationYear,
    primaryArea,
    interventionTypes,
    evidenceStrength,
    implementability,
    tags,
    problem,
    measure,
    results,
    effectSize,
    evaluationMethod,
  }),
);
export const resources = new Map<string, string>();
export const localStudy = (id: string) =>
  publicStudies.find((item) => item.id === id) ?? null;
