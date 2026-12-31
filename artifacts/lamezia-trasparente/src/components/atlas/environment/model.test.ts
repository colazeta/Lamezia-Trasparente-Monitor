import { describe, expect, it } from "vitest";
import {
  cases,
  day,
  geo,
  group,
  hour,
  ignitionSchema,
  initial,
  level,
  locate,
  recurrence,
  registry,
  repeat,
  visibleReadings,
  sourceFor,
  sources,
  satelliteCycleLabel,
  validUpdate,
  type Reading,
} from "./model";

function pixel(
  minutes = 0,
  x = 16.247,
  s: Reading["s"] = "FCI",
  q: Reading["q"] = s === "FCI" ? 80 : "nominal",
): Reading {
  return {
    t: new Date(Date.UTC(2026, 5, 28, 12, minutes)).toISOString(),
    s,
    x,
    y: 38.87,
    q,
    size: s === "FCI" ? 875 : 350,
    mw: 34,
  };
}

describe("Origine dei segnali", () => {
  it("rimuove i duplicati, unisce i sensori e limita tempo e distanza al primo punto", () => {
    const p = pixel(0, 16.247, "N20");
    const q = pixel(120, 16.257, "N21");
    const next = pixel(125, 16.267, "N20");
    const rows = [p, q, p, next, pixel(181, 16.249, "N20")];
    const events = group(rows);
    expect(events).toHaveLength(3);
    expect(events.find((e) => e.points.length === 2)?.points).toEqual([p, q]);
    expect(group(rows.reverse())).toEqual(events);
  });
  it("richiede cicli diversi e vicini, ignora confidenza bassa e passaggi tardivi", () => {
    const p = pixel();
    for (const q of [
      pixel(0, 16.248),
      pixel(30),
      pixel(21),
      pixel(10, 16.29),
      pixel(10, 16.247, "FCI", 49),
      pixel(10, 16.247, "N20"),
    ]) {
      expect(repeat([p, q])).toBeUndefined();
    }
    expect(repeat([p, pixel(20)])).toBe(pixel(20).t);
    expect(group([pixel(0, 16.247, "FCI", 1)])).toEqual([]);
  });
  it("evita di spostare l’origine sulla propagazione successiva", () => {
    const first = pixel(),
      refined = pixel(60, 16.248, "N20"),
      late = pixel(61, 16.254, "N20");
    expect(locate([first, late])).toMatchObject({
      method: "FCI",
      radius: 1000,
      x: first.x,
    });
    expect(locate([late, first, refined])).toMatchObject({
      method: "VIIRS",
      radius: 350,
      x: refined.x,
    });
    expect(locate([])).toBeNull();
  });
  it("accetta un punto solo da una scheda con riferimento e precisione espliciti", () => {
    const proof = ignitionSchema.parse({
      x: 16.246,
      y: 38.87,
      accuracy: 25,
      authority: "Ente di esempio",
      url: "https://example.org/atto",
      locator: "p. 7",
      evidence: "innesco esplicito",
    });
    for (const bad of [
      { accuracy: 0 },
      { authority: "" },
      { x: 16.191 },
      { locator: " " },
      { url: "javascript:void(0)" },
      { evidence: "sito" },
    ]) {
      expect(ignitionSchema.safeParse({ ...proof, ...bad }).success).toBe(
        false,
      );
    }
    const [e] = group([], [{ ...cases[1], id: "fixture", ignition: proof }]);
    expect(level(e)).toBe("Innesco documentato");
    expect(geo([e]).features[0]).toMatchObject({
      geometry: { type: "Point", coordinates: [proof.x, proof.y] },
      properties: { raggio_m: 25, ente: proof.authority },
    });
  });
  it("conta giorni locali distinti nella griglia e gestisce il cambio di data", () => {
    const same = group([pixel(), pixel(200)]);
    expect(recurrence(same)).toEqual([]);
    expect(
      recurrence(group([pixel(), pixel(200), pixel(650)]))[0],
    ).toMatchObject({ days: 2, years: 1 });
    expect(day("2026-06-28T22:01:00Z")).toBe("2026-06-29");
    expect(hour("2026-06-28T12:28:26Z")).toBe("14:28");
  });
});
describe("Casi e aggiornamenti", () => {
  it("ricostruisce ex SIR senza duplicare i passaggi né convertire il sito in innesco", () => {
    const first = cases.find((e) => e.id === "ex-sir-20260628")!;
    const events = group(first.points, [first]);
    expect(events).toHaveLength(1);
    const e = events[0];
    expect(e.points).toHaveLength(19);
    expect(e.origin).toMatchObject({ method: "VIIRS", radius: 650 });
    expect(e.origin?.x).toBeCloseTo(16.246622, 6);
    expect(e.origin?.y).toBeCloseTo(38.8698805, 6);
    const basis = visibleReadings(e, "basis");
    expect(basis).toHaveLength(2);
    expect(basis.every((p) => p.s === "N21" && hour(p.t) === "14:44")).toBe(
      true,
    );
    expect(e.repeat).toBe("2026-06-28T12:28:26Z");
    expect(sourceFor(e.points[0])).toContain("TIME=2026-06-28T12:00:00Z");
    const [feature] = geo(events).features;
    expect(feature.geometry?.type).toBe("Polygon");
    expect(feature.properties.fonte_innesco).toBeNull();
    const ring = feature.geometry?.coordinates[0] as number[][];
    expect(ring[0]).toEqual(ring[ring.length - 1]);
  });
  it("mantiene Rotoli con geometria nulla e non inventa il centro della località", () => {
    const e = registry(initial).find((r) => r.id === "rotoli-20250713")!;
    expect(e.origin).toBeNull();
    expect(level(e)).toBe("Sito documentato");
    expect(geo([e]).features[0].geometry).toBeNull();
  });
  it("riconcilia i 22 file e le due schede della versione di partenza", () => {
    expect(sources).toHaveLength(22);
    expect(sources.reduce((sum, s) => sum + s.accepted, 0)).toBe(383);
    const events = registry({ ...initial, points: [] });
    expect(events.filter((e) => !e.record)).toHaveLength(231);
    const zones = recurrence(events);
    expect(zones.length).toBeGreaterThan(10);
    expect(zones[0]).toMatchObject({
      name: "Statale 280",
      days: 25,
      years: 12,
    });
    // Ogni episodio localizzato nel comune sta in una zona sola.
    const once = zones.flatMap((z) => z.list.map((e) => e.id));
    expect(new Set(once).size).toBe(once.length);
  });
  it("rifiuta dati fuori comune, vecchi, futuri e unità di confidenza incoerenti", () => {
    const now = Date.parse(initial.checked);
    expect(validUpdate(initial, initial, now)).toEqual(initial);
    for (const diff of [
      { checked: "2025-01-01T00:00:00Z" },
      { checked: "2028-01-01T00:00:00Z" },
      { points: [pixel(0, 16.199)] },
      { points: [pixel(0, 16.247, "FCI", "high")] },
      { schema: 2 },
    ]) {
      expect(() =>
        validUpdate({ ...initial, ...diff }, initial, now),
      ).toThrow();
    }
  });
});


describe("Aggiornamento delle fonti ambientali", () => {
  it("attribuisce il ritardo esclusivamente al ciclo Meteosat", () => {
    const now = Date.parse("2026-12-28T11:00:00Z");
    expect(satelliteCycleLabel("updated", "2026-12-28T07:20:00Z", now)).toBe("Ciclo Meteosat in ritardo");
    expect(satelliteCycleLabel("updated", "2026-12-28T10:20:00Z", now)).toBe("Ultimo ciclo Meteosat");
    expect(satelliteCycleLabel("offline", "2026-12-28T07:20:00Z", now)).toBe("Ultimo ciclo Meteosat in archivio");
    expect(satelliteCycleLabel("updated", undefined, now)).toBe("Ciclo Meteosat non disponibile");
    expect(satelliteCycleLabel("loading", undefined, now)).toBe("Verifica Meteosat…");
  });
});
