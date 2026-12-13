// @vitest-environment node
import { describe, expect, it } from "vitest";
import fasi from "../../../../../data/public/contracts/anac-execution/latest.json";
import { bdncpUrlForCig } from "../bdncp";
import { contractActEvidence } from "../contractActEvidence";
import { fattiBeni } from "./fattiBeni";
import { fattiContratti } from "./fattiContratti";
import { originiContratti } from "./originiContratti";

const prove = fattiContratti();
const origini = originiContratti(prove);

describe("Prime tracce delle procedure", () => {
  it("non amplia i casi, non deduce il CIG dai titoli e rispetta le sospensioni", () => {
    const p = prove[0];
    const c = { ...p.casi[0], titolo: "CIG B43A3A975A" };
    const casi = [...fasi.withheldCigs, "non-un-cig"].map((id) => ({
      ...c,
      id,
    }));
    expect(originiContratti([{ ...p, casi }]).size).toBe(0);
    expect(originiContratti([{ ...p, unita: "progetti" }]).size).toBe(0);
    const inclusi = new Set(prove.flatMap((p) => p.casi.map((c) => c.id)));
    for (const [cig, fonti] of origini) {
      expect(inclusi.has(cig)).toBe(true);
      expect(fasi.withheldCigs).not.toContain(cig);
      expect(new Set(fonti.map((f) => f.data)).size).toBe(1);
      expect(new Set(fonti.map((f) => f.url)).size).toBe(fonti.length);
      for (const f of fonti) {
        expect(Object.keys(f).sort()).toEqual(["data", "titolo", "url"]);
        if (f.titolo.startsWith("ANAC"))
          expect(f.url).toBe(bdncpUrlForCig(cig));
        if (f.url.startsWith("/data/"))
          expect(
            contractActEvidence(cig).some(
              (r) => r.url === f.url && r.date === f.data,
            ),
          ).toBe(true);
      }
    }
  });

  it("usa la decisione riferita al lotto e non la progettazione o le date di consultazione", () => {
    // L’incarico di progettazione del 12 maggio 2025 ha un proprio CIG.
    expect(origini.get("B995BAAB29")?.[0]).toMatchObject({
      data: "2025-12-11",
      url: "https://cmdrc.tuttogare.it/gare/dettaglio.php?codice=269",
    });
    // Il finanziamento regionale del 2017 precede la procedura delegata.
    if (origini.has("93507399EC"))
      expect(origini.get("93507399EC")?.[0].data).toBe("2022-08-12");
    const atto = contractActEvidence("B43A3A975A").find(
      (r) => r.kind === "decision",
    );
    if (atto)
      expect(origini.get("B43A3A975A")?.[0]).toMatchObject({
        data: "2024-11-07",
        url: atto.url,
      });
  });

  it("associa il riuso solo al CIG del collegamento ANAC verificato", () => {
    const [lavori] = fattiBeni();
    const mappa = originiContratti([lavori]);
    for (const [cig] of mappa) {
      expect(
        lavori.casi.some((c) =>
          c.atti.some((a) => a.url === bdncpUrlForCig(cig)),
        ),
      ).toBe(true);
    }
    const prova = (url: string) =>
      originiContratti([
        {
          ...lavori,
          casi: [
            {
              ...lavori.casi[0],
              atti: [
                {
                  url,
                  titolo: "CIG B17D7E37D4",
                  data: "2026-09-01",
                  dataOsservazione: true,
                },
              ],
            },
          ],
        },
      ]);
    expect(prova("https://example.org/?cig=B17D7E37D4").size).toBe(0);
    expect(
      prova(bdncpUrlForCig("B17D7E37D4")!).get("B17D7E37D4")?.[0].data,
    ).toBe("2024-05-02");
  });
});
