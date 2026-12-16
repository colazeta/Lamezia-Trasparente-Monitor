import { describe, expect, it } from "vitest";
import { buyerActs, buyerPages, buyerLot } from "./contractBuyerActs";
import { verifyBuyerPage } from "../../../../scripts/contracts/verifyBuyerActs";

describe("Atti della stazione appaltante", () => {
  it("collega solo CIG espliciti e distingue la pubblicazione sul portale", () => {
    const seen = new Set<string>();
    for (const page of buyerPages) {
      expect(new Set(page.lots.map((lot) => lot.title)).size).toBe(
        page.lots.length,
      );
      for (const { cig } of page.lots) {
        expect(cig).toMatch(/^[A-Z0-9]{10}$/);
        expect(seen.has(cig)).toBe(false);
        seen.add(cig);
        const acts = buyerActs(cig);
        const published = acts.filter((act) =>
          act.kinds.includes("publication"),
        );
        expect(published).toMatchObject([
          {
            url: page.url,
            date: page.published,
            dateLabel: "Data di pubblicazione sul portale di gara",
            label: "Pubblicazione sul portale di gara",
          },
        ]);
        for (const act of acts) {
          expect(act.url).toMatch(
            /^https:\/\/(?:cmdrc|saq-lameziamultiservizi)\.tuttogare\.it\/gare\/dettaglio\.php\?codice=\d+$/,
          );
          if (act.date)
            expect(new Date(act.date).toISOString().slice(0, 10)).toBe(
              act.date,
            );
        }
      }
    }
    expect(buyerActs("BD04E69A2")).toEqual([]);
    expect(buyerActs("C86G24000130001")).toEqual([]);
    expect(buyerActs("B6C501D828")).toEqual([]);
  });

  it("tiene separati esiti e avvisi dei sei lotti di Digital Land", () => {
    expect(buyerLot("BD04E69A2A")?.title).toMatch(/Auto elettriche.*lotto 6/);
    const acts = buyerActs("BD04E69A2A");
    expect(acts.some((act) => act.source.includes("D191026.002"))).toBe(false);
    expect(acts.some((act) => act.kinds.includes("award"))).toBe(false);
    expect(acts.find((act) => act.kinds.includes("outcome"))).toMatchObject({
      label: "Lotto 6 deserto",
      date: null,
    });
    expect(acts.find((act) => act.date === "2026-10-05")).toMatchObject({
      dateLabel: "Data di pubblicazione dell’avviso",
      label: "Preavviso di mancata aggiudicazione del lotto 6",
    });
    expect(acts.find((act) => act.kinds.includes("decision"))?.note).toContain(
      "6 lotti",
    );
    for (const [cig, ref, date] of [
      ["BD04E656DE", "D281026.001", "2026-10-28"],
      ["BD04E68957", "D291026.001", "2026-10-29"],
    ]) {
      const lot = buyerActs(cig);
      expect(lot.some((act) => act.source.includes("D191026.002"))).toBe(true);
      expect(lot.find((act) => act.kinds.includes("award"))).toMatchObject({
        source: expect.stringContaining(ref),
        date,
      });
      expect(lot.some((act) => act.label?.includes("deserto"))).toBe(false);
    }
  });

  it("non estende la decisione a un altro affidamento dello stesso progetto", () => {
    for (const cig of ["BD0E68E7E6", "BD5BCB26DE"]) {
      expect(
        buyerActs(cig).find((act) => act.kinds.includes("decision")),
      ).toMatchObject({
        date: "2026-09-11",
        source: expect.stringContaining("1424/2026"),
      });
    }
    const acts = buyerActs("BE215BDA1C");
    expect(
      acts.some((act) => act.context && act.kinds.includes("design")),
    ).toBe(true);
    expect(
      acts.some(
        (act) => act.kinds.includes("decision") || act.kinds.includes("award"),
      ),
    ).toBe(false);
    expect(buyerActs("B43A3A975A").map((act) => act.kinds)).toEqual([
      ["publication"],
    ]);
  });

  it("verifica il CIG del lotto senza scambiare riferimenti nel testo per prove", () => {
    const page = buyerPages.find((p) => p.lots[0].cig === "BBFD0397C6")!;
    const field = (name: string, value: string) =>
      '<strong class="value-label">' +
      name +
      '</strong><span class="value-container text-center">' +
      value +
      "</span>";
    const html =
      field("Pubblicazione", "11/06/2026") +
      '<div class="card card-body">' +
      field("Numero", "1") +
      field("CIG", "BBFD0397C6") +
      field("Estremi atto", "3304 Del 13/10/2026");
    expect(() => verifyBuyerPage(page, html)).not.toThrow();
    expect(() =>
      verifyBuyerPage(
        page,
        html.replace("BBFD0397C6", "B123456789") + "<p>BBFD0397C6</p>",
      ),
    ).toThrow(/CIG/);
    expect(() => verifyBuyerPage(page, html.replace("3304", "9999"))).toThrow(
      /aggiudicazione/,
    );
    expect(() => verifyBuyerPage(page, html.replace("11/06", "10/06"))).toThrow(
      /Pubblicazione/,
    );
  });
});
