import { describe, expect, it } from "vitest";
import type { CivicIndex, GeoMatch } from "./civicAtlas";
import { withZones } from "./civicZones";
import {
  placeIdsForRecord,
  recordsForPlace,
  zoneWeights,
} from "../../../../lib/civic-atlas/src/query";
import {
  territoryComparison,
  territoryLevel,
} from "../../../../lib/civic-atlas/src/memory";
import { zoneCitta } from "./zoneCitta";

const place = (id: string, extra: Partial<GeoMatch> = {}): GeoMatch => ({
  id,
  label: id,
  kind: "microarea",
  confidence: "alta",
  source: "Prova",
  ...extra,
});
const area = (population: number | null) => ({
  sections: 1,
  covered: population === null ? 0 : 1,
  previousCovered: 1,
  matched: 1,
  population,
  previous: 100,
  children: null,
  seniors: 10,
  comparablePopulation: population,
  comparablePrevious: 100,
});
const record = (id: string, placeIds: string[]) => ({
  id,
  kind: "delibera",
  title: id,
  href: "/",
  sources: [],
  themes: [],
  phase: "deliberato",
  phaseEvidence: "",
  placeIds,
  placeConfidence: {},
});
const index = {
  version: "1+prova",
  sourceHash: "",
  sections: {},
  places: Object.fromEntries(
    [
      place("loc:07916010005"),
      place("loc:07916010008"),
      place("quartiere:nicastro"),
      place("edificio:x", { parentId: "loc:07916010005" }),
    ].map((p) => [p.id, p]),
  ),
  population: {
    byPlace: {
      "sez:0791600000006": area(475),
      "loc:07916010005": area(200),
    },
    city: area(475),
    source: { label: "ISTAT", url: "/" },
  },
  records: [
    record("delibera:1", ["loc:07916010005"]),
    record("delibera:2", ["loc:07916010008"]),
    record("delibera:3", ["edificio:x"]),
  ],
} as unknown as CivicIndex;

describe("le zone nell’indice civico", () => {
  const data = withZones(index);

  it("aggiunge le 39 zone e le mette per prime fra i livelli", () => {
    const zones = Object.values(data.places).filter((p) => p.kind === "zona");
    expect(zones).toHaveLength(zoneCitta.length);
    expect(territoryLevel(zones[0])).toBe("zone");
    expect(data.places["loc:07916010005"].zoneIds).toEqual(["zona:fronti"]);
  });

  it("assegna un atto alla zona del luogo citato, mai a quella del contesto", () => {
    expect(recordsForPlace(data, "zona:fronti").map((r) => r.id)).toEqual([
      "delibera:1",
      "delibera:2",
    ]);
    expect(data.places["loc:07916010005"].townZones).toBeUndefined();
  });

  it("divide un vecchio comune fra le zone comprese, in base ai residenti", () => {
    // Nicastro-Sambiase, per ISTAT, è un abitato solo: 18 zone più 12.
    expect(placeIdsForRecord(data, data.records[1])).toHaveLength(31);
    const weights = zoneWeights(data, ["loc:07916010008"]);
    expect([...weights.values()].reduce((n, w) => n + w, 0)).toBeCloseTo(1, 9);
    expect(weights.get("zona:scina")! / weights.get("zona:fronti")!).toBeCloseTo(5390 / 902, 1);
    // «Nicastro-Sambiase» e «Nicastro» insieme sono Nicastro, in qualunque ordine.
    const due = ["loc:07916010008", "quartiere:nicastro"];
    expect(zoneWeights(data, due).size).toBe(18);
    expect(zoneWeights(data, due)).toEqual(zoneWeights(data, [...due].reverse()));
    // «Fronti, Nicastro» è Fronti.
    expect([...zoneWeights(data, ["loc:07916010008", "loc:07916010005"])]).toEqual([["zona:fronti", 1]]);
  });

  it("somma i residenti delle sezioni e confronta le zone", () => {
    const rows = territoryComparison(data, new URLSearchParams(), "zone");
    expect(rows).toHaveLength(39);
    expect(rows.reduce((n, r) => n + (r.residents ?? 0), 0)).toBe(475);
    const fronti = rows.find((r) => r.place.id === "zona:fronti")!;
    expect(fronti.attention).toBe(2);
    expect(fronti.weightedAttention).toBeCloseTo(1 + zoneWeights(data, ["loc:07916010008"]).get("zona:fronti")!, 9);
    expect(rows.reduce((n, r) => n + r.weightedAttention, 0)).toBeCloseTo(2, 9);
  });

  it("si può ripetere sull’edizione aggiornata senza contare due volte", () => {
    expect(withZones(data)).toEqual(data);
  });
});
