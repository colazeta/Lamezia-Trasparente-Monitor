import { describe, expect, it, vi } from "vitest";
import { findSheets, sheetPlace } from "./sheetSearch";
import { index, sheets } from "./microModel";

const ids = (q: string) => findSheets(q).map((hit) => hit.id);

describe("Ricerca dei fogli", () => {
  it("keeps all suffixes distinct in both national and local identifiers", () => {
    expect(ids("")).toEqual(index.fogli);
    expect(ids("12").slice(0, 3)).toEqual(["A-12", "B-12", "C-12"]);
    expect(ids("Foglio A 12")[0]).toBe("A-12");
    expect(ids("c9")).toEqual(["C-9", "C-9_Z", "C-9A", "C-9AZ"]);
    for (const id of ["A-12", "C-9", "C-9A", "C-9_Z", "C-9AZ"]) {
      expect(ids(id)[0]).toBe(id);
      expect(ids(sheets[id].nationalId.toLowerCase())).toEqual([id]);
    }
    expect(ids("A-999")).toEqual([]);
  });
  it("trova la zona del catalogo, anche se occupa solo una parte del foglio", () => {
    expect(sheetPlace("B-75")).toBe("Sambiase, centro storico");
    expect(sheetPlace("C-14")).toBe("Sant’Eufemia Lamezia");
    expect(sheetPlace("A-21")).toBe(
      "Nicastro centro, Stazione di Nicastro, Nicastro, centro storico",
    );
    expect(findSheets("nicastro storico")).toContainEqual({
      id: "A-21",
      hint: "Nicastro, centro storico",
      road: false,
    });
    for (const q of [
      "SANT'EUFEMIA",
      "Sant’Eufemia",
      "sant eufemia",
      "santeufemìa",
    ]) {
      expect(ids(q)).toContain("C-14");
      expect(findSheets(q)[0]).toMatchObject({
        hint: "Sant’Eufemia Lamezia",
        road: false,
      });
    }
    expect(ids("sambiase")).toContain("B-75");
  });
  it("uses only street cells far from boundaries, deduplicating by sheet", () => {
    expect(findSheets("Corso Giovanni Nicotéra")).toEqual(
      ["A-20", "A-21"].map((id) => ({
        id,
        hint: "Corso Giovanni Nicotera",
        road: true,
      })),
    );
    expect(ids("Nicotera")).toEqual(expect.arrayContaining(["A-20", "A-21"]));
    expect(ids("Via Giorgio Pinna")).toEqual(["C-14"]);
    expect(ids("Via Aldo Moro")).toEqual(["A-24B"]);
    expect(ids("Via Capitano Manfredi")).toEqual([]);
  });
  it("rejects holes, overlaps and cells near any edge, including small samples", async () => {
    const box = (x: number, y: number, d: number) => [
      [x, y],
      [x + d, y],
      [x + d, y + d],
      [x, y + d],
      [x, y],
    ];
    const shape = (pieces: number[][][][]) => ({
      geometry: { type: "MultiPolygon", coordinates: pieces },
      parts: [],
    });
    vi.resetModules();
    vi.doMock("./microModel", () => ({
      index: { fogli: ["A-1", "A-2"] },
      roadName: (s: string) => s,
      sheets: {
        "A-1": shape([
          [box(0, 0, 0.01), box(0.002, 0.002, 0.003)],
          [box(0.1, 0.1, 0.01)],
        ]),
        "A-2": shape([[box(0.006, 0.006, 0.02)]]),
      },
      dots: {
        INTERNO: [[0.101, 0.101, 3]],
        FORO: [[0.003, 0.003, 3]],
        CONFINE: [[0.001, 0.0001, 3]],
        DOPPIO: [[0.008, 0.008, 3]],
        MARGINE: [[0.0059, 0.008, 3]],
        POCHI: [[0.001, 0.001, 2]],
      },
    }));
    try {
      const { findSheets: query } = await import("./sheetSearch");
      expect(query("interno")).toEqual([
        { id: "A-1", hint: "INTERNO", road: true },
      ]);
      for (const q of ["foro", "confine", "doppio", "margine", "pochi"])
        expect(query(q)).toEqual([]);
    } finally {
      vi.doUnmock("./microModel");
      vi.resetModules();
    }
  });
});
