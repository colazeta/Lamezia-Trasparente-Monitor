import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ATLANTE_INDICATORS,
  type AtlanteFeature,
  type AtlanteFeatureCollection,
  type AtlanteLayerMetadata,
  buildAtlanteCsv,
  buildAtlanteDistribution,
  buildDemoLayer,
  getAvailableIndicators,
  getSectionId,
  readIndicatorValue,
} from "./atlanteTerritoriale";

const base = resolve(
  import.meta.dirname,
  "../../../../data/processed/territorio/istat_sezioni_censimento_lamezia",
);
const collection: AtlanteFeatureCollection = JSON.parse(
  readFileSync(base + ".geojson", "utf8"),
);
const metadata: AtlanteLayerMetadata = JSON.parse(
  readFileSync(base + ".metadata.json", "utf8"),
);
const { features } = collection;
const indicators = getAvailableIndicators(collection);
const has2021 = features.some((f) => f.properties?.indicators_istat_2021);
const byId = new Map(
  ATLANTE_INDICATORS.map((indicator) => [indicator.id, indicator]),
);
const value = (feature: AtlanteFeature, id: string) =>
  readIndicatorValue(feature, byId.get(id)!);

describe("Atlante · sezioni ISTAT 2023", () => {
  it("verifica i conteggi e l’indice sui campi ISTAT di ogni sezione", () => {
    expect(features).toHaveLength(317);
    const current = indicators.filter((d) => !d.source2021);
    expect(current).toHaveLength(20);
    expect(indicators).toHaveLength(has2021 ? 27 : 20);
    for (const feature of features) {
      if (!feature.properties?.matched_istat_2023_variables) {
        expect(
          current.every((d) => readIndicatorValue(feature, d) === null),
        ).toBe(true);
        continue;
      }
      const fields = feature.properties.indicators_istat_2023 as Record<
        string,
        number
      >;
      const young = fields.p14 + fields.p15 + fields.p16;
      const older = fields.p27 + fields.p28 + fields.p29;
      expect(value(feature, "popolazione-0-14")).toBe(young);
      expect(value(feature, "popolazione-65-piu")).toBe(older);
      expect(value(feature, "stranieri")).toBe(fields.st1);
      expect(value(feature, "titoli-terziari")).toBe(fields.p90);
      expect(value(feature, "indice-vecchiaia")).toBe(
        young > 0 ? (100 * older) / young : null,
      );
    }
  });

  it.each([
    ["popolazione-0-14", 9010, 55],
    ["popolazione-65-piu", 14630, 38],
    ["stranieri", 5319, 93],
    ["titoli-terziari", 10371, 57],
  ] as const)(
    "verifica copertura, totale e zeri di %s",
    (id, sum, zeroCount) => {
      expect(
        buildAtlanteDistribution(features.map((f) => value(f, id))),
      ).toMatchObject({
        availableCount: 246,
        missingCount: 71,
        sum,
        zeroCount,
      });
    },
  );

  it("mantiene distinti gli zeri, i piccoli denominatori e i rapporti non definiti", () => {
    const index = "indice-vecchiaia";
    expect(
      buildAtlanteDistribution(features.map((f) => value(f, index))),
    ).toMatchObject({
      availableCount: 191,
      missingCount: 126,
      zeroCount: 7,
      max: 1800,
    });
    const ratio = (older: number | null, young: number | null) =>
      value(
        {
          type: "Feature",
          geometry: null,
          properties: {
            indicators_istat_2023: {
              popolazione_65_piu: older,
              popolazione_0_14: young,
            },
          },
        },
        index,
      );
    expect(ratio(0, 1)).toBe(0);
    expect(ratio(1, 0)).toBeNull();
    expect(ratio(1, null)).toBeNull();
    expect(ratio(null, 1)).toBeNull();
    expect(ratio(-1, 1)).toBeNull();
    expect(ratio(1, 0.1)).toBeNull();
  });

  it("esporta in CSV un record per sezione, con codici, unità e provenienza", () => {
    const csv = buildAtlanteCsv(features, indicators, metadata);
    const [header, ...rows] = csv.split("\r\n");
    expect(header).toMatch(/^\uFEFF"sezione_censimento_id";/);
    expect(rows).toHaveLength(features.length);
    for (const { id, unitLabel, period } of indicators) {
      const field = period === "2021" ? id : `${id}-${period ?? "2023"}`;
      expect(header).toContain(`"${field} [${unitLabel}]"`);
    }
    const row = (id: string) =>
      rows.find((line) => line.startsWith(`"${id}";`))!;
    expect(row("0791600000001")).toContain(";36;91;252,78;");
    expect(row("0791600000001")).toContain(metadata.sourcePages!.variables);
    expect(row("0791600000198")).toContain(";0;0;0;0;;");
    expect(row("0791600000204")).toContain(
      ";".repeat(indicators.length + 1) + '"ISTAT"',
    );
    for (const feature of features)
      expect(row(getSectionId(feature))).toBeDefined();
  });

  it("neutralizza le formule nel testo e non esporta dati dimostrativi", () => {
    const csv = buildAtlanteCsv([features[0]], indicators, {
      ...metadata,
      sourceDataset: '  =1+1;"test"',
    });
    expect(csv).toContain(`"'  =1+1;""test"""`);
    const demo = buildDemoLayer();
    const available = getAvailableIndicators(demo.collection);
    expect(available.map((i) => i.id)).toEqual(["popolazione-residente"]);
    expect(
      buildAtlanteCsv(demo.collection.features, available, demo.metadata),
    ).toBe("");
  });
});

