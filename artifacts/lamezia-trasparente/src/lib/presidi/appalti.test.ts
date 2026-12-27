// @vitest-environment node
import { describe, expect, it } from "vitest";
import { concentrazione, osservaAppalti } from "./appalti";
import fornitori from "../../data/generated/incarichimetroAwards.json";
import albo from "../../../../../data/public/contracts/albo-current/latest.json";
import gare from "../../../../../data/public/contracts/anac-authority/latest.json";

describe("Indicatori dei contratti comunali", () => {
  it("aggrega per operatore prima di calcolare HHI e quota dei primi cinque", () => {
    const lotti = ["a", "b", "a", "c", "d", "e", "f"].map((operatore, i) => ({
      operatore,
      data: "2025-01-0" + (i + 1),
      cpv: "66510000-8",
      centesimi: 100,
    }));
    expect(concentrazione(lotti.reverse())).toEqual({
      operatori: 6,
      primi: 6,
      totale: 7,
      hhi: 1837,
      ricorrenti: 1,
      stessoTrimestre: 7,
    });
    expect(concentrazione([])).toBeNull();
    expect(concentrazione([{ ...lotti[0], centesimi: 0 }])).toBeNull();
  });
  it("non inventa un ordine tra aggiudicazioni simultanee né confonde CPV e divisione", () => {
    const lotto = {
      operatore: "a",
      data: "2025-03-31",
      cpv: "66510000-8",
      centesimi: 99,
    };
    const altro = { ...lotto, cpv: "66520000-1" };
    const successivo = { ...altro, data: "2025-04-01" };
    expect(concentrazione([lotto, altro, successivo])).toMatchObject({
      ricorrenti: 1,
      stessoTrimestre: 0,
      totale: 2.97,
    });
    expect(
      concentrazione([lotto, { ...successivo, cpv: "79952000-2" }])?.ricorrenti,
    ).toBe(0);
  });
  it("riconcilia per CIG distinti, separando gli atti relativi allo stesso CIG", () => {
    const misure = osservaAppalti();
    const cigs = new Set(albo.records.map((r) => r.cig));
    const anac = new Set(gare.records.map((r) => r.cig));
    expect(misure.find((m) => m.scheda === "APP-13")).toMatchObject({
      valore: [...cigs].filter((c) => anac.has(c)).length,
      totale: cigs.size,
    });
    const liquidazioni = albo.records.filter((r) =>
      ["progress", "liquidation"].includes(r.kind),
    );
    if (liquidazioni.length)
      expect(misure.find((m) => m.scheda === "APP-17")).toMatchObject({
        valore: liquidazioni.filter((r) => r.kind === "progress").length,
        totale: liquidazioni.length,
      });
    for (const m of misure) {
      expect(m.valore).toBeGreaterThanOrEqual(0);
      if (m.totale !== null) {
        expect(m.totale).toBeGreaterThan(0);
        expect(m.valore).toBeLessThanOrEqual(m.totale);
      }
      expect(m.riferimenti?.length ?? 0).toBeLessThanOrEqual(5);
    }
    const pubblicato = JSON.stringify(misure);
    expect(pubblicato).not.toMatch(
      /operatorKey|subject|contractingAuthorityTaxId|tenderId/,
    );
    for (const row of fornitori.records) {
      expect(pubblicato).not.toContain(row.operatorKey);
      expect(pubblicato).not.toContain(row.name);
    }
  });
});
