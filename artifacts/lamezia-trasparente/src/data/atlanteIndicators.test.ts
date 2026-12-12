import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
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
const byId = new Map(indicators.map((indicator) => [indicator.id, indicator]));
const value = (feature: AtlanteFeature, id: string) =>
  readIndicatorValue(feature, byId.get(id)!);

describe("Atlante · sezioni ISTAT 2023", () => {
  it("verifica i conteggi e l’indice sui campi ISTAT di ogni sezione", () => {
    expect(features).toHaveLength(317);
    expect(byId.size).toBe(20);
    for (const feature of features) {
      if (!feature.properties?.matched_istat_2023_variables) {
        expect(
          indicators.every((d) => readIndicatorValue(feature, d) === null),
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
    for (const { id, unitLabel } of indicators) {
      expect(header).toContain(`"${id} [${unitLabel}]"`);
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
