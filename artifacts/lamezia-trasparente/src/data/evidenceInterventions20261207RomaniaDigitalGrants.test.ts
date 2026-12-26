import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_07_ROMANIA_DIGITAL_GRANTS } from "./evidenceInterventions20261207RomaniaDigitalGrants";
const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];
describe("Romania digital grants 2023", () => {
 const item = EVIDENCE_INTERVENTIONS_2026_12_07_ROMANIA_DIGITAL_GRANTS[0];
 it("registers one complete canonical record with valid taxonomies", () => {
  expect(Object.keys(item).sort()).toEqual(FIELDS);
  expect(EVIDENCE_INTERVENTIONS.filter(r => r.id === item.id)).toHaveLength(1);
  expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
  item.secondaryAreas.forEach(a => expect(EVIDENCE_THEMATIC_AREAS).toContain(a));
  item.interventionTypes.forEach(t => expect(EVIDENCE_INTERVENTION_TYPES).toContain(t));
  expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
  expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
  expect(item.revisionHistory.at(-1)?.date).toBe(item.lastVerifiedAt);
 });
 it("preserves null levels results and preliminary status", () => {
  expect(item.evidenceStrength).toBe("moderata");
  expect(item.results).toContain("tutti non significativi");
  expect(item.results).toContain("p=0,063");
  expect(item.evaluationMethod).toContain("ITT");
  expect(item.primarySource.url).toMatch(/^https:/);
  expect(item.evaluationStudies[0].url).toMatch(/^https:/);
 });
});
