import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_02_BARCELONA_LIBRARY_REMINDERS } from "./evidenceInterventions20261202BarcelonaLibraryReminders";
const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];
describe("Barcelona library reminders evidence", () => {
  const item = EVIDENCE_INTERVENTIONS_2026_12_02_BARCELONA_LIBRARY_REMINDERS[0];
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
  it("retains comparator, limits and significance distinctions", () => {
    expect(item.comparator).toContain("non assenza");
    expect(item.effectSize).toContain("non al 5%");
    expect(item.effectSize).toContain("−4,33 pp");
    expect(item.results).toContain("breve durata");
    expect(item.interventionStatus).toContain("non identica");
    expect(item.evaluationStudies[0].doi).toBe("10.1016/j.euroecorev.2013.08.010");
  });
});
