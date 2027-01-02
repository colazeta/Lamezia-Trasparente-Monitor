import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_16_WATER } from "./evidenceInterventions20261216Water";
const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];
describe("Water service interventions 2026-12-16", () => {
  it("registers complete unique canonical records", () => {
    expect(EVIDENCE_INTERVENTIONS_2026_12_16_WATER).toHaveLength(2);
    for (const item of EVIDENCE_INTERVENTIONS_2026_12_16_WATER) {
      expect(Object.keys(item).sort()).toEqual(FIELDS);
      expect(EVIDENCE_INTERVENTIONS.filter(r => r.id === item.id)).toHaveLength(1);
      expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
      item.secondaryAreas.forEach(a => expect(EVIDENCE_THEMATIC_AREAS).toContain(a));
      item.interventionTypes.forEach(t => expect(EVIDENCE_INTERVENTION_TYPES).toContain(t));
      expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
      expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
      expect(item.revisionHistory.at(-1)?.date).toBe(item.lastVerifiedAt);
      expect(item.primarySource.url).toMatch(/^https:\/\//);
      expect(item.evaluationStudies.length).toBeGreaterThan(0);
    }
  });
  it("separates metering accuracy, consumption and actual sewerage uptake", () => {
    const [laguna, alto] = EVIDENCE_INTERVENTIONS_2026_12_16_WATER;
    expect(laguna.results).toContain("−1,826");
    expect(laguna.results).toContain("+6%");
    expect(laguna.results).toContain("+5,543");
    expect(alto.results).toContain("+11,2 pp");
    expect(alto.costsRequirements).toContain("non consuntivo");
    expect(alto.results).toContain("diarrea infantile");
  });
});
