import { describe, expect, it } from "vitest";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2027_01_02_ENGLAND_ALMO } from "./evidenceInterventions20270102EnglandAlmo";

describe("England ALMO social housing", () => {
  it("registers exactly one stable record and DOI", () => {
    const [record] = EVIDENCE_INTERVENTIONS_2027_01_02_ENGLAND_ALMO;
    expect(EVIDENCE_INTERVENTIONS.filter((item) => item.id === record.id)).toHaveLength(1);
    expect(EVIDENCE_INTERVENTIONS.filter((item) => item.evaluationStudies.some((study) => study.doi === "10.1002/pam.22667"))).toHaveLength(1);
    expect(record.primaryArea).toBe("housing_politiche_abitative");
    expect(record.evidenceStrength).toBe("moderata");
    expect(record.results).toContain("Non risultano effetti statisticamente significativi");
    expect(record.limitations.join(" ")).toContain("non sono separabili in modo conclusivo");
    expect(record.lameziaAdaptation).toContain("senza replicare le stime inglesi");
  });
});
