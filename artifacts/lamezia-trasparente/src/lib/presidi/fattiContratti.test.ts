// @vitest-environment node
import { describe, expect, it } from "vitest";
import fasi from "../../../../../data/public/contracts/anac-execution/latest.json";
import { fattiContratti, fasiPerCig } from "./fattiContratti";
import { osservaAppalti } from "./appalti";
import { bdncpUrlForCig } from "../bdncp";
import { contractActEvidence } from "../contractActEvidence";

const prove = fattiContratti();
const per = (id: string) =>
  prove.find((p) => p.id === "anac-" + id)?.casi ?? [];

describe("Confronti puntuali per CIG", () => {
  it("deduplica gli eventi ed esclude il CIG sospeso per intero", () => {
    const r = { cig: "7959659665", kind: "start", date: "2025-01-02" };
    expect(
      fasiPerCig([r, r], [], "2026-01-01").get(r.cig)?.get(r.kind)?.size,
    ).toBe(1);
    const altra = { ...r, date: "2025-02-01" };
    expect(fasiPerCig([r, altra], [r.cig], "2026-01-01").size).toBe(0);
    expect(() => fasiPerCig([r, altra], [], "2026-01-01")).toThrow(
      /concorrenti/,
    );
    expect(() =>
      fasiPerCig([{ ...r, date: "2025-02-30" }], [], "2026-01-01"),
    ).toThrow(/Data/);
    expect(() => fasiPerCig([r], [], "2024-01-01")).toThrow(/Data/);
  });
  it("mantiene un caso per codice e verifica le fonti puntuali", () => {
    for (const p of prove) {
      expect(new Set(p.casi.map((c) => c.id)).size).toBe(p.casi.length);
      for (const c of p.casi) {
        expect(fasi.withheldCigs).not.toContain(c.id);
        expect(c.atti.length).toBeGreaterThan(0);
        for (const a of c.atti) {
          expect(new Date(a.data).toISOString().slice(0, 10)).toBe(a.data);
          if (a.titolo.startsWith("ANAC"))
            expect(a.url).toBe(bdncpUrlForCig(c.id));
          if (a.url.startsWith("/data/"))
            expect(contractActEvidence(c.id).some((r) => r.url === a.url)).toBe(
              true,
            );
        }
      }
    }
  });
  it("riconcilia il dato aggregato e separa le stipule non datate", () => {
    const m = osservaAppalti().find((m) => m.scheda === "APP-14");
    const avvii = per("avvio");
    expect(avvii.filter((c) => c.stato === "da_verificare")).toHaveLength(
      m?.valore ?? 0,
    );
    expect(avvii.filter((c) => c.stato !== "non_osservabile")).toHaveLength(
      m?.totale ?? 0,
    );
    for (const c of avvii) {
      const f = fasi.records.filter((r) => r.cig === c.id);
      const stipula = f.find((r) => r.kind === "signature")?.date;
      const inizio = f.find((r) => r.kind === "start")!.date;
      expect(c.stato).toBe(
        !stipula
          ? "non_osservabile"
          : inizio < stipula
            ? "da_verificare"
            : "riscontrato",
      );
    }
  });
  it("non usa un’ultimazione come certificato", () => {
    for (const c of per("chiusura")) {
      const fine = c.atti.find((a) => a.titolo === "ANAC · ultimazione")!;
      const certificato = c.atti.some(
        (a) =>
          a.data >= fine.data && /collaudo|regolare esecuzione/.test(a.titolo),
      );
      expect(c.stato === "riscontrato").toBe(certificato);
    }
  });
  it("separa aggiudicazione ed efficacia nelle gare delegate", () => {
    const c = per("subappalto").find((c) => c.id === "93507399EC");
    if (!c || c.atti[0].titolo.startsWith("ANAC")) return;
    expect(c.atti.slice(0, 2).map((r) => r.data)).toEqual([
      "2022-12-29",
      "2023-06-12",
    ]);
    expect(c.fatto).toContain("efficacia 12/06/2023");
    expect(c.stato).toBe("riscontrato");
  });
  it("riconcilia il registro di settore e quello generale solo se il PDF è ancora pubblico", () => {
    const caso = per("varianti").find((c) => c.id === "8043231C2F");
    if (
      !caso ||
      !contractActEvidence(caso.id).some(
        (r) => r.kind === "change" && r.date === "2022-07-29",
      )
    )
      return;
    expect(
      caso.atti.filter((a) => a.url.endsWith("#page=2")).map((a) => a.data),
    ).toEqual(["2022-07-29", "2022-08-02"]);
    if (
      caso.atti.some(
        (a) => a.titolo.startsWith("ANAC") && a.data === "2022-08-02",
      )
    )
      expect(caso.stato).toBe("riscontrato");
  });
  it("separa la data dell’atto di gara dagli avvisi e la liquidazione dal pagamento", () => {
    for (const c of per("gara")) {
      const verbale = c.atti.find((a) =>
        a.titolo.startsWith("Verbale della proposta"),
      );
      expect(c.atti).toHaveLength(verbale ? 4 : 2);
      expect(
        c.atti.some(
          (r) => r.titolo.includes("TuttoGare") && r.titolo.includes("atto"),
        ),
      ).toBe(true);
      const anac = c.atti.find((a) => a.titolo.startsWith("ANAC"))!;
      const gara = c.atti.find((a) => a.titolo.startsWith("TuttoGare"))!;
      expect(c.stato === "riscontrato").toBe(anac.data === gara.data);
      if (verbale) {
        expect(c.atti.find((a) => a.titolo.startsWith("R.G."))?.data).toBe(
          gara.data,
        );
        expect(c.fatto.includes("ANAC e proposta")).toBe(
          anac.data === verbale.data,
        );
      }
    }
    for (const c of per("liquidazione")) {
      if (c.stato === "riscontrato")
        expect(c.atti[1].data > c.atti[0].data).toBe(true);
      expect(c.fatto).not.toMatch(/pagamento/);
    }
  });
});
