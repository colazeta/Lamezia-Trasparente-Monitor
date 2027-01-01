import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createPendingAnacAuthorityDiscoverySnapshot } from "../../artifacts/lamezia-trasparente/src/lib/anacAuthorityDiscovery";
import type { AnacBdncpRecord } from "../../artifacts/lamezia-trasparente/src/lib/anacBdncpSync";
import {
  archivesForSelectedAuthorityYear,
  buildRequestedYears,
  currentAuthorityArchives,
  mergeAuthorityDiscoveryAttempt,
  periodsToProcess,
  selectHistoricalYearsForRun,
} from "./anacAuthorityDiscoveryCore";

const taxId = "00301390795";

describe("ANAC authority discovery core", () => {
  it("fills missing current months using official ZIPs only through the reference month", () => {
    const now = new Date("2026-03-20T00:00:00Z");
    const listed = { period: "2026-02", url: "https://dati.anticorruzione.it/listed.zip" };
    const plan = currentAuthorityArchives(now, [listed, { ...listed, period: "2026-12" }]);
    assert.deepEqual(plan.map(item => item.period), ["2026-03", "2026-02", "2026-01"]);
    assert.equal(plan[1], listed);
    assert.equal(plan[0].url, "https://dati.anticorruzione.it/opendata/download/dataset/cig/filesystem/20260301-cig_csv.zip");
    assert.deepEqual(currentAuthorityArchives(new Date("2027-01-01T00:00:00Z"), []).map(item => item.period), ["2027-01", "2026-12"]);
  });

  it("keeps previously eligible missing monthly archives in the selected closed year across UTC rollover", () => {
    const completed = ["2026-04", "2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
    const plan = (date: Date) => {
      const currentYear = date.getUTCFullYear();
      const currentPeriod = date.toISOString().slice(0, 7);
      const requested = buildRequestedYears(date, 2007);
      const selectedYears = [currentYear, ...selectHistoricalYearsForRun(requested, [], currentYear, 1)];
      const candidates = selectedYears.flatMap(year => archivesForSelectedAuthorityYear(date, year, []));
      const unique = Array.from(new Map(candidates.map(item => [item.period, item])).values());
      return periodsToProcess({
        catalogPeriods: unique.map(item => item.period).filter(period => requested.includes(Number(period.slice(0, 4)))),
        completedPeriods: completed,
        currentPeriod,
        refreshCurrentMonths: 2,
      }).sort().reverse().slice(0, 6);
    };
    assert.deepEqual(plan(new Date("2026-12-31T23:59:59Z")).filter(period => period.startsWith("2026-")), ["2026-12", "2026-11", "2026-03", "2026-02", "2026-01"]);
    assert.deepEqual(plan(new Date("2027-01-01T00:00:00Z")), ["2027-01", "2026-12", "2026-03", "2026-02", "2026-01"]);
  });

  it("prefers an actual closed-year catalogue and never invents older-year resources", () => {
    const date = new Date("2027-01-01T00:00:00Z");
    const listed = [{ period: "2026-03", url: "https://dati.anticorruzione.it/listed.zip" }];
    assert.deepEqual(archivesForSelectedAuthorityYear(date, 2026, listed), listed);
    assert.deepEqual(archivesForSelectedAuthorityYear(date, 2025, []), []);
    const candidates = archivesForSelectedAuthorityYear(date, 2026, []);
    assert.deepEqual(candidates, currentAuthorityArchives(new Date("2026-12-31T23:59:59Z"), []));
    assert.deepEqual(candidates.map(item => item.period), Array.from({ length: 12 }, (_, i) => `2026-${String(12 - i).padStart(2, "0")}`));
  });

  it("does not certify a closed year from successful direct archives without its catalogue", () => {
    const attemptedAt = "2027-01-01T00:00:00.000Z";
    const previous = createPendingAnacAuthorityDiscoverySnapshot(attemptedAt, taxId, "Comune di Lamezia Terme", [2026, 2027]);
    const direct = archivesForSelectedAuthorityYear(new Date(attemptedAt), 2026, []);
    const next = mergeAuthorityDiscoveryAttempt({
      previous, attemptedAt, requestedYears: [2026, 2027], targetTaxId: taxId,
      targetLabel: "Comune di Lamezia Terme",
      successfulArchives: direct.map(item => ({ ...item, year: 2026, retrievedAt: attemptedAt, recordsScanned: 0, records: [] })),
      catalogPeriodsByYear: new Map([[2026, []]]), attemptedResources: 12,
      failedResources: 0, failureCategory: "source-unavailable", currentYear: 2027,
    });
    assert.equal(next.completedPeriods.length, 12);
    assert.deepEqual(next.completedYears, []);
    assert.equal(next.status, "degraded");
  });

  it("builds the full requested historical range and backfills newest incomplete years first", () => {
    const requested = buildRequestedYears(
      new Date("2026-09-06T00:00:00Z"),
      2022,
    );
    assert.deepEqual(requested, [2022, 2023, 2024, 2025, 2026]);
    assert.deepEqual(
      selectHistoricalYearsForRun(requested, [2024], 2026, 2),
      [2025, 2023],
    );
  });

  it("refreshes recent current-year periods without rescanning closed completed periods", () => {
    assert.deepEqual(
      periodsToProcess({
        catalogPeriods: [
          "2026-05",
          "2026-06",
          "2026-07",
          "2026-08",
          "2026-09",
        ],
        completedPeriods: ["2026-05", "2026-06", "2026-07", "2026-08"],
        currentPeriod: "2026-09",
        refreshCurrentMonths: 2,
      }),
      ["2026-08", "2026-09"],
    );
  });

  it("marks a historical year complete only when every catalogued period has succeeded", () => {
    const previous = createPendingAnacAuthorityDiscoverySnapshot(
      "2026-09-01T00:00:00.000Z",
      taxId,
    );
    const catalogPeriodsByYear = new Map<number, string[]>([
      [2025, ["2025-01", "2025-02"]],
    ]);
    const first = mergeAuthorityDiscoveryAttempt({
      previous,
      attemptedAt: "2026-09-06T00:00:00.000Z",
      requestedYears: [2025, 2026],
      targetTaxId: taxId,
      targetLabel: "Comune di Lamezia Terme",
      successfulArchives: [archive("2025-01", record("B123456789", "2025-01"))],
      catalogPeriodsByYear,
      attemptedResources: 1,
      failedResources: 0,
      failureCategory: null,
      currentYear: 2026,
    });
    assert.deepEqual(first.completedYears, []);
    assert.deepEqual(first.completedPeriods, ["2025-01"]);
    assert.equal(first.status, "current");

    const second = mergeAuthorityDiscoveryAttempt({
      previous: first,
      attemptedAt: "2026-09-07T00:00:00.000Z",
      requestedYears: [2025, 2026],
      targetTaxId: taxId,
      targetLabel: "Comune di Lamezia Terme",
      successfulArchives: [archive("2025-02", record("A01D5289C5", "2025-02"))],
      catalogPeriodsByYear,
      attemptedResources: 1,
      failedResources: 0,
      failureCategory: null,
      currentYear: 2026,
    });
    assert.deepEqual(second.completedYears, [2025]);
    assert.deepEqual(second.completedPeriods, ["2025-01", "2025-02"]);
    assert.deepEqual(
      second.records.map((item) => item.cig),
      ["A01D5289C5", "B123456789"],
    );
  });

  it("marks a partially successful acquisition degraded while retaining successful records", () => {
    const partial = mergeAuthorityDiscoveryAttempt({
      previous: createPendingAnacAuthorityDiscoverySnapshot(
        "2026-09-01T00:00:00.000Z",
        taxId,
      ),
      attemptedAt: "2026-09-06T00:00:00.000Z",
      requestedYears: [2025, 2026],
      targetTaxId: taxId,
      targetLabel: "Comune di Lamezia Terme",
      successfulArchives: [archive("2025-01", record("B123456789", "2025-01"))],
      catalogPeriodsByYear: new Map([[2025, ["2025-01", "2025-02"]]]),
      attemptedResources: 2,
      failedResources: 1,
      failureCategory: "source-unavailable",
      currentYear: 2026,
    });

    assert.equal(partial.status, "degraded");
    assert.equal(partial.lastSuccessAt, "2026-09-06T00:00:00.000Z");
    assert.equal(partial.failureCategory, "source-unavailable");
    assert.equal(partial.records.length, 1);
    assert.deepEqual(partial.completedPeriods, ["2025-01"]);
    assert.deepEqual(partial.completedYears, []);
    assert.match(partial.limitations.at(-1) ?? "", /1\/2 risorse/u);
  });

  it("preserves last-known-good coverage when a later attempt fails", () => {
    const previous = mergeAuthorityDiscoveryAttempt({
      previous: createPendingAnacAuthorityDiscoverySnapshot(
        "2026-09-01T00:00:00.000Z",
        taxId,
      ),
      attemptedAt: "2026-09-06T00:00:00.000Z",
      requestedYears: [2025, 2026],
      targetTaxId: taxId,
      targetLabel: "Comune di Lamezia Terme",
      successfulArchives: [archive("2025-01", record("B123456789", "2025-01"))],
      catalogPeriodsByYear: new Map([[2025, ["2025-01"]]]),
      attemptedResources: 1,
      failedResources: 0,
      failureCategory: null,
      currentYear: 2026,
    });

    const failed = mergeAuthorityDiscoveryAttempt({
      previous,
      attemptedAt: "2026-09-07T00:00:00.000Z",
      requestedYears: [2025, 2026],
      targetTaxId: taxId,
      targetLabel: "Comune di Lamezia Terme",
      successfulArchives: [],
      catalogPeriodsByYear: new Map(),
      attemptedResources: 1,
      failedResources: 1,
      failureCategory: "source-unavailable",
      currentYear: 2026,
    });

    assert.equal(failed.status, "stale");
    assert.equal(failed.lastSuccessAt, "2026-09-06T00:00:00.000Z");
    assert.equal(failed.records.length, 1);
    assert.equal(failed.failureCategory, "source-unavailable");
  });
});

function archive(period: string, item: AnacBdncpRecord) {
  return {
    period,
    year: Number(period.slice(0, 4)),
    url: `https://dati.anticorruzione.it/opendata/download/dataset/cig-${period.slice(0, 4)}/filesystem/${period.replace("-", "")}01-cig_csv.zip`,
    retrievedAt: "2026-09-06T00:00:00.000Z",
    recordsScanned: 100,
    records: [item],
  };
}

function record(cig: string, period: string): AnacBdncpRecord {
  return {
    cig,
    title: `Contratto ${cig}`,
    contractingAuthority: "Comune di Lamezia Terme",
    contractingAuthorityCode: null,
    contractingAuthorityTaxId: taxId,
    tenderAmount: 100,
    procedureType: null,
    procedureCode: null,
    publicationDate: `${period}-01`,
    submissionDeadline: null,
    cpvCode: null,
    cpvDescription: null,
    cpvIsPrimary: null,
    outcomeCode: null,
    outcome: null,
    outcomeDate: null,
    recordId: null,
    sourceArchiveUrl: `https://dati.anticorruzione.it/opendata/download/dataset/cig-${period.slice(0, 4)}/filesystem/${period.replace("-", "")}01-cig_csv.zip`,
    sourcePeriod: period,
    acquiredAt: "2026-09-06T00:00:00.000Z",
  };
}
