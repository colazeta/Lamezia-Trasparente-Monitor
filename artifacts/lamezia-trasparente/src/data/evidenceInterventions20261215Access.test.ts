import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_15_ACCESS } from "./evidenceInterventions20261215Access";
const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];
describe("Access to local services 2026-12-15", () => {
  it("registers complete unique canonical records", () => {
    expect(EVIDENCE_INTERVENTIONS_2026_12_15_ACCESS).toHaveLength(2);
    for (const item of EVIDENCE_INTERVENTIONS_2026_12_15_ACCESS) {
      expect(Object.keys(item).sort()).toEqual(FIELDS);
      expect(EVIDENCE_INTERVENTIONS.filter(record => record.id === item.id)).toHaveLength(1);
      expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
      item.secondaryAreas.forEach(area => expect(EVIDENCE_THEMATIC_AREAS).toContain(area));
      item.interventionTypes.forEach(type => expect(EVIDENCE_INTERVENTION_TYPES).toContain(type));
      expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
      expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
      expect(item.revisionHistory.at(-1)?.date).toBe(item.lastVerifiedAt);
      expect(item.primarySource.url).toMatch(/^https:\/\//);
      expect(item.evaluationStudies.length).toBeGreaterThan(0);
    }
  });
  it("keeps the two Barcelona trials separate and Trieste observational", () => {
    const [barcelona, trieste] = EVIDENCE_INTERVENTIONS_2026_12_15_ACCESS;
    expect(barcelona.results).toContain("+6,8 pp");
    expect(barcelona.results).toContain("+7 pp");
    expect(barcelona.evaluationStudies).toHaveLength(2);
    expect(barcelona.evaluationMethod).toContain("54 SMS");
    expect(trieste.evidenceStrength).toBe("limitata");
    expect(trieste.results).toContain("HR 1,37");
    expect(trieste.results).toContain("non significativo");
  });
});
