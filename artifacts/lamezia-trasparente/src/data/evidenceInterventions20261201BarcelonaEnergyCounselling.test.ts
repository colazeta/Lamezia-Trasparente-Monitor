import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_01_BARCELONA_ENERGY_COUNSELLING } from "./evidenceInterventions20261201BarcelonaEnergyCounselling";
const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];
describe("Barcelona EJUSTA evidence", () => {
  const item = EVIDENCE_INTERVENTIONS_2026_12_01_BARCELONA_ENERGY_COUNSELLING[0];
  it("registers exactly one complete canonical record", () => {
    expect(Object.keys(item).sort()).toEqual(FIELDS);
    expect(EVIDENCE_INTERVENTIONS.filter(record => record.id === item.id)).toHaveLength(1);
    expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
    item.secondaryAreas.forEach(area => expect(EVIDENCE_THEMATIC_AREAS).toContain(area));
    item.interventionTypes.forEach(type => expect(EVIDENCE_INTERVENTION_TYPES).toContain(type));
    expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
    expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
    expect(item.revisionHistory.at(-1)?.date).toBe(item.lastVerifiedAt);
  });
  it("retains adverse and null outcomes and nonrandomized design", () => {
    expect(item.evidenceStrength).toBe("moderata");
    expect(item.results).toContain("arretrati diminuiti meno");
    expect(item.results).toContain("Nessuna evidenza");
    expect(item.evaluationMethod).toContain("non assegnazione casuale");
    expect(item.effectSize).toContain("30,4 pp");
    expect(item.evaluationStudies.map(s => s.doi)).toContain("10.1007/s11524-022-00642-6");
  });
});
