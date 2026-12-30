import { describe, expect, it } from "vitest";

import { doveLaProposta, nomiZone, zonaDelPunto, zoneDellaProposta } from "../lib/zoneLuoghi";
import { PUBLIC_PROPOSALS } from "./propostePubbliche";
import {
  PROPOSAL_GEOGRAPHY,
  PROPOSAL_GEO_AREAS,
  getProposalGeography,
  isProposalGeoreferenced,
} from "./proposalGeography";

describe("proposal geography", () => {
  it("assigns geographic applicability metadata to every proposal", () => {
    for (const proposal of PUBLIC_PROPOSALS) {
      const geography = getProposalGeography(proposal.id);
      expect(geography, proposal.id).toBeDefined();
      expect(geography?.areas.length, proposal.id).toBeGreaterThan(0);
    }
  });

  it("never assigns coordinates to citywide proposals and requires them only for point scopes", () => {
    for (const [proposalId, geography] of Object.entries(PROPOSAL_GEOGRAPHY)) {
      if (geography.scope === "citywide") {
        expect(geography.points, proposalId).toHaveLength(0);
        expect(isProposalGeoreferenced(proposalId), proposalId).toBe(false);
      } else if (geography.scope === "point" || geography.scope === "multi_point") {
        expect(geography.points.length, proposalId).toBeGreaterThan(0);
        expect(isProposalGeoreferenced(proposalId), proposalId).toBe(true);
      } else {
        // An area may legitimately be known from the source without a sufficiently
        // precise, verified WGS84 reference. In that case the territorial tag and
        // area scope are retained without inventing a centroid or street point.
        expect(geography.scope, proposalId).toBe("area");
        expect(isProposalGeoreferenced(proposalId), proposalId).toBe(
          geography.points.length > 0,
        );
      }
    }
  });

  it("does not contain orphan geography records", () => {
    const proposalIds = new Set(PUBLIC_PROPOSALS.map((proposal) => proposal.id));
    for (const geographyId of Object.keys(PROPOSAL_GEOGRAPHY)) {
      expect(proposalIds.has(geographyId), geographyId).toBe(true);
    }
  });

  it("keeps actual coordinates inside valid WGS84 bounds", () => {
    for (const geography of Object.values(PROPOSAL_GEOGRAPHY)) {
      for (const point of geography.points) {
        expect(point.latitude).toBeGreaterThanOrEqual(-90);
        expect(point.latitude).toBeLessThanOrEqual(90);
        expect(point.longitude).toBeGreaterThanOrEqual(-180);
        expect(point.longitude).toBeLessThanOrEqual(180);
      }
    }
  });

  it("uses only declared geographic area tags", () => {
    const declaredAreas = new Set(PROPOSAL_GEO_AREAS);
    for (const geography of Object.values(PROPOSAL_GEOGRAPHY)) {
      for (const area of geography.areas) {
        expect(declaredAreas.has(area)).toBe(true);
      }
    }
  });

  it("reads every located proposal by analysis zone", () => {
    for (const [id, { scope, points }] of Object.entries(PROPOSAL_GEOGRAPHY)) {
      const zones = zoneDellaProposta(id);
      if (scope === "citywide") expect(zones, id).toEqual([]);
      for (const zone of zones) expect(nomiZone, id).toHaveProperty(zone);
      for (const point of points)
        // Un punto rappresentativo segna la mappa, non l’area della proposta.
        if (point.precision !== "area_centroid")
          expect(zones, id).toContain(zonaDelPunto(id, point.id));
    }
  });

  it("finds the zone of a named place even without coordinates", () => {
    expect(zoneDellaProposta("piazza-italia-sicurezza-prevenzione-2026")).toEqual(["sant-eufemia"]);
    expect(zoneDellaProposta("asili-nido-continuita-servizio-2026")).toHaveLength(3);
    expect(zoneDellaProposta("sant-eufemia-cimitero-accesso-custodia-vitale-2026")).toEqual(["sant-eufemia"]);
    // Il punto sta a Ginepri, la proposta riguarda anche Marinella.
    expect(zoneDellaProposta("ginepri-marinella-sicurezza-valorizzazione-2026")).toEqual(expect.arrayContaining(["ginepri", "marinella"]));
    // La fonte scrive «frazione Magolà»: i civici sbagliati della via non contano.
    expect(zoneDellaProposta("via-domenico-curcio-manutenzione-drenaggio-residenti-2026")).toEqual(["magola"]);
    // Di un teatro «a Sambiase» senza una posizione valgono tutte le zone di Sambiase.
    expect(zoneDellaProposta("teatro-costabile-cronoprogramma-vescio-2026")).toHaveLength(12);
    expect(doveLaProposta("teatro-costabile-cronoprogramma-vescio-2026").map(({ nome }) => nome)).toEqual(["Sambiase"]);
    // «Contrada Rotoli, ambito di Nicastro» è un posto solo.
    expect(zoneDellaProposta("rotoli-illuminazione-mozione-vescio-muraca-2026")).toEqual(["sant-eufemia"]);
  });

  it("distinguishes geographic applicability from actual georeferencing", () => {
    expect(
      isProposalGeoreferenced("scuole-posticipo-apertura-petizione-2026"),
    ).toBe(false);
    expect(
      isProposalGeoreferenced("aeroporto-intermodalita-rilancio-taverna-2026"),
    ).toBe(true);
    expect(
      isProposalGeoreferenced(
        "sant-eufemia-cimitero-accesso-custodia-vitale-2026",
      ),
    ).toBe(false);
  });
});