describe("Atlante · sezioni ISTAT 2021 e variazioni", () => {
  const section: AtlanteFeature = {
    type: "Feature",
    geometry: null,
    properties: {
      sezione_censimento_id: "0791600000001",
      matched_istat_2021_variables: true,
      indicators_istat_2021: { pop21: 332, fam21: 0, abi21: 249, edi21: 148 },
      matched_istat_2023_variables: true,
      indicators_istat_2023: { p1: 284, pf1: 0, a8: 253 },
    },
  };
  const read = (overrides: AtlanteFeature["properties"], id: string) =>
    value(
      { ...section, properties: { ...section.properties, ...overrides } },
      id,
    );

  it("distingue aumenti, riduzioni e variazioni pari a zero", () => {
    expect(value(section, "residenti-2021")).toBe(332);
    expect(value(section, "famiglie-2021")).toBe(0);
    expect(value(section, "abitazioni-2021")).toBe(249);
    expect(value(section, "edifici-2021")).toBe(148);
    expect(value(section, "variazione-residenti")).toBe(-48);
    expect(value(section, "variazione-famiglie")).toBe(0);
    expect(value(section, "variazione-abitazioni")).toBe(4);
    expect(
      read({ indicators_istat_2023: { p1: 0 } }, "variazione-residenti"),
    ).toBe(-332);
    const available = getAvailableIndicators({
      type: "FeatureCollection",
      features: [section],
    });
    const [header, row] = buildAtlanteCsv([section], available, metadata).split(
      "\r\n",
    );
    expect(header).toContain('"popolazione-residente-2023 [persone]"');
    expect(header).toContain('"residenti-2021 [persone]"');
    expect(header).toContain('"variazione-residenti-2023−2021 [persone]"');
    expect(row).toContain(";-48;0;4;");
  });

  it("conserva il 2021 in assenza del 2023 ed esclude gli zeri tecnici e le sezioni fittizie", () => {
    expect(
      read({ matched_istat_2023_variables: false }, "residenti-2021"),
    ).toBe(332);
    expect(
      read({ matched_istat_2021_variables: false }, "famiglie-2021"),
    ).toBeNull();
    for (const overrides of [
      { matched_istat_2023_variables: false },
      { matched_istat_2021_variables: false },
      { indicators_istat_2021: { pop21: null } },
      { indicators_istat_2023: { p1: null } },
      { sezione_censimento_id: "0791608888881" },
      { sezione_censimento_id: "0791609999991" },
    ])
      expect(read(overrides, "variazione-residenti")).toBeNull();
  });

  it("verifica coperture e somme sullo strato disponibile", () => {
    if (!has2021) {
      expect(indicators.some((d) => d.source2021)).toBe(false);
      return;
    }
    for (const [id, availableCount, sum, zeroCount] of [
      ["residenti-2021", 249, 67409, 30],
      ["famiglie-2021", 249, 27302, 33],
      ["abitazioni-2021", 249, 36269, 2],
      ["edifici-2021", 249, 15451, 2],
      ["variazione-residenti", 242, -574, 33],
      ["variazione-famiglie", 242, 193, 47],
      ["variazione-abitazioni", 242, 623, 49],
    ] as const) {
      const summary = buildAtlanteDistribution(
        features.map((f) => value(f, id)),
      );
      expect(summary).toMatchObject({ availableCount, sum, zeroCount });
      expect(summary.bins.reduce((n, bin) => n + bin.count, 0)).toBe(
        availableCount,
      );
    }
  });
});
