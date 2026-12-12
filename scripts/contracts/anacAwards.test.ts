import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ANAC_AWARDS_BASE,
  buildAnacAwardsSnapshot,
  mergeAwardsArchives,
  sameAwardsContent,
  parseAnacAwardsCsv,
  selectAwardsArchives,
} from "./anacAwards";
import { AnacAwardsCsvMatcher } from "./anacAwardsStreaming";

describe("ANAC Aggiudicazioni enrichment", () => {
  it("maps num_imprese_offerenti without substituting admitted offers", () => {
    const csv = [
      "cig;num_imprese_offerenti;numero_offerte_ammesse;numero_offerte_escluse;data_aggiudicazione_definitiva;importo_aggiudicazione;esito",
      "B123456789;1;1;0;13/09/2024;10.400,00;AGGIUDICATA",
      "A01D5289C5;;4;1;14/09/2024;20.000,00;AGGIUDICATA",
    ].join("\n");
    const parsed = parseAnacAwardsCsv(
      csv,
      new Set(["B123456789", "A01D5289C5"]),
      {
        url: "https://dati.anticorruzione.it/opendata/download/dataset/aggiudicazioni/filesystem/aggiudicazioni_csv.zip",
        acquiredAt: "2026-09-02T18:00:00.000Z",
      },
    );

    assert.equal(parsed.recordsScanned, 2);
    assert.equal(parsed.records[0]?.numberOfTenderers, null);
    assert.equal(parsed.records[0]?.admittedOffers, 4);
    assert.equal(parsed.records[1]?.numberOfTenderers, 1);
    assert.equal(parsed.records[1]?.awardAmount, 10400);
    assert.equal(parsed.records[1]?.awardDate, "2024-09-13");
  });

  it("ignores acquisition clocks but preserves subsequent corrections", () => {
    const make = (generatedAt: string, count: number) =>
      buildAnacAwardsSnapshot({
        generatedAt,
        trackedCigs: ["B123456789"],
        archiveUrl: ANAC_AWARDS_BASE,
        parsed: parseAnacAwardsCsv(
          "cig;num_imprese_offerenti\nB123456789;" + count,
          new Set(["B123456789"]),
          { url: ANAC_AWARDS_BASE, acquiredAt: generatedAt },
        ),
      });
    const first = make("2026-09-02T18:00:00.000Z", 1);
    const next = "2026-09-03T18:00:00.000Z";
    assert.equal(sameAwardsContent(first, make(next, 1)), true);
    assert.equal(sameAwardsContent(first, make(next, 2)), false);
  });

  it("rejects malformed tenderer counts instead of coercing them", () => {
    const parsed = parseAnacAwardsCsv(
      "cig,num_imprese_offerenti\nB123456789,1.5\nA01D5289C5,-1\n",
      new Set(["B123456789", "A01D5289C5"]),
      {
        url: "https://dati.anticorruzione.it/a.zip",
        acquiredAt: "2026-09-02T18:00:00.000Z",
      },
    );
    assert.deepEqual(
      parsed.records.map((record) => record.numberOfTenderers),
      [null, null],
    );
  });

  it("keeps the more complete row when a CIG is repeated", () => {
    const parsed = parseAnacAwardsCsv(
      [
        "cig;num_imprese_offerenti;numero_offerte_ammesse;esito",
        "B123456789;2;;",
        "B123456789;2;2;AGGIUDICATA",
      ].join("\n"),
      new Set(["B123456789"]),
      {
        url: "https://dati.anticorruzione.it/a.zip",
        acquiredAt: "2026-09-02T18:00:00.000Z",
      },
    );
    assert.equal(parsed.records.length, 1);
    assert.equal(parsed.records[0]?.admittedOffers, 2);
    assert.equal(parsed.records[0]?.outcome, "AGGIUDICATA");
  });

  it("materialises source provenance separately from the procurement feed", () => {
    const parsed = parseAnacAwardsCsv(
      "cig;num_imprese_offerenti\nB123456789;1\n",
      new Set(["B123456789"]),
      {
        url: "https://dati.anticorruzione.it/a.zip",
        acquiredAt: "2026-09-02T18:00:00.000Z",
      },
    );
    const snapshot = buildAnacAwardsSnapshot({
      generatedAt: "2026-09-02T18:00:00.000Z",
      trackedCigs: ["B123456789"],
      archiveUrl: "https://dati.anticorruzione.it/a.zip",
      parsed,
    });
    assert.equal(snapshot.source.id, "anac-open-data-aggiudicazioni");
    assert.equal(
      snapshot.records[0]?.sourceArchiveUrl,
      "https://dati.anticorruzione.it/a.zip",
    );
  });
});

