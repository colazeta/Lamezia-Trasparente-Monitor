import { describe, expect, it } from "vitest";

import {
  CANONICAL_TAXONOMY_VERSION,
  classifyAlboItem,
  extractCigs,
  extractCups,
} from "./canonicalAlboTaxonomy";

describe("canonical Albo taxonomy", () => {
  it("classifies every record, including non-procurement acts", () => {
    const procurement = classifyAlboItem({
      subject:
        "Determina a contrarre e affidamento diretto del servizio. CIG n. B123456789. CUP C12D34567890123.",
    });
    const unrelated = classifyAlboItem({
      subject: "Ordinanza per modifica temporanea della viabilità cittadina",
    });

    expect(procurement).toMatchObject({
      taxonomyVersion: CANONICAL_TAXONOMY_VERSION,
      taxonomyStatus: "classified",
      documentType: "determinazione",
      procurementRelevance: "confirmed",
      procurementPhase: "affidamento",
      identifiers: {
        cigs: ["B123456789"],
        cups: ["C12D34567890123"],
      },
    });
    expect(procurement.administrativeActions).toEqual(
      expect.arrayContaining(["decisione_contrarre", "affidamento"]),
    );

    expect(unrelated).toMatchObject({
      taxonomyStatus: "classified",
      documentType: "ordinanza",
      procurementRelevance: "none",
      procurementPhase: "not_applicable",
    });
  });

  it("keeps procurement candidates without CIG instead of dropping them", () => {
    const result = classifyAlboItem({
      subject:
        "Liquidazione fattura relativa alla fornitura di materiale per gli uffici comunali",
    });

    expect(result.procurementRelevance).toBe("possible");
    expect(result.procurementPhase).toBe("pagamento");
    expect(result.taxonomyStatus).toBe("review_required");
    expect(result.identifiers.cigs).toEqual([]);
  });

  it("recognises common punctuated and numbered identifier forms", () => {
    expect(extractCigs("C.I.G. n. B123456789; CIG: A01D5289C5")).toEqual([
      "B123456789",
      "A01D5289C5",
    ]);
    expect(extractCups("C.U.P. n. C12D34567890123")).toEqual([
      "C12D34567890123",
    ]);
  });

  it("marks empty records as explicit insufficient evidence", () => {
    expect(classifyAlboItem({})).toMatchObject({
      taxonomyStatus: "insufficient_evidence",
      documentType: "unknown",
      procurementRelevance: "none",
    });
  });
});

describe("ambiguous civic terms and withheld fields", () => {
  for (const subject of ["Affidamento familiare di minore", "Gara podistica cittadina"]) {
    it("requires review for " + subject, () => {
      expect(classifyAlboItem({subject, presentation: {display_title: subject}})).toMatchObject({
        taxonomyStatus: "review_required", procurementRelevance: "possible",
        procurementPhase: "unknown", identifiers: { cigs: [] },
      });
    });
  }
  it("preserves an independent procurement signal or CIG", () => {
    for (const subject of [
      "Gara podistica cittadina. Affidamento diretto del servizio di sicurezza",
      "Servizi per affidamento familiare. C.I.G. B123456789",
    ]) {
      expect(classifyAlboItem({subject}).procurementRelevance).toBe("confirmed");
    }
  });
  it("does not classify a redaction notice as a negative finding", () => {
    expect(classifyAlboItem({
      subject: "Metadato minimo; oggetto non ripubblicato per prudenza privacy.",
      presentation: {display_title: "Oggetto non ripubblicato per prudenza privacy"},
    })).toMatchObject({taxonomyStatus:"insufficient_evidence", evidence: {sourceFields:[]}});
    expect(classifyAlboItem({
      subject: "Oggetto non ripubblicato per prudenza privacy",
      presentation: {display_title: "Determina a contrarre CIG B123456789"},
    })).toMatchObject({procurementRelevance:"confirmed", evidence: {sourceFields:["display_title"]}});
  });
  it("does not infer a contract from an office label", () => {
    const item = { subject:"Convocazione della commissione comunale", office:"Lavori pubblici e servizi" };
    expect(classifyAlboItem(item).procurementRelevance).toBe("none");
  });
});
