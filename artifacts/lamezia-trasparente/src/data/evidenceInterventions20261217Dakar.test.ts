import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_17_DAKAR } from "./evidenceInterventions20261217Dakar";

const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];
describe("Dakar OQP evidence 2026-12-17", () => {
  it("registers one complete canonical record with established taxonomy", () => {
    expect(EVIDENCE_INTERVENTIONS_2026_12_17_DAKAR).toHaveLength(1);
    const item = EVIDENCE_INTERVENTIONS_2026_12_17_DAKAR[0]!;
    expect(Object.keys(item).sort()).toEqual(FIELDS);
    expect(EVIDENCE_INTERVENTIONS.filter(r => r.id === item.id)).toHaveLength(1);
    expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
    item.secondaryAreas.forEach(a => expect(EVIDENCE_THEMATIC_AREAS).toContain(a));
    item.interventionTypes.forEach(t => expect(EVIDENCE_INTERVENTION_TYPES).toContain(t));
    expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
    expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
    expect(item.revisionHistory.at(-1)?.date).toBe(item.lastVerifiedAt);
    expect(item.primarySource.url).toMatch(/^https:\/\//);
    expect(item.evaluationStudies[0]?.doi).toBe("10.1093/wber/lhae011");
  });
  it("qualifies self-reported outcomes and multiple-testing uncertainty", () => {
    const item = EVIDENCE_INTERVENTIONS_2026_12_17_DAKAR[0]!;
    expect(item.results).toContain("+12,3 pp");
    expect(item.results).toContain("q=0,054");
    expect(item.results).toContain("−1,6 pp");
    expect(item.effectSize).toContain("non significativo al 5%");
    expect(item.evidenceStrength).toBe("moderata");
  });
});
