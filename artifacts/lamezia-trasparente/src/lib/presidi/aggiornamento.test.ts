// @vitest-environment node
import { describe, it, expect } from "vitest";
import { fattiRinvii } from "./fattiRinvii";
import { propostaPer } from "./fattiContratti";
import { fattiGoverno } from "./fattiGoverno";
import { colloca } from "./attribuzione";
import serie from "./serie.json";
import proposte from "./proposte.json";

const oggi = "2026-12-21";
const atto = {
  id: "1",
  numero: "7",
  cig: "B000000001",
  data: "2026-10-28",
  pubblicazione: "2026-10-30",
  destinazione: "https://dati.anticorruzione.it/superset/dashboard/appalti",
};
const griglia = { ...serie, letture: [{ id: "4705", data: oggi, totale: 1 }] };
function prova(destinazione: string) {
  return fattiRinvii(griglia, oggi, {
    osservata: oggi,
    atti: [{ ...atto, destinazione }],
  }).casi[0];
}
describe("Verifiche documentali per passaggio", () => {
  it("distingue la pubblicazione dalla lettura e confronta l’indirizzo esatto", () => {
    const base =
      "https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=";
    expect(prova(base + atto.cig)).toMatchObject({
      stato: "riscontrato",
      evento: atto.pubblicazione,
    });
    expect(prova(base + "B000000002").stato).toBe("da_verificare");
    expect(prova(atto.destinazione).stato).toBe("da_verificare");
    expect(() => prova("https://example.org/" + atto.cig)).toThrow();
    expect(() =>
      fattiRinvii(griglia, oggi, { osservata: "2026-12-20", atti: [atto] }),
    ).toThrow();
  });
  it("lega la proposta al singolo lotto, alla gara e al provvedimento", () => {
    for (const r of proposte) {
      expect(r.sha256).toMatch(/^[a-f0-9]{64}$/);
      for (const [cig, pagina] of Object.entries(r.pagine)) {
        const url =
          "https://cmdrc.tuttogare.it/gare/dettaglio.php?codice=" + r.gara;
        const t = "TuttoGare · atto " + r.numero;
        const p = propostaPer(cig, r.decisione, url, t)!;
        expect(p.verbale.url).toBe(r.url + "#page=" + pagina);
        expect(p.verbale.data < p.decisione.data).toBe(true);
        expect(propostaPer(cig, r.proposta, url, t)).toBeUndefined();
        expect(propostaPer(cig, r.decisione, url + "0", t)).toBeUndefined();
        expect(propostaPer(cig, r.decisione, url, t + "0")).toBeUndefined();
      }
    }
  });
  it("separa la superficie prevista dal trasferimento e conserva il protocollo pregresso", () => {
    const prove = colloca(fattiGoverno(), oggi);
    const p = prove.find((p) => p.id === "piano-superfici");
    if (!p)
      return expect(prove.some((p) => p.id === "piano-pubblicazione")).toBe(
        false,
      );
    expect(p.casi[0].fatto).toContain("990");
    expect(p.limite).toContain("cessione");
    for (const c of prove
      .flatMap((p) => p.casi)
      .filter((c) => c.id === "giunta-2026-216")) {
      expect(c.tempo?.precedente?.data).toBe("2025-01-07");
      expect(c.tempo?.data).toBe("2026-08-24");
    }
  });
});