describe("ANAC Aggiudicazioni catalogue and monthly revisions", () => {
  const base = ANAC_AWARDS_BASE;
  const april = base.replace(
    "aggiudicazioni_csv",
    "20260401-aggiudicazioni_csv",
  );
  const december = base.replace(
    "aggiudicazioni_csv",
    "20261201-aggiudicazioni_csv",
  );
  const tracked = new Set(["B123456789"]);
  const acquiredAt = "2026-12-12T08:00:00.000Z";
  const header =
    "cig;esito;num_imprese_offerenti;data_aggiudicazione_definitiva;importo_aggiudicazione;criterio_aggiudicazione";
  const csv = (url: string, ...records: string[]) =>
    parseAnacAwardsCsv([header, ...records].join("\n"), tracked, {
      url,
      acquiredAt,
    });

  it("accepts only canonical ANAC files and orders the base before unique deltas", () => {
    const catalogue = (urls: string[]) => ({
      success: true,
      result: {
        name: "aggiudicazioni",
        resources: urls.map((url) => ({ url })),
      },
    });
    const files = [
      december,
      april,
      april,
      base,
      base.replace("csv", "json"),
      december.replace("202612", "202613"),
      december.replace("https:", "http:"),
      base.replace(".it/", ".it.example.org/"),
      april.replace("aggiudicazioni/", "cig/"),
    ];
    assert.deepEqual(selectAwardsArchives(catalogue(files)), [
      base,
      april,
      december,
    ]);
    assert.deepEqual(selectAwardsArchives(catalogue([december])), []);
    assert.deepEqual(selectAwardsArchives("<html>error</html>"), []);
  });

  it("keeps a later complete source row without inventing fields or adding past values", () => {
    const merged = mergeAwardsArchives([
      csv(base, "B123456789;AGGIUDICATA;2;12/01/2025;12.500,00;MINOR PREZZO"),
      csv(april, "B123456789;AGGIUDICATA;2;12/01/2025;7600.10;MINOR PREZZO"),
      csv(
        december,
        "B123456789;ANNULLATA;;;;",
        "B999999999;AGGIUDICATA;1;12/01/2025;700;PREZZO",
      ),
    ]);
    assert.equal(merged.recordsScanned, 4);
    assert.equal(merged.records.length, 1);
    assert.equal(merged.records[0].sourceArchiveUrl, december);
    assert.equal(merged.records[0].outcome, "ANNULLATA");
    assert.equal(merged.records[0].awardDate, null);
    assert.equal(merged.records[0].awardCriterion, null);
    assert.equal(merged.records[0].numberOfTenderers, null);
    assert.equal(merged.records[0].awardAmount, null);
  });

  it("refuses ambiguous same-file rows, malformed rows and empty archives", () => {
    const record = "B123456789;AGGIUDICATA;1;2025-04-04;500;MINOR PREZZO";
    assert.throws(
      () => csv(base, record, record.replace("500", "600")),
      /Ambiguous/,
    );
    assert.throws(
      () => csv(base, "B123456789;AGGIUDICATA"),
      /Invalid ANAC award/,
    );
    assert.throws(() => mergeAwardsArchives([csv(base)]), /Empty/);
    const live = new AnacAwardsCsvMatcher(
      tracked,
      { url: base, acquiredAt },
      true,
    );
    assert.throws(() => live.push("cig;num_imprese_offerenti\n"), /Incomplete/);
  });

  it("keeps only selected fields when streaming quotes and rejects invalid dates or amounts", () => {
    const matcher = new AnacAwardsCsvMatcher(tracked, {
      url: base,
      acquiredAt,
    });
    for (const ch of [
      header + ";operatore",
      'B123456789;AGGIUDICATA;1;2026-02-31;1e6;"PREZZO; ""A""";RISERVATO',
    ].join("\r\n")) {
      matcher.push(ch);
    }
    const result = matcher.finish();
    assert.equal(result.records[0].awardDate, null);
    assert.equal(result.records[0].awardAmount, null);
    assert.equal(result.records[0].awardCriterion, 'PREZZO; "A"');
    assert.ok(!JSON.stringify(result).includes("RISERVATO"));
  });
});
