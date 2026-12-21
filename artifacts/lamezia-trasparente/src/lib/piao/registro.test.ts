import { describe, expect, it } from "vitest";
import repertorio from "../presidi/repertorio.json";
import { fonti, linkFonte } from "./fonti";
import { cerca, dimensioni, generali, specifiche, voci } from "./registro";

describe("PIAO di Lamezia Terme", () => {
  it("tiene distinte domande, misure numerate e famiglie editoriali", () => {
    expect(dimensioni.map((v) => v.id)).toEqual([
      "D1",
      "D2",
      "D3",
      "D4",
      "D5",
      "D6",
      "D7",
    ]);
    expect(
      dimensioni.filter((v) => v.stato === "Da verificare").map((v) => v.id),
    ).toEqual(["D1", "D2", "D3", "D6"]);
    expect(
      dimensioni.filter((v) => v.stato === "Descritto").map((v) => v.id),
    ).toEqual(["D4", "D5"]);
    expect(dimensioni.find((v) => v.id === "D7")?.stato).toBe("Programmato");
    expect(specifiche).toHaveLength(12);
    specifiche.forEach((v, i) =>
      expect(v.rimandi[0]).toEqual({
        documento: "a9",
        punto: "misura n. " + (i + 1),
      }),
    );
    expect(generali).toHaveLength(15);
    expect(generali.every((v) => v.rimandi[0].documento === "a8")).toBe(true);
    expect(new Set(voci.map((v) => v.id)).size).toBe(voci.length);
  });

  it("verifica i riferimenti puntuali e i collegamenti al repertorio comunale", () => {
    const codici = new Set(repertorio.map((v) => v.id));
    for (const v of voci) {
      expect(v.rimandi.length).toBeGreaterThan(0);
      expect(v.verifica.trim()).toContain("?");
      v.presidi.forEach((c) => expect(codici.has(c)).toBe(true));
      for (const r of v.rimandi) {
        const doc = fonti[r.documento];
        const url = new URL(linkFonte(r.documento, r.pagina));
        expect(url.origin).toBe("https://piao.dfp.gov.it");
        expect(url.searchParams.get("key")).toBe(doc.key);
        if (doc.pagine) {
          expect(r.pagina).toBeGreaterThan(0);
          expect(r.pagina).toBeLessThanOrEqual(doc.pagine);
          expect(url.hash).toBe("#page=" + r.pagina);
        } else {
          expect(doc.key.endsWith(".xlsx")).toBe(true);
          expect(url.hash).toBe("");
          expect(r.punto).toBeTruthy();
        }
      }
    }
  });

  it("conserva indicatore e limite della misura 10 senza equiparare il target al risultato", () => {
    const v = specifiche.find((v) => v.id === "MS10");
    expect(v?.lettura).toContain("almeno un controllo entro l’anno");
    expect(v?.tempi).toBe("2026–2027");
    expect(v?.indicatore).toContain("denominatore");
    for (const voce of [...specifiche, ...generali]) {
      expect(voce.chi && voce.tempi && voce.indicatore).toBeTruthy();
    }
  });

  it("ritrova fonti, sigle e temi anche senza accenti", () => {
    expect(cerca("infostat UIF").map((v) => v.id)).toEqual(["D2"]);
    expect(cerca("patti integrita").map((v) => v.id)).toContain("MG14");
    expect(cerca("APP-05 frazionamento").map((v) => v.id)).toContain("MS1");
    expect(cerca("2022 decreto").map((v) => v.id)).toContain("D1");
    expect(cerca("termine-inesistente-777")).toEqual([]);
  });
});
