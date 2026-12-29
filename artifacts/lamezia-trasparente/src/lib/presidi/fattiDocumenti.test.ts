// @vitest-environment node
import { describe, it, expect } from "vitest";
import { fattiPatrocini, fattiMappa } from "./fattiDocumenti";
import patrocini from "./patrocini.json";
import { fattiSeguiti } from "./fattiSeguiti";
import documenti from "./documenti.json";
import serie from "./serie.json";
import { linkFonte } from "../piao/fonti";

describe("Documenti verificati il 28 dicembre", () => {
  const oggi = "2026-12-28";
  const [r] = patrocini;
  it("confronta gli importi degli allegati e data la pubblicazione", () => {
    const p = fattiPatrocini(oggi);
    expect(p.casi).toHaveLength(3);
    expect(p.casi.every((c) => c.stato === "riscontrato")).toBe(true);
    expect(p.casi.find((c) => c.id === "297157")).toMatchObject({
      evento: "2026-12-22",
    });
    expect(p.limite).toContain("pagamento");
    expect(
      fattiPatrocini(oggi, [
        { ...r, visto: { ...r.visto, centesimi: r.visto.centesimi + 1 } },
      ]).casi[0].stato,
    ).toBe("da_verificare");
  });
  it("respinge duplicati, fonti non valide e date impossibili", () => {
    for (const righe of [
      [r, r],
      [{ ...r, determina: r.visto }],
      [{ ...r, visto: { ...r.visto, sha256: "" } }],
      [{ ...r, pubblicazione: "2026-12-29" }],
      [{ ...r, pubblicazione: "2026-12-01" }],
    ])
      expect(() => fattiPatrocini(oggi, righe)).toThrow();
    expect(
      fattiPatrocini("2032-01-01").casi.every((c) =>
        c.atti.every((a) => a.url.startsWith("/")),
      ),
    ).toBe(true);
  });
  it("richiede l’allegato generale e tiene aperto il confronto dei perimetri", () => {
    const leggi = (f = documenti) =>
      fattiSeguiti(serie, f).find((p) => p.scheda === "GOV-02")!.casi[0];
    expect(leggi().stato).toBe("riscontrato");
    const base = documenti.filter((f) => f.passaggio !== "mappa-piao-2026");
    expect(leggi(base).stato).toBe("non_osservabile");
    expect(() =>
      leggi(
        documenti.map((f) =>
          f.passaggio === "mappa-piao-2026"
            ? { ...f, url: linkFonte("a5") }
            : f,
        ),
      ),
    ).toThrow();
    expect(fattiMappa().casi[0]).toMatchObject({
      evento: "2026-12-04",
      stato: "da_verificare",
      fatto: expect.stringMatching(/905.*901/),
    });
  });
});
