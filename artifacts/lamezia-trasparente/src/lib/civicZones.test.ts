import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { CivicIndex, GeoMatch } from "./civicAtlas";
import { withZones } from "./civicZones";
import {
  placeIdsForRecord,
  recordsForPlace,
} from "../../../../lib/civic-atlas/src/query";
import {
  territoryComparison,
  territoryLevel,
} from "../../../../lib/civic-atlas/src/memory";
import { zoneCitta } from "./zoneCitta";

const { luoghi } = JSON.parse(
  readFileSync(
    path.resolve(import.meta.dirname, "../../public/data/atlante/zone.json"),
    "utf8",
  ),
);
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
  const data = withZones(index, { luoghi });

  it("aggiunge le 39 zone e le mette per prime fra i livelli", () => {
    const zones = Object.values(data.places).filter((p) => p.kind === "zona");
    expect(zones).toHaveLength(zoneCitta.length);
    expect(territoryLevel(zones[0])).toBe("zone");
    expect(data.places["loc:07916010005"].zoneIds).toEqual(["zona:fronti"]);
  });

  it("assegna un atto alla zona del luogo citato, mai a quella del contesto", () => {
    expect(recordsForPlace(data, "zona:fronti").map((r) => r.id)).toEqual([
      "delibera:1",
    ]);
    // La località ISTAT di Nicastro e Sambiase copre troppe zone per sceglierne una.
    expect(placeIdsForRecord(data, data.records[1])).toEqual([
      "loc:07916010008",
    ]);
  });

  it("somma i residenti delle sezioni e confronta le zone", () => {
    const rows = territoryComparison(data, new URLSearchParams(), "zone");
    expect(rows).toHaveLength(39);
    expect(rows.reduce((n, r) => n + (r.residents ?? 0), 0)).toBe(475);
    expect(rows.find((r) => r.place.id === "zona:fronti")!.attention).toBe(1);
  });

  it("si può ripetere sull’edizione aggiornata senza contare due volte", () => {
    expect(withZones(data, { luoghi })).toEqual(data);
  });
});
