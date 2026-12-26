import { describe, expect, it } from "vitest";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_26_ITALY_EPROCUREMENT } from "./evidenceInterventions20261226ItalyEprocurement";

describe("Italian local e-procurement reform", () => {
  const item = EVIDENCE_INTERVENTIONS_2026_12_26_ITALY_EPROCUREMENT[0];
  it("registers exactly one complete canonical record", () => {
    expect(Object.keys(item).sort()).toEqual(["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"]);
    expect(EVIDENCE_INTERVENTIONS.filter(record => record.id === item.id)).toHaveLength(1);
    expect(item.primaryArea).toBe("procurement_spesa_pubblica");
    expect(item.revisionHistory[item.revisionHistory.length - 1].date).toBe(item.lastVerifiedAt);
  });
  it("preserves source versions, effect units and qualified claims", () => {
    expect(item.evidenceStrength).toBe("moderata");
    expect(item.evaluationStudies[0].doi).toBe("10.1016/j.jebo.2026.107587");
    expect(item.effectSize).toContain("+4–7 punti percentuali");
    expect(item.effectSize).toContain("−13–18%");
    expect(item.limitations.some(x => x.includes("corruzione"))).toBe(true);
    expect(item.lameziaAdaptation).toContain("CIG");
  });
});
