import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_21_LISBON_ASSEMBLY } from "./evidenceInterventions20261221LisbonAssembly";
const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];
describe("2026-12-21 Lisbon citizens' council", () => {
 const cases = EVIDENCE_INTERVENTIONS_2026_12_21_LISBON_ASSEMBLY;
 const item = cases[0];
 it("registers exactly one complete canonical record with valid taxonomy", () => {
  expect(cases).toHaveLength(1);
  expect(Object.keys(item).sort()).toEqual(FIELDS);
  expect(EVIDENCE_INTERVENTIONS.filter(record => record.id === item.id)).toHaveLength(1);
  expect(item.primaryArea).toBe("partecipazione_democrazia_locale");
  expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
  item.secondaryAreas.forEach(area => expect(EVIDENCE_THEMATIC_AREAS).toContain(area));
  item.interventionTypes.forEach(type => expect(EVIDENCE_INTERVENTION_TYPES).toContain(type));
  expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
  expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
  expect(item.revisionHistory.at(-1)?.date).toBe(item.lastVerifiedAt);
 });
 it("preserves units, null results and differential attrition", () => {
  expect(item.results).toContain("+0,41 SD");
  expect(item.results).toContain("−0,16");
  expect(item.effectSize).toContain("non punti percentuali");
  expect(item.limitations.some(text => text.includes("62,6%") && text.includes("18,0%"))).toBe(true);
  expect(item.evidenceStrength).toBe("limitata");
  expect(item.evaluationStudies[0].doi).toBe("10.1017/psrm.2026.10130");
 });
});
