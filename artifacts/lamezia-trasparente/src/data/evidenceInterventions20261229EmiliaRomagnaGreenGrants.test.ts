import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_29_EMILIA_ROMAGNA_GREEN_GRANTS } from "./evidenceInterventions20261229EmiliaRomagnaGreenGrants";

describe("Emilia-Romagna green municipalities grants", () => {
  const [record] = EVIDENCE_INTERVENTIONS_2026_12_29_EMILIA_ROMAGNA_GREEN_GRANTS;
  it("preserves complete canonical metadata and existing taxonomy", () => {
    expect(Object.keys(record).sort()).toEqual(["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"]);
    expect(EVIDENCE_THEMATIC_AREAS).toContain(record.primaryArea);
    expect(record.secondaryAreas).not.toContain(record.primaryArea);
    record.secondaryAreas.forEach(area => expect(EVIDENCE_THEMATIC_AREAS).toContain(area));
    record.interventionTypes.forEach(type => expect(EVIDENCE_INTERVENTION_TYPES).toContain(type));
    expect(EVIDENCE_STRENGTHS).toContain(record.evidenceStrength);
    expect(EVIDENCE_IMPLEMENTABILITY).toContain(record.implementability);
  });
  it("registers exactly one record and DOI in the archive", () => {
    expect(EVIDENCE_INTERVENTIONS.filter(item => item.id === record.id)).toHaveLength(1);
    expect(EVIDENCE_INTERVENTIONS.filter(item => item.evaluationStudies.some(study => study.doi === "10.1111/1475-5890.70026"))).toHaveLength(1);
  });
  it("does not conflate the collection ratio with revenue or tax gap", () => {
    expect(record.effectSize).toContain("+6,4 punti percentuali");
    expect(record.effectSize).toContain("Non incremento relativo del gettito");
    expect(record.results).toContain("coorti 2017 e 2018 non statisticamente significative");
    expect(record.evidenceStrength).toBe("moderata");
    expect(record.mechanism).toContain("Non è una tariffazione puntuale individuale");
  });
});
