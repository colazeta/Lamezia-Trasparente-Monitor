import { describe, expect, it } from "vitest";
import { EVIDENCE_INTERVENTIONS_2026_12_30_AMSTERDAM_PLUVIAL_ADAPTATION } from "./evidenceInterventions20261230AmsterdamPluvialAdaptation";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";

describe("Amsterdam: acquisizione con evidenza da verificare", () => {
  it("preserva identità, tassonomia e limiti del disegno", () => {
    const item = EVIDENCE_INTERVENTIONS_2026_12_30_AMSTERDAM_PLUVIAL_ADAPTATION[0];
    expect(Object.keys(item)).toHaveLength(34);
    expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
    expect(item.secondaryAreas).not.toContain(item.primaryArea);
    expect(item.secondaryAreas.every(a => EVIDENCE_THEMATIC_AREAS.includes(a))).toBe(true);
    expect(item.interventionTypes.every(t => EVIDENCE_INTERVENTION_TYPES.includes(t))).toBe(true);
    expect(item.evidenceStrength).toBe("da_verificare");
    expect(item.effectSize).toContain("non sono risparmi annui");
    expect(item.limitations.join(" ")).toContain("replica indipendente non effettuata");
    expect(EVIDENCE_INTERVENTIONS.filter(r => r.id === item.id)).toHaveLength(1);
    expect(EVIDENCE_INTERVENTIONS.flatMap(r => r.evaluationStudies).filter(s => s.doi === "10.5194/nhess-25-4283-2025")).toHaveLength(1);
  });
});
