import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_18_SNAI } from "./evidenceInterventions20261218Snai";

describe("SNAI evidence record", () => {
  it("uses the established schema and taxonomy and is registered once", () => {
    const [item] = EVIDENCE_INTERVENTIONS_2026_12_18_SNAI;
    expect(EVIDENCE_INTERVENTIONS_2026_12_18_SNAI).toHaveLength(1);
    expect(Object.keys(item!).sort()).toEqual(["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"]);
    expect(EVIDENCE_INTERVENTIONS.filter(r => r.id === item!.id)).toHaveLength(1);
    expect(EVIDENCE_THEMATIC_AREAS).toContain(item!.primaryArea);
    item!.secondaryAreas.forEach(a => expect(EVIDENCE_THEMATIC_AREAS).toContain(a));
    item!.interventionTypes.forEach(t => expect(EVIDENCE_INTERVENTION_TYPES).toContain(t));
    expect(EVIDENCE_STRENGTHS).toContain(item!.evidenceStrength);
    expect(EVIDENCE_IMPLEMENTABILITY).toContain(item!.implementability);
    expect(item!.revisionHistory.at(-1)?.date).toBe(item!.lastVerifiedAt);
    expect(item!.primarySource.url).toMatch(/^https:\/\//);
    expect(item!.evaluationStudies.map(s => s.doi)).toContain("10.1007/s40797-025-00313-w");
  });
  it("distinguishes establishments from employment and the final article from QEF coefficients", () => {
    const item = EVIDENCE_INTERVENTIONS_2026_12_18_SNAI[0]!;
    expect(item.results).toContain("+4,23");
    expect(item.results).toContain("0,022");
    expect(item.results).toContain("non significativi");
    expect(item.results).toContain("non numero di nuove imprese distinte");
    expect(item.evidenceStrength).toBe("moderata");
    expect(item.transferabilityItaly).toContain("non appartiene");
  });
});
