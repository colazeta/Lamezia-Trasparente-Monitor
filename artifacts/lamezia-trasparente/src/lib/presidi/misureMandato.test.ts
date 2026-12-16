// @vitest-environment node
import { describe, expect, it } from "vitest";
import albo from "../../../../../data/public/contracts/albo-current/latest.json";
import { approfondimenti } from "./approfondimenti";
import {
  coortiAnnuali,
  concentrazione,
  nelPeriodo,
  osservaAppalti,
} from "./appalti";
import { fattiContratti } from "./fattiContratti";
import { gestione, inizioMandato } from "./periodi";

const ambiti = ["attuale", "precedenti"] as const;
const avvii = fattiContratti().find((p) => p.id === "anac-avvio")?.casi ?? [];

describe("Misure per amministrazione", () => {
  it("non attribuisce giorni di passaggio né date incerte", () => {
    for (const data of [inizioMandato, "2021-10-15", "2025-02-29", "", null]) {
      for (const ambito of ambiti) expect(nelPeriodo(data, ambito)).toBe(false);
    }
    expect(nelPeriodo(inizioMandato)).toBe(true);
  });

  it("ricalcola le ricorrenze e il trimestre senza trascinare operatori oltre il cambio", () => {
    const lotti = ["2025-06-11", "2025-06-12", "2025-06-13"].map((data) => ({
      operatore: "a",
      centesimi: 150,
      cpv: "66510000-8",
      data,
    }));
    const tutte = coortiAnnuali(lotti, (r) => r.data);
    expect(tutte[0].periodo).toBe("2025");
    expect(concentrazione(tutte[0].coorte)).toMatchObject({
      ricorrenti: 2,
      stessoTrimestre: 3,
    });
    for (const ambito of ambiti) {
      const [parte] = coortiAnnuali(lotti, (r) => r.data, ambito);
      expect(parte.periodo).toContain("12/06");
      expect(parte.coorte.map((r) => r.data)).toEqual([
        ambito === "attuale" ? "2025-06-13" : "2025-06-11",
      ]);
      expect(concentrazione(parte.coorte)).toMatchObject({
        ricorrenti: 0,
        stessoTrimestre: 0,
        totale: 1.5,
      });
    }
  });

  it("non amplia la finestra degli esercizi quando mancano dati del mandato", () => {
    const date = ["2023-06-13", "2024-06-13", "2025-06-13", "2026-06-13"];
    expect(
      coortiAnnuali(date, (d) => d, "precedenti").flatMap((c) => c.coorte),
    ).toEqual(["2024-06-13"]);
  });

  for (const ambito of ambiti) {
    const misure = [...osservaAppalti(ambito), ...approfondimenti(ambito)];
    it(
      ambito +
        " · conta gli avvii confrontabili nello stesso perimetro dei casi",
      () => {
        const casi = avvii.filter((c) => {
          const avvio = c.atti.find(
            (a) => a.titolo === "ANAC · inizio effettivo",
          );
          return (
            c.stato !== "non_osservabile" &&
            gestione(avvio?.data).ambito === ambito
          );
        });
        const m = misure.find((m) => m.scheda === "APP-14");
        if (!casi.length) expect(m).toBeUndefined();
        else
          expect(m).toMatchObject({
            valore: casi.filter((c) => c.stato === "da_verificare").length,
            totale: casi.length,
          });
      },
    );

    it(
      ambito +
        " · separa i CIG dagli atti e non attribuisce gli allegati PNRR in base alla scheda",
      () => {
        const atti = albo.records.filter(
          (r) => gestione(r.actDate).ambito === ambito,
        );
        const indice = misure.find((m) => m.scheda === "APP-13");
        if (!atti.length) expect(indice).toBeUndefined();
        else expect(indice?.totale).toBe(new Set(atti.map((r) => r.cig)).size);
        expect(misure.some((m) => m.periodo === "Edizione PNRR")).toBe(false);
        for (const m of misure) {
          if (m.totale !== null) {
            expect(m.totale).toBeGreaterThan(0);
            expect(m.valore).toBeLessThanOrEqual(m.totale);
          }
          for (const r of m.riferimenti ?? [])
            expect(gestione(r.data).ambito).toBe(ambito);
        }
      },
    );
  }
});
