import { describe, expect, it } from "vitest";
import { validatePromessometroRealRecords } from "../lib/promessometroValidation";
import { PROGRAMME_PROMISES, PROMISE_AREAS } from "./promessometro";
import {
  fonteProposta,
  programmaMandato,
  proposteMandato,
  propostePromessometro,
} from "./programmaMandato";

describe("Programma elettorale di Mario Murone e delle liste collegate", () => {
  it("copre tutte le pagine tematiche del PDF con schede distinte e riferimenti puntuali", () => {
    expect(proposteMandato).toHaveLength(154);
    expect(new Set(proposteMandato.map((p) => p.id)).size).toBe(
      proposteMandato.length,
    );
    expect(new Set(proposteMandato.map((p) => p.tema)).size).toBe(15);
    expect(new Set(proposteMandato.map((p) => p.pagina))).toEqual(
      new Set(Array.from({ length: 19 }, (_, i) => i + 3)),
    );
    for (const p of proposteMandato) {
      expect(PROMISE_AREAS).toContain(p.area);
      expect(p.id).toMatch(/^murone-2025-\d\d-\d\d$/);
      expect(p.riferimento.trim()).not.toBe("");
      expect(p.riscontro.trim()).not.toBe("");
      expect(fonteProposta(p)).toBe(`${programmaMandato.pdf}#page=${p.pagina}`);
    }
  });

  it("conserva fonte, data di pubblicazione e riscontri nel registro pubblico", () => {
    expect(validatePromessometroRealRecords(propostePromessometro)).toEqual({
      realRecordCount: proposteMandato.length,
      placeholderCount: 0,
      issues: [],
    });
    const registro = new Map(PROGRAMME_PROMISES.map((p) => [p.id, p]));
    for (const p of proposteMandato) {
      expect(registro.get(p.id)).toMatchObject({
        sourceLink: fonteProposta(p),
        sourceDate: "2025-04-29",
        sourcePromiseSummary: p.azione,
        missingForObservableImplementation: p.riscontro,
        implementationStatus: "non_verificabile",
      });
    }
  });

  it("distingue l’ipotesi di una fiera da un intervento già deciso", () => {
    expect(proposteMandato.filter((p) => p.ipotesi).map((p) => p.id)).toEqual([
      "murone-2025-13-02",
    ]);
    expect(
      proposteMandato.find((p) => p.id === "murone-2025-03-10")?.azione,
    ).toContain("appalti");
    expect(
      proposteMandato.find((p) => p.id === "murone-2025-15-08")?.azione,
    ).toContain("bilancio");
  });
});
