// @vitest-environment node
import { describe, expect, it } from "vitest";
import { edizione } from "./edizione";
import { gestione, ambiti, leggiMandato, periodi } from "./periodi";
import { perMandato } from "./selezioneMandato";
import { esportaCasi, righeCasi, linkCaso } from "./osservatorio";
import { validaProve } from "./verifiche";
import { osservazioni } from "./quadro";
const d = edizione("2099-12-31");
const corrente = perMandato(d, "attuale"),
  storica = perMandato(d, "precedenti"),
  altre = perMandato(d, "incerti");
describe("Attribuzione dei passaggi alle gestioni", () => {
  it("distingue la proclamazione dalle elezioni e dalla convalida", () => {
    expect(leggiMandato(null)).toBe("attuale");
    expect(leggiMandato("constructor")).toBe("attuale");
    expect(gestione("2025-06-11").ambito).toBe("precedenti");
    expect(gestione("2025-06-13").ambito).toBe("attuale");
    expect(gestione("2021-04-15").nome).toMatch(/commissariale/);
    expect(gestione("2019-03-10").nome).toMatch(/Mascaro/);
    expect(gestione("2019-03-24").nome).toMatch(/Commissione/);
    for (const v of [null, "", "2025-02-29", ...periodi.map((p) => p.dal)])
      expect(gestione(v).ambito).toBe("incerti");
  });
  it("assegna ogni verifica una volta e mantiene le schede anche senza dati del periodo", () => {
    const righe = ambiti.flatMap((a) => {
      const v = perMandato(d, a);
      expect(v.schede).toHaveLength(59);
      expect(
        v.prove.every(
          (p) =>
            p.casi.length > 0 && p.casi.every((c) => c.tempo?.ambito === a),
        ),
      ).toBe(true);
      expect(v.documenti.every((f) => f.ambito === a)).toBe(true);
      return righeCasi(v.prove).map(linkCaso);
    });
    expect(righe.sort()).toEqual(righeCasi(d.prove).map(linkCaso).sort());
    expect(new Set(righe).size).toBe(righe.length);
    expect(
      corrente.documenti.length +
        storica.documenti.length +
        altre.documenti.length,
    ).toBe(d.documenti.length);
  });
  it("tiene distinti l’avvio precedente e le fasi attuali dello stesso CIG", () => {
    const vecchie = righeCasi(storica.prove, "B43A3A975A");
    const nuove = righeCasi(corrente.prove, "B43A3A975A");
    expect(
      vecchie.find((r) => r.prova.id === "anac-avvio")?.caso.tempo?.data,
    ).toBe("2025-01-14");
    expect(nuove.some((r) => r.prova.id === "anac-avvio")).toBe(false);
    expect(
      nuove.find((r) => r.prova.id === "anac-chiusura")?.caso.tempo?.precedente
        ?.data,
    ).toBe("2024-11-07");
    expect(esportaCasi(vecchie)).toContain("mandato=precedenti");
    expect(esportaCasi(nuove)).toContain("2024-11-07");
    expect(corrente.misure.find((m) => m.scheda === "APP-14")?.valore).toBe(
      corrente.prove
        .find((p) => p.id === "anac-avvio")
        ?.casi.filter((c) => c.stato === "da_verificare").length,
    );
  });
  it("isola dati cumulati, schede ripubblicate, comunicazioni e rilievi su atti pregressi", () => {
    expect(corrente.prove.some((p) => p.id === "pnrr-pagamenti")).toBe(false);
    expect(altre.prove.some((p) => p.id === "pnrr-pagamenti")).toBe(true);
    expect(
      storica.prove.find((p) => p.id === "riuso-lavori")?.casi.length,
    ).toBeGreaterThan(0);
    const app = d.schede.find((s) => s.id === "APP-09")!;
    expect(osservazioni(corrente, app).autorita).toBe(false);
    expect(osservazioni(storica, app).autorita).toBe(true);
    expect(
      corrente.prove.find((p) => p.id === "seguito-anac")?.casi[0].tempo
        ?.precedente?.data,
    ).toBe("2024-03-22");
    const r = corrente.prove.find((p) => p.id === "pnrr-rendiconti")?.casi[0];
    expect(r?.tempo?.precedente?.data).toBe("2023-02-07");
    expect(r?.tempo?.data).toBe("2026-12-07");
  });
  it("rifiuta una riclassificazione in contrasto con il fatto", () => {
    const p = storica.prove[0],
      c = p.casi[0];
    expect(() =>
      validaProve(
        [{ ...p, casi: [{ ...c, tempo: { ...c.tempo, ambito: "attuale" } }] }],
        new Set([p.scheda]),
        d.generata,
      ),
    ).toThrow();
  });
});
