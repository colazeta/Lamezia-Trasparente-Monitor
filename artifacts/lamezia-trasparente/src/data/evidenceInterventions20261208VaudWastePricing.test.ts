import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_08_VAUD_WASTE_PRICING } from "./evidenceInterventions20261208VaudWastePricing";
const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];
describe("Vaud waste pricing", () => {
 const item = EVIDENCE_INTERVENTIONS_2026_12_08_VAUD_WASTE_PRICING[0];
 it("has one registered canonical 34-field record", () => {
  expect(EVIDENCE_INTERVENTIONS_2026_12_08_VAUD_WASTE_PRICING).toHaveLength(1);
  expect(Object.keys(item).sort()).toEqual(FIELDS);
  expect(EVIDENCE_INTERVENTIONS.filter(r => r.id === item.id)).toHaveLength(1);
  expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
  item.secondaryAreas.forEach(a => expect(EVIDENCE_THEMATIC_AREAS).toContain(a));
  item.interventionTypes.forEach(t => expect(EVIDENCE_INTERVENTION_TYPES).toContain(t));
  expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
  expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
  expect(item.revisionHistory.at(-1)?.date).toBe(item.lastVerifiedAt);
 });
 it("distinguishes outcomes, causal and descriptive evidence", () => {
  expect(item.effectSize).toContain("−80 kg/abitante/anno");
  expect(item.effectSize).toContain("non di tutti i rifiuti");
  expect(item.results).toContain("non effetto causale decennale");
  expect(item.evaluationStudies[0].doi).toBe("10.1016/j.ecolecon.2018.02.001");
  expect(item.unintendedEffects).toContain("regressivo");
  expect(item.lameziaAdaptation).toContain("61,69%");
 });
});
