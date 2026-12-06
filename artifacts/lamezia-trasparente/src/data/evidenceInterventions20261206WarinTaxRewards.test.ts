import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_06_WARIN_TAX_REWARDS } from "./evidenceInterventions20261206WarinTaxRewards";
const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];
describe("Warin Chamrap 2022 tax rewards", () => {
 const item = EVIDENCE_INTERVENTIONS_2026_12_06_WARIN_TAX_REWARDS[0];
 it("registers exactly one complete canonical record with valid taxonomies", () => {
  expect(EVIDENCE_INTERVENTIONS_2026_12_06_WARIN_TAX_REWARDS).toHaveLength(1);
  expect(Object.keys(item).sort()).toEqual(FIELDS);
  expect(EVIDENCE_INTERVENTIONS.filter(record => record.id === item.id)).toHaveLength(1);
  expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
  item.secondaryAreas.forEach(area => expect(EVIDENCE_THEMATIC_AREAS).toContain(area));
  item.interventionTypes.forEach(type => expect(EVIDENCE_INTERVENTION_TYPES).toContain(type));
  expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
  expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
  expect(item.revisionHistory.at(-1)?.date).toBe(item.lastVerifiedAt);
 });
 it("does not mistake the prize draw for a randomized evaluation", () => {
  expect(item.evidenceStrength).toBe("limitata");
  expect(item.evaluationMethod).toContain("senza gruppo di controllo");
  expect(item.results).toContain("−10,6%");
  expect(item.effectSize).toContain("non incrementi causali");
  expect(item.primarySource.url).toMatch(/^https:/);
  expect(item.evaluationStudies[0].url).toMatch(/^https:/);
 });
});
