import { describe, expect, it } from "vitest";

import { assessSourceHealth, SOURCE_HEALTH } from "@/data/sourceHealth";
import fuelDaily from "@/data/carburanti/oggi.json";
import { LAMEZIA_OPEN_DATA_SERIES } from "@/data/lameziaOpenDataSeriesStatus";
import { ALBO_OPERATIONAL_STATUS } from "@/data/alboStatus";
import { LAMEZIA_PNRR_STATIC_DATA as pnrr } from "@/data/lameziaPnrr";
import { pnrrVerificationFor } from "@/data/lameziaPnrrVerification";
import d7b from "@/data/generated/lameziaD7bSnapshot.json";
import str from "@/data/generated/lameziaIstatStr2026.json";
import rcs from "@/data/generated/lameziaIstatRcs2026.json";
import rcsCit from "@/data/generated/lameziaIstatRcsCitizenship2026.json";
import idise from "@/data/generated/lameziaIstatIdise2023.json";
import { ispraWasteSnapshot, ispraWasteTerritorialComparison } from "@/data/ispraWasteSnapshot";
import idiseContext from "@/data/generated/lameziaIstatIdiseContext2023.json";
import { documentedConfiscatedAssetsRegistry } from "@/data/documentedConfiscatedAssets";

describe("SOURCE_HEALTH", () => {
  it("derives the public register from versioned evidence", () => {
    expect(SOURCE_HEALTH.sources).toHaveLength(21);
    expect(SOURCE_HEALTH.generatedAt).toBeTruthy();
    expect(SOURCE_HEALTH.traceabilityScore).toBeGreaterThan(0);
    expect(SOURCE_HEALTH.freshnessScore).toBeGreaterThanOrEqual(0);
    expect(SOURCE_HEALTH.freshnessScore).toBeLessThanOrEqual(100);
  });

  it("does not assign a recurring freshness score to the historic Albo", () => {
    const historic = SOURCE_HEALTH.sources.find((source) => source.id === "albo-pretorio");
    expect(historic).toMatchObject({ status: "archived", freshnessScore: null });
    expect(historic?.statusReason).toMatch(/non soggetto.*cadenza/i);
    const warning = ALBO_OPERATIONAL_STATUS.warnings[0];
    if (warning) expect(historic?.cautionNote).toBe(warning);
    expect(historic?.lastUpdatedAt).toBe(ALBO_OPERATIONAL_STATUS.last_update);
    expect(historic?.sourceUrl).toBe(ALBO_OPERATIONAL_STATUS.source_url);
    const activeScores = SOURCE_HEALTH.sources
      .filter(source => source.id !== "albo-pretorio")
      .map(source => source.freshnessScore);
    expect(activeScores.every(score => score !== null)).toBe(true);
    expect(SOURCE_HEALTH.freshnessScore).toBe(Math.round(
      activeScores.reduce<number>((sum, score) => sum + (score ?? 0), 0) / activeScores.length,
    ));
  });

  it("uses only the official MIMIT edition as evidence without inventing a check time, and distinguishes registered versus observed stations",()=>{
    const row=SOURCE_HEALTH.sources.find(s=>s.id==="mimit-prezzi-carburanti");
    const rows=Object.values(fuelDaily.groups).flatMap(group=>group.rows);
    expect(row).toMatchObject({lastCheckedAt:fuelDaily.date,lastUpdatedAt:fuelDaily.date,
      checkKind:"materialization",route:"/opendata/carburanti"});
    expect(row?.metricLabel).toBe(`${rows.length} rilevazioni · ${new Set(rows.map(r=>r.id)).size} impianti osservati su ${fuelDaily.stations} registrati`);
    expect(row?.cautionNote).toMatch(/ciclo separato.*diversa/);
    expect(row?.statusReason).toMatch(/data e ora.*non sono attestate/);
    expect(row?.history).toEqual([{at:fuelDaily.date,kind:"source-update",label:"Edizione delle estrazioni MIMIT conservata, senza orario di controllo attestato"}]);
    expect(row?.openDataDatasetId).toBeUndefined();
    expect(SOURCE_HEALTH.openDataCoverage.published).toBe(11);
  });

  it("keeps every integrated source traceable", () => {
    const ids = new Set(SOURCE_HEALTH.sources.map((source) => source.id));

    expect(ids.size).toBe(SOURCE_HEALTH.sources.length);
    for (const source of SOURCE_HEALTH.sources) {
      expect(source.name).toBeTruthy();
      expect(source.evidenceLabel).toBeTruthy();
      expect(source.metricLabel).toBeTruthy();
      expect(source.cautionNote).toBeTruthy();
      expect(source.statusReason).toBeTruthy();
      expect(source.history.length).toBeGreaterThan(0);
      expect(source.route).toMatch(/^\//);
      expect(source.sourceUrl).toMatch(/^https:\/\//);
      expect(source.lastCheckedAt).toBeTruthy();
      expect(source.traceabilityScore).toBeGreaterThanOrEqual(0);
      expect(source.traceabilityScore).toBeLessThanOrEqual(100);
      if (source.status === "archived") {
        expect(source.freshnessScore).toBeNull();
      } else {
        expect(source.freshnessScore).toBeGreaterThanOrEqual(0);
        expect(source.freshnessScore).toBeLessThanOrEqual(100);
      }
    }
  });

  it("covers every dataset published in the Open Data archive", () => {
    expect(SOURCE_HEALTH.openDataCoverage).toEqual({
      published: 11,
      monitored: 11,
      percentage: 100,
      missingDatasetIds: [],
    });

    const datasetIds = SOURCE_HEALTH.sources
      .map((source) => source.openDataDatasetId)
      .filter(Boolean);
    expect(new Set(datasetIds).size).toBe(11);
  });

  it("registers the independently retrieved D7B edition without inflating dataset coverage or claiming a current API check", () => {
    const row = SOURCE_HEALTH.sources.find(s => s.id === "opendata-istat-d7b-mensile");
    const municipal = SOURCE_HEALTH.sources.find(s => s.id === "opendata-trend-demografico");
    expect(row).toMatchObject({ lastCheckedAt: d7b.retrievedAt, lastUpdatedAt: d7b.editionDate,
      sourceUrl: d7b.releaseUrl, route: "/opendata?tema=population-society&dataset=lamezia-demographic-trend" });
    expect(row?.lastCheckedAt).not.toBe(row?.lastUpdatedAt);
    expect(row?.summaryNote).toMatch(/settembre 2026.*provvisorio.*17 dicembre 2026.*non servizio corrente/);
    expect(row?.metricLabel).toMatch(/9 mesi riconciliati/);
    expect(row?.openDataDatasetId).toBeUndefined();
    expect(municipal?.checkKind).toBe("materialization");
    expect(SOURCE_HEALTH.openDataCoverage.published).toBe(11);
  });

  it("keeps the STR edition and its unresolved cross-check distinct from the municipal source", () => {
    const row=SOURCE_HEALTH.sources.find(s=>s.id==="opendata-istat-str-annuale");
    expect(row).toMatchObject({lastCheckedAt:str.source.checkedAt,lastUpdatedAt:null,sourceUrl:str.source.url});
    expect(row?.status).not.toBe("ok");
    expect(row?.summaryNote).toMatch(/5\.752.*definitivo non attestato.*P03 non riuscito/);
    expect(row?.openDataDatasetId).toBeUndefined();
    expect(SOURCE_HEALTH.openDataCoverage.published).toBe(11);
    expect(SOURCE_HEALTH.sources.find(s=>s.id==="opendata-residenti-stranieri")?.checkKind).toBe("materialization");
  });

  it("registers the independently retrieved RCS year and not an API recovery or new dataset", () => {
    const row=SOURCE_HEALTH.sources.find(s=>s.id==="opendata-istat-rcs-nascita");
    expect(row).toMatchObject({lastCheckedAt:rcs.source.checkedAt,lastUpdatedAt:null,sourceUrl:rcs.source.url});
    expect(row?.status).not.toBe("ok");
    expect(row?.metricLabel).toMatch(/110 righe per paese, totale riconciliato/);
    expect(row?.summaryNote).toMatch(/6\.662.*stato definitivo non attestato/);
    expect(row?.route).toMatch(/#paese-nascita$/);
    expect(row?.openDataDatasetId).toBeUndefined();
    expect(SOURCE_HEALTH.openDataCoverage.published).toBe(11);
  });

  it("registers the independently retrieved RCS citizenship, not the RCS birth or STR age table",()=>{
    const row=SOURCE_HEALTH.sources.find(s=>s.id==="opendata-istat-rcs-cittadinanza");
    expect(row).toMatchObject({lastCheckedAt:rcsCit.source.checkedAt,lastUpdatedAt:null,sourceUrl:rcsCit.source.url});
    expect(row?.status).not.toBe("ok");expect(row?.metricLabel).toMatch(/90 righe di cittadinanza, due totali riconciliati/);
    expect(row?.summaryNote).toMatch(/5\.752.*stato definitivo non attestato/);expect(row?.route).toMatch(/#cittadinanza$/);
    expect(row?.openDataDatasetId).toBeUndefined();expect(SOURCE_HEALTH.openDataCoverage.published).toBe(11);
  });

  it("keeps IDISE source dates and official coverage separate from the census geometry", () => {
    const r=SOURCE_HEALTH.sources.find(s=>s.id==="opendata-istat-idise");
    expect(r).toMatchObject({lastCheckedAt:idise.source.retrievedAt,lastUpdatedAt:idise.source.regionalEditionDate,sourceUrl:idise.source.url});
    expect(r?.metricLabel).toMatch(/15\/317.*altre non classificate/);
    expect(r?.summaryNote).toMatch(/2 aree, 15 sezioni/);
    expect(r?.openDataDatasetId).toBeUndefined();
    expect(SOURCE_HEALTH.openDataCoverage.published).toBe(11);
  });

  it("keeps elementary indicator comparison separate from the regional IDISE areas", () => {
    const r=SOURCE_HEALTH.sources.find(s=>s.id==="opendata-istat-idise-context");
    expect(r).toMatchObject({lastCheckedAt:idiseContext.source.retrievedAt,lastUpdatedAt:"2026-12-09",sourceUrl:idiseContext.source.workbookUrl});
    expect(r?.metricLabel).toMatch(/4 geografie.*9 indicatori/);
    expect(r?.route).toMatch(/#idise-confronto$/);
    expect(SOURCE_HEALTH.openDataCoverage.published).toBe(11);
  });

  it("registers separate ISPRA municipal and report dates without inflating the dataset catalogue", () => {
    const municipal = SOURCE_HEALTH.sources.find(s => s.id === "opendata-ispra-catasto-rifiuti");
    const report = SOURCE_HEALTH.sources.find(s => s.id === "opendata-ispra-rapporto-rifiuti");
    expect(municipal).toMatchObject({
      lastCheckedAt: ispraWasteSnapshot.retrievedOn, lastUpdatedAt: ispraWasteSnapshot.sourceUpdatedOn,
      sourceUrl: ispraWasteSnapshot.sourceUrl, route: "/opendata?tema=climate-territory#waste-collection-data",
    });
    expect(report).toMatchObject({
      lastCheckedAt: ispraWasteTerritorialComparison.checkedOn, lastUpdatedAt: ispraWasteTerritorialComparison.release,
      sourceUrl: ispraWasteTerritorialComparison.reportUrl + "#page=" + ispraWasteTerritorialComparison.territorialTable.pdfPage,
      route: "/opendata?tema=climate-territory#waste-territorial-comparison",
    });
    expect(municipal?.lastCheckedAt).not.toBe(report?.lastCheckedAt);
    expect(municipal?.summaryNote).toMatch(/non servizio corrente/);
    expect(report?.summaryNote).toMatch(/quote territoriali, non medie comunali/);
    expect(municipal?.openDataDatasetId).toBeUndefined();
    expect(report?.openDataDatasetId).toBeUndefined();
    expect(SOURCE_HEALTH.openDataCoverage.published).toBe(11);
  });

  it("keeps household verification separate from the ISTAT source update", () => {
    const household = SOURCE_HEALTH.sources.find(
      (source) => source.id === "opendata-famiglie-componenti-2023",
    );

    expect(household).toMatchObject({
      lastCheckedAt: "2026-09-01T18:11:15.000Z",
      lastUpdatedAt: "2026-06-09",
    });
    expect(household?.lastCheckedAt).not.toBe(household?.lastUpdatedAt);
  });

  it("registers the tourism edition separately from the manual source check", () => {
    const source = SOURCE_HEALTH.sources.find((item) => item.openDataDatasetId === "lamezia-tourist-stays-2025");
    expect(source).toMatchObject({
      lastCheckedAt: "2026-12-09",
      lastUpdatedAt: "2026-07-15",
      expectedRefresh: expect.stringMatching(/manuale/i),
      cautionNote: expect.stringMatching(/non sono direttamente confrontabili/i),
    });
  });

  it("distinguishes recent Forecast coverage from ERA5 in the climate caution", () => {
    const source = SOURCE_HEALTH.sources.find(
      (item) => item.openDataDatasetId === "lamezia-climate-daily",
    );
    expect(source?.cautionNote).toMatch(/Forecast/);
    expect(source?.cautionNote).toMatch(/ERA5/);
    expect(source?.cautionNote).toMatch(/non sostituiscono.*misurazioni certificate.*allerte/i);
  });

  it("separates OpenCUP retained evidence, acquisition state and an exact verification receipt", () => {
    const row = SOURCE_HEALTH.sources.find(source => source.id === "opendata-pnrr-progetti");
    const { coverage, metadata } = pnrr;
    const receipt = pnrrVerificationFor(pnrr);
    expect(row?.summaryNote).toBe(`OpenCUP: ${coverage.projects_with_opencup_fresh} aggiornati · ${coverage.projects_with_opencup_stale} conservati non aggiornati · ${coverage.projects_pending_opencup} in attesa.`);
    expect(row?.lastCheckedAt).toBe(receipt?.checkedAt ?? metadata.materialized_at);
    expect(row?.checkKind).toBe(receipt ? undefined : "materialization");
    if (!receipt) expect(row?.statusReason).toMatch(/non.*ultimo tentativo/i);
    if (coverage.projects_with_opencup_fresh < coverage.projects_with_cup) {
      expect(row?.status).not.toBe("ok");
    }
  });

  it("explains missing, stale and warning states without substantive claims", () => {
    expect(
      assessSourceHealth({ value: null, expectedDays: 1, traceability: 100 }),
    ).toMatchObject({
      status: "missing",
      reason: expect.stringMatching(/timestamp/i),
    });

    expect(
      assessSourceHealth({
        value: "2020-01-01T00:00:00.000Z",
        expectedDays: 1,
        traceability: 100,
      }),
    ).toMatchObject({
      status: "stale",
      reason: expect.stringMatching(/soglia tecnica/i),
    });

    expect(
      assessSourceHealth({
        value: new Date().toISOString(),
        expectedDays: 30,
        traceability: 100,
        hasWarnings: true,
      }),
    ).toMatchObject({
      status: "warning",
      reason: expect.stringMatching(/controllo manuale/i),
    });
  });

  it("does not treat a failed source check as fresh merely because the snapshot is recent", () => {
    for (const value of [new Date().toISOString(), null]) {
      expect(assessSourceHealth({
        value, expectedDays: 14, traceability: 100, sourceCheckFailed: true,
      })).toMatchObject({
        status: "error",
        reason: expect.stringMatching(/ultimo dato verificato conservato/i),
      });
    }
  });

  it("distinguishes integrity-only checks from source freshness", () => {
    const value = new Date().toISOString();
    expect(assessSourceHealth({
      value, expectedDays: 45, traceability: 100, sourceIntegrityOnly: true,
    })).toMatchObject({
      status: "warning", reason: expect.stringMatching(/integrità.*copia.*fonte/i),
    });
    expect(assessSourceHealth({
      value: "2020-01-01T00:00:00Z", expectedDays: 45, traceability: 100, sourceIntegrityOnly: true,
    }).status).toBe("stale");
    expect(assessSourceHealth({
      value, expectedDays: 45, traceability: 100, sourceIntegrityOnly: true, sourceCheckFailed: true,
    }).status).toBe("error");
  });

  it("never promotes the integrity-only airport snapshot to a source check", () => {
    for (const series of LAMEZIA_OPEN_DATA_SERIES.filter(s => s.source_check_status === "integrity_only")) {
      const row = SOURCE_HEALTH.sources.find(s => s.openDataDatasetId === series.id);
      if (!row) continue;
      expect(row.status).not.toBe("ok");
      expect(row.checkKind).toBe("materialization");
      expect(row.lastCheckedAt).toBe(series.materialised_at);
      expect(row.summaryNote).toMatch(/integrità.*copia.*fonte/i);
    }
  });

  it("uses saved-evidence dates for generated snapshots, not claimed check times", () => {
    for (const id of ["atlante-istat-sezioni", "opendata-clima-giornaliero", "opendata-traffico-aeroportuale", "opendata-trend-demografico", "opendata-famiglie-figli", "opendata-residenti-stranieri"]) {
      const row = SOURCE_HEALTH.sources.find(s => s.id === id);
      expect(row?.checkKind).toBe("materialization");
      expect(row?.statusReason).toMatch(/non.*ultimo tentativo/i);
    }
  });

  it("propagates the series check outcome without fabricating a new check date", () => {
    for (const series of LAMEZIA_OPEN_DATA_SERIES) {
      const row = SOURCE_HEALTH.sources.find(
        source => source.openDataDatasetId === series.id,
      );
      if (!row) continue;
      expect(row.status === "error").toBe(series.source_check_status === "failed");
      if (series.source_check_status === "failed") {
        expect(row.lastCheckedAt).toBe(series.materialised_at);
        expect(row.statusReason).toMatch(/non indica l’orario/);
      }
    }
  });

  it("keeps later individual reuse-site source consultation separate from the registry verification", () => {
    const row = SOURCE_HEALTH.sources.find(source => source.id === "opendata-beni-confiscati-documentati");
    const registry = documentedConfiscatedAssetsRegistry;
    const latest = registry.records.flatMap(record => record.sources.map(s => s.consulted_at ?? "")).sort().at(-1);
    expect(latest).toBeTruthy();
    expect(row?.lastCheckedAt).toBe(`${registry.last_verified_at}T00:00:00.000Z`);
    if (latest && latest > registry.last_verified_at) {
      expect(row?.summaryNote).toMatch(/fonte puntuale consultata il.*verifica complessiva/i);
    }
  });

  it("does not expose synthetic runtime sources", () => {
    const serialized = JSON.stringify(SOURCE_HEALTH).toLowerCase();

    expect(serialized).not.toContain("mock");
    expect(serialized).not.toContain("ai-briefs");
    expect(serialized).not.toContain("futuro payload");
  });
});
