// @vitest-environment node
import { describe, expect, it } from "vitest";
import { fattiPnrr } from "./fattiPnrr";
import { LAMEZIA_PNRR_STATIC_VIEW } from "../../data/lameziaPnrr";
import { buildPnrrEvidenceTimeline } from "../pnrrEvidenceTimeline";
import { pnrrLiquidations } from "../pnrrSpending";

const progetto = {
  cup: "C86F24000150006",
  verification_status: "official_municipal_project_page",
  source_url: "/pnrr?q=C86F24000150006",
  published_at: "2025-03-20",
  attuatore: "COMUNE DI LAMEZIA TERME",
};
const pagamento = {
  cup: progetto.cup,
  implementer: "Comune di Lamezia Terme",
  paidPnrr: 0,
};
const sal = pnrrLiquidations.find(
  (a) =>
    a.cup === progetto.cup &&
    a.scope === "Primo stato di avanzamento dei lavori",
)!;
const periodo = fattiPnrr();
describe("Verifiche documentali PNRR", () => {
  it("riconcilia i pagamenti solo con CUP e attuatore, distinguendo gli zeri dai dati assenti", () => {
    const caso = (paidPnrr: number | null) =>
      fattiPnrr([progetto], [], [{ ...pagamento, paidPnrr }])[0].casi[0];
    expect(caso(0)).toMatchObject({
      stato: "riscontrato",
      fatto: expect.stringContaining("0,00"),
    });
    expect(caso(null).stato).toBe("non_osservabile");
    expect(fattiPnrr([progetto], [], [])[0].casi[0].stato).toBe(
      "non_osservabile",
    );
    const altro = { ...pagamento, implementer: "Altro ente" };
    expect(fattiPnrr([progetto], [], [altro])[0].casi[0].stato).toBe(
      "da_verificare",
    );
    expect(fattiPnrr([progetto], [], [pagamento, altro])[0].casi[0].stato).toBe(
      "non_osservabile",
    );
  });
  it("esclude le schede regionali e i duplicati prima dei filtri, senza abbinamenti parziali", () => {
    const altro = { ...progetto, attuatore: "Regione Calabria" };
    expect(fattiPnrr([altro], [sal], [pagamento])).toEqual([]);
    expect(fattiPnrr([progetto, altro], [sal], [pagamento])).toEqual([]);
    expect(
      fattiPnrr(
        [{ ...progetto, cup: progetto.cup.slice(0, -1) }],
        [sal],
        [pagamento],
      ),
    ).toEqual([]);
  });
  it("non trasforma anticipi, saldi o titoli in riscontri di SAL", () => {
    for (const scope of [
      "Anticipo sui lavori",
      "Saldo per direzione lavori",
      "Stato finale",
      "Incarico di predisposizione del primo stato di avanzamento",
    ]) {
      const atti = [{ ...sal, scope }];
      expect(fattiPnrr([progetto], atti, [])[1].casi[0].stato).toBe(
        "non_osservabile",
      );
    }
  });
  it("conta ogni progetto una sola volta e non somma importi o duplicati", () => {
    const copia = { ...sal, url: sal.url.split("#")[0] + "#page=1" };
    const r = fattiPnrr([progetto], [sal, copia], [])[1].casi;
    expect(r).toHaveLength(1);
    expect(r[0].stato).toBe("riscontrato");
    expect(r[0].atti).toHaveLength(2);
    expect(r[0].fatto).toContain("117.580,10");
    expect(() =>
      fattiPnrr([progetto], [sal, { ...copia, amount: 1 }], []),
    ).toThrow(/ambigua/);
  });
  it("segnala la differenza di intestazione del rendiconto Renda senza attribuirlo al Riga", () => {
    const p = LAMEZIA_PNRR_STATIC_VIEW.projects.find(
      (p) => p.cup === "C88C22000350006",
    )!;
    const e = buildPnrrEvidenceTimeline(p).events.find(
      (e) => e.id === "municipal-reporting-renda-rg1975",
    )!;
    expect(e.description).toMatch(/CUP diverso/);
    const r = periodo
      .find((v) => v.scheda === "DAT-01")!
      .casi.find((c) => c.id === p.cup)!;
    expect(r.stato).toBe("da_verificare");
    expect(r.atti[0]).toMatchObject({ url: e.href, data: e.date });
    expect(r.fatto).toContain("C83I22000170006");
    expect(r.atti[1].url).not.toEqual(r.atti[2].url);
  });
  it("mantiene identificatori univoci e almeno una fonte puntuale per progetto", () => {
    for (const r of periodo) {
      expect(new Set(r.casi.map((c) => c.id)).size).toBe(r.casi.length);
      expect(r.casi.length).toBeGreaterThan(0);
      for (const c of r.casi) {
        expect(c.atti.length).toBeGreaterThanOrEqual(2);
        expect(c.atti.some((a) => a.url.startsWith("https://"))).toBe(true);
        expect(c.atti.every((a) => /^\d{4}-\d{2}-\d{2}$/.test(a.data))).toBe(
          true,
        );
      }
    }
  });
});
