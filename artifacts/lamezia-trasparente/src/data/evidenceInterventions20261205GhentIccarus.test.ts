import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_05_GHENT_ICCARUS } from "./evidenceInterventions20261205GhentIccarus";

const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];

describe("Ghent ICCARus evidence", () => {
  const item = EVIDENCE_INTERVENTIONS_2026_12_05_GHENT_ICCARUS[0];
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
  it("keeps measured results distinct from causal and financial claims", () => {
    expect(item.evidenceStrength).toBe("limitata");
    expect(item.effectSize).toContain("30/36");
    expect(item.effectSize).toContain("non stime causali");
    expect(item.comparator).toContain("nessun gruppo esterno");
    expect(item.results).toContain("sostenibilità rotativa non dimostrata");
    expect(item.unintendedEffects).toContain("CO2");
    expect(item.evaluationStudies.map(s => s.doi)).toEqual(["10.3390/buildings15040588","10.1007/s11524-023-00793-0"]);
  });
});
