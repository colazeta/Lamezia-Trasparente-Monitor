// @vitest-environment node
import { describe, expect, it } from "vitest";
import civico from "../../../../../data/public/canonical/civic-snapshot.json";
import {
  anagrafichePnrr,
  lettureOriginiPnrr,
  originiPnrr,
} from "./originiPnrr";

const renda = civico.pnrr.projects.find((p) => p.cup === "C88C22000350006")!;
const atti = originiPnrr();
const anagrafiche = anagrafichePnrr();

describe("Precedenti documentati dei progetti comunali", () => {
  it("per ogni atto censito risale al documento e alla pagina che riporta il CUP", () => {
    const impronte = new Set<string>();
    for (const r of lettureOriginiPnrr) {
      expect(r.sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(impronte.has(r.sha256)).toBe(false);
      impronte.add(r.sha256);
      for (const [cup, pagina] of Object.entries(r.pagine)) {
        const caso = atti
          .get(cup)
          ?.find((a) => a.url.endsWith("/" + r.file + "#page=" + pagina));
        expect(caso).toBeDefined();
        expect(caso?.data).toBe(r.data);
        expect(Object.keys(caso!).sort()).toEqual(["data", "titolo", "url"]);
      }
    }
  });
  it("distingue il CUP del finanziamento Renda da quello del Riga e dalla ripubblicazione delle schede", () => {
    const ripubblicato = { ...renda, published_at: "2026-10-10" };
    expect(originiPnrr([ripubblicato]).get(renda.cup)?.[0]).toMatchObject({
      titolo: expect.stringContaining("Accordo di finanziamento del Renda"),
      data: "2023-02-07",
      url: expect.stringMatching(/grenda\/.+#page=1$/),
    });
    expect(atti.get("C83I22000170006")?.[0]).toMatchObject({
      data: "2024-10-18",
      url: expect.stringMatching(/rriga\/.+#page=1$/),
    });
    expect(anagrafichePnrr([ripubblicato]).get(renda.cup)).toMatchObject({
      data: "2022-06-20",
      url: renda.opencup.source_url,
    });
  });
  it("riconosce una delibera commissariale comune senza confondere le pagine dei singoli progetti", () => {
    for (const [cup, pagina] of [
      ["C84E21000290001", 3],
      ["C81B21003470001", 4],
      ["C81B21003540001", 5],
    ] as const) {
      const r = atti.get(cup)?.[0];
      expect(r?.data).toEqual("2021-04-15");
      expect(r?.titolo).toContain("Commissario prefettizio");
      expect(r?.url.endsWith("#page=" + pagina)).toBe(true);
    }
  });
  it("esclude CUP ambigui e regionali, fonti non ufficiali e documenti rimossi", () => {
    const altro = { ...renda, attuatore: "Regione Calabria" };
    for (const fonte of [
      [altro],
      [renda, { ...altro, cup: renda.cup.toLowerCase() }],
      [{ ...renda, verification_status: "unknown" }],
    ]) {
      expect(originiPnrr(fonte).size).toBe(0);
      expect(anagrafichePnrr(fonte).size).toBe(0);
    }
    const rimossa = [{ ...renda, attachments: [] }];
    expect(originiPnrr(rimossa).size).toBe(0);
    expect(anagrafichePnrr(rimossa).has(renda.cup)).toBe(true);
    expect(atti.has("C83J23000100006")).toBe(false);
    expect(anagrafiche.has("C83J23000100006")).toBe(false);
  });
  it("non usa dati OpenCUP con codice, titolare, data o provenienza incongruenti", () => {
    for (const modifica of [
      { cup: "C83I22000170006" },
      { holder: { ...renda.opencup.holder, tax_code: "00000000000" } },
      { generated_at: "2025-02-29" },
      { generated_at: "2099-12-01" },
      { source_url: "https://example.org/" + renda.cup },
    ]) {
      const fonte = [{ ...renda, opencup: { ...renda.opencup, ...modifica } }];
      expect(anagrafichePnrr(fonte).size).toBe(0);
      expect(originiPnrr(fonte).has(renda.cup)).toBe(true);
    }
  });
});
