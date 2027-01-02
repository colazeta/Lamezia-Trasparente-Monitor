import { describe, expect, it } from "vitest";
import { EVIDENCE_INTERVENTIONS, findEvidenceIntervention } from "./evidenceInterventionsArchive";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES } from "./evidenceInterventions";

describe("Chile public lighting candidate", () => {
  it("preserves a single stable ID and DOI with an unverified evidence classification", () => {
    const id = "chile-public-lighting-replacement-2016-2018";
    const record = findEvidenceIntervention(id)!;
    expect(EVIDENCE_INTERVENTIONS.filter(r => r.id === id)).toHaveLength(1);
    expect(record).toBeDefined();
    expect(Object.keys(record)).toHaveLength(34);
    expect(record.evidenceStrength).toBe("da_verificare");
    expect(EVIDENCE_INTERVENTIONS.filter(r => r.evaluationStudies.some(s => s.doi === "10.3389/fsoc.2025.1541359"))).toHaveLength(1);
    expect(EVIDENCE_THEMATIC_AREAS).toContain(record.primaryArea);
    expect(record.secondaryAreas).not.toContain(record.primaryArea);
    record.secondaryAreas.forEach(a => expect(EVIDENCE_THEMATIC_AREAS).toContain(a));
    record.interventionTypes.forEach(t => expect(EVIDENCE_INTERVENTION_TYPES).toContain(t));
    expect(record.evaluationMethod).toContain("Non randomizzato");
    expect(record.results).toContain("Nessuna riduzione statisticamente significativa");
    expect(record.effectSize).toContain("non intervallo di confidenza");
    expect(record.primarySource.url).toMatch(/^https:\/\/energia\.gob\.cl\//);
  });
});
