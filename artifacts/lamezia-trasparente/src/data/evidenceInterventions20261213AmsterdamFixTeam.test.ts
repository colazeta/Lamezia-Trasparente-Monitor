import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_13_AMSTERDAM_FIX_TEAM } from "./evidenceInterventions20261213AmsterdamFixTeam";
describe("Amsterdam energy Fix Team", () => {
  const item = EVIDENCE_INTERVENTIONS_2026_12_13_AMSTERDAM_FIX_TEAM[0];
  it("registers exactly one complete canonical record with existing taxonomy", () => {
    expect(Object.keys(item).sort()).toEqual(["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"]);
    expect(EVIDENCE_INTERVENTIONS.filter(r => r.id === item.id)).toHaveLength(1);
    expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
    item.secondaryAreas.forEach(a => expect(EVIDENCE_THEMATIC_AREAS).toContain(a));
    item.interventionTypes.forEach(t => expect(EVIDENCE_INTERVENTION_TYPES).toContain(t));
    expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
    expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
    expect(item.revisionHistory.at(-1)?.date).toBe(item.lastVerifiedAt);
  });
  it("retains null outcomes and non-randomised evidence limitations", () => {
    expect(item.effectSize).toContain("p=0,656");
    expect(item.effectSize).toContain("non punti percentuali");
    expect(item.evidenceStrength).toBe("limitata");
    expect(item.evaluationStudies[0].doi).toBe("10.1016/j.erss.2024.103807");
  });
});
