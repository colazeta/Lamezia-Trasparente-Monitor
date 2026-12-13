// @vitest-environment node
import { describe, it, expect } from "vitest";
import { approfondimenti, cigUnivoco, tracceProgetto } from "./approfondimenti";

describe("Indizi documentali negli archivi pubblici", () => {
  it("distingue una nomina da una semplice menzione del ruolo", () => {
    expect(tracceProgetto(["nomina-rup-determina_2024_3_795.pdf"]).nomina).toBe(
      true,
    );
    expect(tracceProgetto(["NOMINA DEL R.U.P."]).nomina).toBe(true);
    expect(
      tracceProgetto(["relazione del RUP", "nomina commissione"]).nomina,
    ).toBe(false);
  });
  it("conta il progetto una volta e separa le varianti urbanistiche", () => {
    expect(
      tracceProgetto([
        "Perizia di variante",
        "Approvata seconda perizia tecnica di variante",
      ]),
    ).toEqual({ nomina: false, perizia: true });
    expect(tracceProgetto(["perizia suppletiva e di variante"]).perizia).toBe(
      true,
    );
    expect(
      tracceProgetto([
        "Variante semplificata allo strumento urbanistico comunale",
      ]).perizia,
    ).toBe(false);
  });
  it("non sceglie un CIG da un oggetto con rinvii ambigui", () => {
    expect(cigUnivoco("C.I.G.: B63A87D3EA")).toBe("B63A87D3EA");
    expect(
      cigUnivoco("CIG AQ 9181061337 e CIG contratto specifico A01D5289C5"),
    ).toBeNull();
    expect(cigUnivoco("CIG B63A87D3EA e CIG B4A8CE6CE1")).toBeNull();
    expect(cigUnivoco("CIG non indicato")).toBeNull();
    expect(cigUnivoco("CIG 0000000000")).toBeNull();
  });
  it("esporta solo riferimenti minimizzati e rapporti definiti", () => {
    const misure = approfondimenti();
    for (const m of misure) {
      expect(m.totale).toBeGreaterThan(0);
      expect(m.valore).toBeLessThanOrEqual(m.totale!);
      expect(m.valore).toBeGreaterThanOrEqual(0);
      expect(m.riferimenti?.length ?? 0).toBeLessThanOrEqual(5);
      for (const r of m.riferimenti ?? []) {
        expect(r.titolo).toMatch(/^(Albo \d{4}\/\d+|Progetto [A-Z0-9]{15})$/);
        expect(r.url).toMatch(
          /^(\/albo\/\?atto=albo-\d{4}-\d+$|https:\/\/[^/]+\/it\/attuazione-misure-pnrr\/\d+)/,
        );
      }
    }
  });
});
