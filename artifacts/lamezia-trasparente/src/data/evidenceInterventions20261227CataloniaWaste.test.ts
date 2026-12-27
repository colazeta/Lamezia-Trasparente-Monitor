import { describe, expect, it } from "vitest";
import { EVIDENCE_INTERVENTIONS_2026_12_27_CATALONIA_WASTE } from "./evidenceInterventions20261227CataloniaWaste";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";

describe("Catalonia waste collection evidence", () => {
  it("preserves the canonical schema, unique registration and methodological caveats", () => {
    const [item] = EVIDENCE_INTERVENTIONS_2026_12_27_CATALONIA_WASTE;
    expect(Object.keys(item)).toHaveLength(34);
    expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
    for (const area of item.secondaryAreas) expect(EVIDENCE_THEMATIC_AREAS).toContain(area);
    for (const type of item.interventionTypes) expect(EVIDENCE_INTERVENTION_TYPES).toContain(type);
    expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
    expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
    expect(EVIDENCE_INTERVENTIONS.filter(x => x.id === item.id)).toHaveLength(1);
    expect(item.comparator).toContain("50%");
    expect(item.results).toContain("Nessuna riduzione statisticamente significativa");
    expect(item.limitations.join(" ")).toContain("non equivale al riciclo");
    expect(item.effectSize).toContain("punti percentuali");
    expect(item.revisionHistory[0].date).toBe(item.lastVerifiedAt);
  });
});
