import { describe, expect, it } from "vitest";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_28_BARCELONA_PLA_DE_BARRIS } from "./evidenceInterventions20261228BarcelonaPlaDeBarris";

describe("Barcelona Pla de Barris evidence", () => {
  it("preserves canonical identity, caveats, outcome units and source", () => {
    expect(EVIDENCE_INTERVENTIONS_2026_12_28_BARCELONA_PLA_DE_BARRIS).toHaveLength(1);
    const record = EVIDENCE_INTERVENTIONS_2026_12_28_BARCELONA_PLA_DE_BARRIS[0]!;
    expect(Object.keys(record)).toHaveLength(34);
    expect(record.id).toBe("barcelona-pla-de-barris-2016-2020-health");
    expect(record.evidenceStrength).toBe("limitata");
    expect(record.evaluationStudies[0]?.doi).toBe("10.1371/journal.pone.0300470");
    expect(record.effectSize).toContain("−15,5 pp");
    expect(record.effectSize).toContain("+10,3 pp");
    expect(record.unintendedEffects).toContain("psicofarmaci");
    expect(record.revisionHistory[0]?.date).toBe("2026-12-28");
    expect(EVIDENCE_INTERVENTIONS.filter(item => item.id === record.id)).toHaveLength(1);
  });
});
