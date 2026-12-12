import { describe, expect, it } from "vitest";
import { EVIDENCE_THEMATIC_AREAS, EVIDENCE_INTERVENTION_TYPES, EVIDENCE_STRENGTHS, EVIDENCE_IMPLEMENTABILITY } from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS } from "./evidenceInterventionsArchive";
import { EVIDENCE_INTERVENTIONS_2026_12_12_ADDIS_PUBLIC_WORKS } from "./evidenceInterventions20261212AddisPublicWorks";
describe("Addis Ababa UPSNP public works", () => {
  const item = EVIDENCE_INTERVENTIONS_2026_12_12_ADDIS_PUBLIC_WORKS[0];
  it("registers exactly one complete canonical record with existing taxonomy", () => {
    expect(Object.keys(item).sort()).toEqual(["authority","capacityDataNeeds","comparator","costsRequirements","country","effectSize","evaluationMethod","evaluationStudies","evidenceStrength","id","implementability","implementationYear","interventionStatus","interventionTypes","lameziaAdaptation","lastVerifiedAt","limitations","measure","mechanism","outcomes","population","primaryArea","primarySource","problem","results","revisionHistory","secondaryAreas","tags","territorialScale","territory","title","tools","transferabilityItaly","unintendedEffects"]);
    expect(EVIDENCE_INTERVENTIONS.filter(r => r.id === item.id)).toHaveLength(1);
    expect(EVIDENCE_THEMATIC_AREAS).toContain(item.primaryArea);
    item.secondaryAreas.forEach(a => expect(EVIDENCE_THEMATIC_AREAS).toContain(a));
    item.interventionTypes.forEach(t => expect(EVIDENCE_INTERVENTION_TYPES).toContain(t));
    expect(EVIDENCE_STRENGTHS).toContain(item.evidenceStrength);
    expect(EVIDENCE_IMPLEMENTABILITY).toContain(item.implementability);
    expect(item.revisionHistory.at(-1)?.date).toBe(item.lastVerifiedAt);
  });
  it("distinguishes direct outcomes, displacement and modelled spillovers", () => {
    expect(item.effectSize).toContain("+0,570 DS");
    expect(item.effectSize).toContain("−4,7 pp");
    expect(item.effectSize).toContain("−0,1 pp (non significativo)");
    expect(item.effectSize).toContain("non un confronto osservato post-estensione");
    expect(item.evaluationStudies[0].doi).toBe("10.1257/aer.20220471");
    expect(item.transferabilityItaly).toContain("I PUC italiani sono gratuiti");
  });
});
