import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_11_30_REGGIO_EARLY_EDUCATION } from "./evidenceInterventions20261130ReggioEarlyEducation";
const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];
describe("Reggio Emilia early education evidence", () => {
  const item = EVIDENCE_INTERVENTIONS_2026_11_30_REGGIO_EARLY_EDUCATION[0];
  it("registers one complete record with established taxonomy", () => {
    expect(Object.keys(item).sort()).toEqual(FIELDS);
    expect(EVIDENCE_INTERVENTIONS.filter(record => record.id === item.id)).toHaveLength(1);
    expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
    item.secondaryAreas.forEach(area => expect(EVIDENCE_THEMATIC_AREAS).toContain(area));
    item.interventionTypes.forEach(type => expect(EVIDENCE_INTERVENTION_TYPES).toContain(type));
    expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
    expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
    expect(item.revisionHistory.at(-1)?.date).toBe(item.lastVerifiedAt);
  });
  it("preserves comparator dependence and selection caveats", () => {
    expect(item.evidenceStrength).toBe("limitata");
    expect(item.results).toContain("Non emerge una superiorità sistematica");
    expect(item.effectSize).toContain("p stepdown 0,04");
    expect(item.effectSize).toContain("non sono significativi");
    expect(item.limitations.join(" ")).toContain("56%");
    expect(item.evaluationStudies.map(s => s.doi)).toContain("10.1016/j.rie.2017.05.006");
  });
});
