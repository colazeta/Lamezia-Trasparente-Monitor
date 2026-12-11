import { describe, expect, it } from "vitest";

import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import { summarizeReviewedCommissions } from "@/lib/reviewedCommissionSummary";

describe("summarizeReviewedCommissions", () => {
  it("derives the public tranche counts from the reviewed records", () => {
    expect(summarizeReviewedCommissions(councilSessionV0ReviewedRecords)).toBe(
      "79 sedute di Commissione trascritte dagli allegati ufficiali: 2 della I, 7 della II, 12 della III, 28 della IV, 19 della V, 10 della VI e 1 congiunta III–IV",
    );
  });

  it("accepts future official Commission numbers and keeps unknown titles visible", () => {
    expect(
      summarizeReviewedCommissions([
        {
          kind: "commission",
          title: { value: "V Commissione consiliare permanente — seduta" },
          provenance: {},
        },
        {
          kind: "commission",
          title: { value: "Commissione speciale — seduta di prova" },
          provenance: {},
        },
      ]),
    ).toBe(
      "2 sedute di Commissione trascritte dagli allegati ufficiali: 1 della V e 1 di altro organo",
    );
  });
});
