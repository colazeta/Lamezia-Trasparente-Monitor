import { describe, expect, it } from "vitest";
import { LAMEZIA_PNRR_STATIC_DATA as data } from "./lameziaPnrr";
import { pnrrVerificationFor } from "./lameziaPnrrVerification";
import report from "./generated/lameziaPnrrVerification.json";

describe("PNRR verification receipt", () => {
  it("can only apply to the edition actually checked", () => {
    const verification = pnrrVerificationFor(data);
    expect(Date.parse(report.checkedAt)).toBeGreaterThanOrEqual(
      Date.parse(report.edition),
    );
    if (
      data.metadata.materialized_at === report.edition &&
      data.metadata.source_index_hash === report.municipalHash &&
      data.metadata.opencup_source_hash === report.openCupHash
    ) {
      expect(verification).toEqual({
        checkedAt: report.checkedAt,
        projects: data.projects.length,
        openCup: data.projects.length,
        attachments: data.projects.flatMap((p) => p.attachments).length,
      });
    } else {
      expect(verification).toBeNull();
    }
  });

  it("hides the old receipt after an edition, source or acquisition change", () => {
    for (const key of [
      "materialized_at",
      "source_index_hash",
      "opencup_source_hash",
    ]) {
      expect(
        pnrrVerificationFor({
          ...data,
          metadata: { ...data.metadata, [key]: "other" },
        }),
      ).toBeNull();
    }
    const changed = structuredClone(data);
    changed.projects[0].opencup_acquisition = null;
    expect(pnrrVerificationFor(changed)).toBeNull();
  });
});
