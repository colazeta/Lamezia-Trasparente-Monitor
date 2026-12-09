import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_09_AARHUS_LANGUAGE_SUITCASE } from "./evidenceInterventions20261209AarhusLanguageSuitcase";
const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];
describe("Aarhus language suitcase", () => {
  const item = EVIDENCE_INTERVENTIONS_2026_12_09_AARHUS_LANGUAGE_SUITCASE[0];
  it("registers exactly one complete canonical record with existing taxonomy", () => {
    expect(EVIDENCE_INTERVENTIONS_2026_12_09_AARHUS_LANGUAGE_SUITCASE).toHaveLength(1);
    expect(Object.keys(item).sort()).toEqual(FIELDS);
    expect(EVIDENCE_INTERVENTIONS.filter(r => r.id === item.id)).toHaveLength(1);
    expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
    item.secondaryAreas.forEach(a => expect(EVIDENCE_THEMATIC_AREAS).toContain(a));
    item.interventionTypes.forEach(t => expect(EVIDENCE_INTERVENTION_TYPES).toContain(t));
    expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
    expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
    expect(item.revisionHistory.at(-1)?.date).toBe(item.lastVerifiedAt);
  });
  it("preserves null outcomes, population scope and cost caveats", () => {
    expect(item.results).toContain("Nessun effetto medio significativo");
    expect(item.effectSize).toContain("6,7% vs 0,7%");
    expect(item.effectSize).toContain("una coda");
    expect(item.population).toContain("non repliche indipendenti");
    expect(item.costsRequirements).toContain("non è analisi sociale costi-benefici");
    expect(item.evaluationStudies.map(s => s.doi)).toContain("10.1111/puar.12094");
    expect(item.unintendedEffects).toContain("non corrispondono al sostegno italiano per disabilità");
  });
});
