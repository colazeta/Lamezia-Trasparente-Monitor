import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_04_BLACKBURN_REFRESH } from "./evidenceInterventions20261204BlackburnRefresh";

const FIELDS = ["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"];

describe("Blackburn re:fresh evidence", () => {
  const item = EVIDENCE_INTERVENTIONS_2026_12_04_BLACKBURN_REFRESH[0];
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
  it("distinguishes visits, percentage points, cost and transfer limits", () => {
    expect(item.effectSize).toContain("RR 1,64");
    expect(item.effectSize).toContain("non utenti distinti");
    expect(item.effectSize).toContain("+1,9 pp");
    expect(item.costsRequirements).toContain("Costo-efficacia non stabilita");
    expect(item.results).toContain("Non identificato separatamente");
    expect(item.interventionStatus).toContain("non confermata");
    expect(item.evaluationStudies[0].doi).toBe("10.1136/jech-2017-209882");
  });
});
