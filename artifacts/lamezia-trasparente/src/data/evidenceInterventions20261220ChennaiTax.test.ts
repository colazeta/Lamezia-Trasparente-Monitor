import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_20_CHENNAI_TAX } from "./evidenceInterventions20261220ChennaiTax";
const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];
describe("2026-12-20 Chennai property tax reassessment", () => {
 const item = EVIDENCE_INTERVENTIONS_2026_12_20_CHENNAI_TAX[0];
 it("registers exactly one complete canonical record with valid taxonomy", () => {
  expect(EVIDENCE_INTERVENTIONS_2026_12_20_CHENNAI_TAX).toHaveLength(1);
  expect(Object.keys(item).sort()).toEqual(FIELDS);
  expect(EVIDENCE_INTERVENTIONS.filter(record => record.id === item.id)).toHaveLength(1);
  expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
  item.secondaryAreas.forEach(area => expect(EVIDENCE_THEMATIC_AREAS).toContain(area));
  item.interventionTypes.forEach(type => expect(EVIDENCE_INTERVENTION_TYPES).toContain(type));
  expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
  expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
  expect(item.revisionHistory.at(-1)?.date).toBe(item.lastVerifiedAt);
 });
 it("distinguishes ITT, IV and the interrupted intervention", () => {
  expect(item.results).toContain("ITT");
  expect(item.results).toContain("1.869,38");
  expect(item.results).toContain("797,01");
  expect(item.effectSize).toContain("non incrementi dell'intero gettito");
  expect(item.interventionStatus).toContain("interrotta");
  expect(item.evidenceStrength).toBe("moderata");
  expect(item.evaluationStudies[1].doi).toBe("10.3386/w35610");
 });
});
