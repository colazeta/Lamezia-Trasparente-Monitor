import snapshot from "../../../../data/public/canonical/civic-snapshot.json";
import contracts from "../../../../data/public/contracts/anac-authority/latest.json";
import { describe, expect, it } from "vitest";
import { lineeMandato, ripreseLinee } from "./programmaLinee";
import { proposteMandato } from "./programmaMandato";
import {
  REGISTRO_ALBO,
  riscontriMandato,
  schemaDup,
} from "./programmaRiscontri";
import { PROMISE_ACT_LINKS } from "./promessometro";

describe("Riscontri successivi alle elezioni", () => {
  it("collega a una proposta reale ogni fonte datata senza contare due volte lo stesso documento", () => {
    const ids = new Set(proposteMandato.map((p) => p.id));
    const seen = new Set<string>();
    for (const source of riscontriMandato) {
      expect(PROMISE_ACT_LINKS).toContain(source);
      expect(ids.has(source.promiseId)).toBe(true);
      expect(source.isPlaceholder).toBeFalsy();
      expect(source.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Date.parse(source.date)).toBeGreaterThan(Date.parse("2025-06-09"));
      expect(source.technicalComment.trim()).not.toBe("");
      if (source.fuoriAlbo) {
        // L'allegato scade: resta il numero, da cercare nel registro ufficiale.
        expect(source.internalId).toMatch(/^albo-\d{4}-\d+$/);
        expect(source.externalUrl).toBe(REGISTRO_ALBO);
        expect(source.title).toMatch(/ · Albo \d{4}\/\d+$/);
      } else if (source.actType === "contratto") {
        expect(contracts.records.some((c) => c.cig === source.internalId)).toBe(
          true,
        );
        expect(source.title).toContain("CIG " + source.internalId);
      } else if (source.internalId) {
        const records =
          source.actType === "delibera"
            ? snapshot.alboArchive.items
            : snapshot.albo.items;
        expect(
          records.some(
            (item) =>
              item.public_id === source.internalId &&
              item.public_visibility === "publishable" &&
              item.act_date === source.date,
          ),
        ).toBe(true);
        expect(source.internalId).toMatch(/^albo-\d{4}-\d+$/);
      } else {
        expect(source.externalUrl).toMatch(/^https:\/\//);
      }
      const key =
        source.promiseId + ":" + (source.internalId ?? source.externalUrl);
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
  });

  it("collega le linee di mandato a proposte reali e a pagine esistenti", () => {
    const ids = new Set(proposteMandato.map((p) => p.id));
    for (const [id, { pagina }] of ripreseLinee) {
      expect(ids.has(id)).toBe(true);
      expect(Number.isInteger(pagina)).toBe(true);
      expect(pagina).toBeGreaterThan(2);
      expect(pagina).toBeLessThanOrEqual(lineeMandato.pagine);
    }
  });

  it("separa la programmazione da atti specifici e risultati osservati", () => {
    for (const item of riscontriMandato.filter((s) =>
      s.externalUrl?.startsWith(schemaDup.pdf),
    )) {
      expect(item.evidenceStage).toBe("citazione");
      expect(item.date).toBe(schemaDup.dataGiunta);
      expect(item.externalUrl).toMatch(/#page=\d+$/);
    }
    expect(new Set(riscontriMandato.map((s) => s.evidenceStage))).toEqual(
      new Set(["citazione", "atto", "risultato"]),
    );
  });
});
