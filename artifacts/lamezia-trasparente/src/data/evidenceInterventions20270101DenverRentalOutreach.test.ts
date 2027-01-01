import { describe, expect, it } from "vitest";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2027_01_01_DENVER_RENTAL_OUTREACH } from "./evidenceInterventions20270101DenverRentalOutreach";

describe("Denver rental assistance outreach", () => {
  it("registers exactly one stable record and DOI", () => {
    const [record] = EVIDENCE_INTERVENTIONS_2027_01_01_DENVER_RENTAL_OUTREACH;
    expect(EVIDENCE_INTERVENTIONS.filter((item) => item.id === record.id)).toHaveLength(1);
    expect(EVIDENCE_INTERVENTIONS.filter((item) => item.evaluationStudies.some((study) => study.doi === "10.1093/jopart/muad021"))).toHaveLength(1);
    expect(record.primaryArea).toBe("welfare_inclusione_servizi_sociali");
    expect(record.secondaryAreas).toContain("housing_politiche_abitative");
    expect(record.results).toContain("p=0,15");
    expect(record.limitations.join(" ")).toContain("non equivalgono a pagamento");
    expect(record.limitations.join(" ")).toContain("esplorativamente");
  });
});
