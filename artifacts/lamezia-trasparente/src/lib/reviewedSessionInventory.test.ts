import { describe, expect, it } from "vitest";
import { councilSessionV0DemoFixture, type CouncilSessionV0 } from "@/data/councilSessionV0";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import { buildReviewedSessionInventory } from "./reviewedCommissionSummary";

const institutional = councilSessionV0ReviewedRecords.find(
  (record) => record.id === "albo-2026-2673-consiglio-comunale",
)!;

function record(id: string, overrides: Partial<CouncilSessionV0> = {}): CouncilSessionV0 {
  return { ...institutional, id, ...overrides };
}

describe("reviewed session inventory", () => {
  it("partitions the real archive without claiming municipality-wide coverage", () => {
    const result = buildReviewedSessionInventory(councilSessionV0ReviewedRecords);
    const records = councilSessionV0ReviewedRecords.filter((row) => !row.isDemoFixture);
    expect(result.archiveRecords).toBe(records.length);
    expect(result.institutionalRecords).toBe(records.filter((row) => Boolean(row.provenance)).length);
    expect(result.editorialRecords).toBe(records.filter((row) => !row.provenance).length);
    expect(result.rows.reduce((total, row) => total + row.records, 0)).toBe(result.institutionalRecords);
    expect(result.expectedMunicipalSessions).toBeNull();
    for (const row of result.rows) {
      for (const field of Object.values(row.fields)) {
        expect(Object.values(field).reduce((a, b) => a + b, 0)).toBe(row.records);
      }
    }
    expect(result.rows.find((row) => row.organ === "commission:III-IV" && row.month === "2026-09")?.records).toBeGreaterThanOrEqual(1);
    expect(result.rows.find((row) => row.organ === "council" && row.month === "2026-08")?.documentedAsHeld).toBeGreaterThanOrEqual(1);
  });

  it("keeps editorial signals and fixtures outside the institutional denominator", () => {
    const result = buildReviewedSessionInventory([
      record("official"),
      record("editorial", { provenance: undefined }),
      councilSessionV0DemoFixture,
    ]);
    expect(result).toMatchObject({
      archiveRecords: 2, institutionalRecords: 1, editorialRecords: 1,
      excludedFixtures: 1, expectedMunicipalSessions: null,
    });
    expect(result.rows).toHaveLength(1);
  });

  it("uses the documented local month and does not infer a date or organ from weak evidence", () => {
    const title = { ...institutional.title, value: "III e IV Commissioni consiliari permanenti — seduta congiunta" };
    const time = { ...institutional.scheduledAt, value: "2026-12-01T00:30:00+01:00" };
    const result = buildReviewedSessionInventory([
      record("joint", { kind: "commission", title, scheduledAt: time }),
      record("unknown", { kind: "commission", title: { ...title, sourceStatus: "parziale" }, scheduledAt: { ...time, sourceStatus: "parziale" } }),
      record("invalid", { scheduledAt: { ...time, value: "2026-02-30" } }),
    ]);
    expect(result.rows.map(({ organ, month, records }) => ({ organ, month, records }))).toEqual(
      expect.arrayContaining([
        { organ: "commission:III-IV", month: "2026-12", records: 1 },
        { organ: "commission:unknown", month: null, records: 1 },
        { organ: "council", month: null, records: 1 },
      ]),
    );
  });

  it("distinguishes official evidence from unresolved and non-detected fields", () => {
    const agenda = { ...institutional.agenda, value: ["Punto"], sourceStatus: "verificato" as const };
    const result = buildReviewedSessionInventory([
      record("verified", { agenda }),
      record("partial", { agenda: { ...agenda, sourceStatus: "parziale" } }),
      record("not-detected", { agenda: { ...agenda, value: null, sourceStatus: "assente" } }),
      record("no-source", { agenda: { ...agenda, sourceUrl: undefined },
        sessionStatus: { ...institutional.sessionStatus, sourceStatus: "parziale" } }),
      record("empty", { agenda: { ...agenda, value: [" "] },
        sessionStatus: { ...institutional.sessionStatus, value: "non_verificata" } }),
    ]);
    expect(result.rows[0].fields.agenda).toEqual({ verified: 1, partial: 1, notDetected: 1, needsReview: 2 });
    expect(result.rows[0].documentedAsHeld).toBe(3);
  });

  it("selects only documented check dates and rejects duplicate IDs", () => {
    const checked = institutional.lastCheckedAt;
    const a = record("a", { lastCheckedAt: { ...checked, value: "2026-08-20T09:00:00+02:00" } });
    const b = record("b", { lastCheckedAt: { ...checked, value: "2026-08-20T08:30:00Z" } });
    const c = record("c", { lastCheckedAt: { ...checked, value: "2026-11-30", sourceStatus: "da_verificare" } });
    expect(buildReviewedSessionInventory([a, b, c]).rows[0].lastCheckedAt).toBe("2026-08-20T08:30:00Z");
    expect(() => buildReviewedSessionInventory([a, a])).toThrow(/duplicate/);
  });
});
