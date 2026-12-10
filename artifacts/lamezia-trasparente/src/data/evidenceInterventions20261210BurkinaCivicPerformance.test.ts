import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_10_BURKINA_CIVIC_PERFORMANCE } from "./evidenceInterventions20261210BurkinaCivicPerformance";
const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];
describe("Burkina Faso 3PPP", () => {
  const item = EVIDENCE_INTERVENTIONS_2026_12_10_BURKINA_CIVIC_PERFORMANCE[0];
  it("registers exactly one complete canonical record with existing taxonomy", () => {
    expect(EVIDENCE_INTERVENTIONS_2026_12_10_BURKINA_CIVIC_PERFORMANCE).toHaveLength(1);
    expect(Object.keys(item).sort()).toEqual(FIELDS);
    expect(EVIDENCE_INTERVENTIONS.filter(r => r.id === item.id)).toHaveLength(1);
    expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
    item.secondaryAreas.forEach(a => expect(EVIDENCE_THEMATIC_AREAS).toContain(a));
    item.interventionTypes.forEach(t => expect(EVIDENCE_INTERVENTION_TYPES).toContain(t));
    expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
    expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
    expect(item.revisionHistory.at(-1)?.date).toBe(item.lastVerifiedAt);
  });
  it("preserves the estimand, comparator and caveats", () => {
    expect(item.effectSize).toContain("+0,22 deviazioni standard");
    expect(item.effectSize).toContain("Non è un incremento del 22%");
    expect(item.results).toContain("Nessuna evidenza di maggiore pressione");
    expect(item.comparator).toContain("anche ai controlli");
    expect(item.evidenceStrength).toBe("moderata");
    expect(item.limitations.join(" ")).toContain("50 dei 349");
  });
});
