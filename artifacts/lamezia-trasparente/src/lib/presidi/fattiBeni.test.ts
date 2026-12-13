// @vitest-environment node
import { describe, expect, it } from "vitest";
import { documentedConfiscatedAssetsRegistry as registro } from "../../data/documentedConfiscatedAssets";
import type { CigDetail } from "../anacCigDetails";
import { fattiBeni, verificaSiti } from "./fattiBeni";

function campione() {
  const dati = structuredClone(registro);
  dati.records = [dati.records[0]];
  dati.last_verified_at = "2026-09-01";
  const sito = dati.records[0];
  sito.refunctionalization.completion_date = "2026-05-11";
  const fonte = sito.sources.find((f) => f.source_kind === "manager")!;
  sito.sources = sito.sources.filter(
    (f) => f.source_kind === "institutional" || f === fonte,
  );
  fonte.published_at = "2026-07-11";
  fonte.supports = ["annuncio delle attività"];
  const cig = "B000000101";
  const gara: CigDetail = {
    cig,
    contractType: "Lavori",
    cups: [sito.refunctionalization.cup],
    lotCount: 1,
    acquiredAt: "2026-09-01T10:00:00Z",
  };
  const fine = { cig, kind: "completion", date: "2025-11-02" };
  const fasi = {
    generatedAt: gara.acquiredAt,
    records: [fine],
    withheldCigs: [] as string[],
  };
  const verifica = (gare = [gara]) =>
    verificaSiti(dati, gare, fasi).map((v) => v.casi[0]);
  return { dati, sito, fonte, gara, fine, fasi, verifica };
}

describe("Siti di riuso", () => {
  it("espone due passaggi distinti sugli stessi siti senza indirizzi o dati di utenza", () => {
    const [lavori, servizi] = fattiBeni();
    expect(lavori.id).not.toBe(servizi.id);
    expect(lavori.casi.map((c) => c.id)).toEqual(servizi.casi.map((c) => c.id));
    expect(new Set(lavori.casi.map((c) => c.id)).size).toBe(
      registro.records.length,
    );
    for (const c of [...lavori.casi, ...servizi.casi]) {
      expect(c.atti.length).toBeGreaterThan(0);
      expect(new Set(c.atti.map((a) => a.url)).size).toBe(c.atti.length);
      expect(JSON.stringify(c)).not.toMatch(
        /via dei Bizantini|via Sebastiano Guzzi|coordinates|public_uses|anbsc_match/i,
      );
    }
  });
  it("riconcilia per CUP univoco e CIG, non per titolo, e non conta due volte lo stesso evento", () => {
    const { gara, verifica, fasi, fine, dati } = campione();
    fasi.records.push({ ...fine });
    const [lavori, servizi] = verifica();
    expect(lavori.stato).toBe("riscontrato");
    expect(
      lavori.atti.some((a) => a.url.endsWith(gara.cig) && a.data === fine.date),
    ).toBe(true);
    expect(servizi.stato).toBe("non_osservabile");
    expect(verifica([{ ...gara, cups: ["C00000000000000"] }])[0].stato).toBe(
      "non_osservabile",
    );
    expect(verifica([gara, { ...gara, cig: "B000000102" }])[0].stato).toBe(
      "non_osservabile",
    );
    dati.records.push({ ...dati.records[0], id: "reuse-site:altro" });
    expect(verifica()[0].stato).toBe("non_osservabile");
  });
  it("isola date incompatibili e non interpreta un dato escluso o mancante", () => {
    const { gara, verifica, fasi, fine } = campione();
    fine.date = "2026-05-12";
    expect(verifica()[0].stato).toBe("da_verificare");
    fasi.records.push({ ...fine, date: "2026-04-04" });
    expect(verifica()[0].stato).toBe("da_verificare");
    fasi.withheldCigs.push(gara.cig);
    expect(verifica()[0].stato).toBe("non_osservabile");
    fasi.withheldCigs = [];
    fasi.records = [];
    expect(verifica()[0].stato).toBe("non_osservabile");
  });
  it("richiede l’attività svolta e datata, esclude avvisi, date incompatibili e riferimenti senza data", () => {
    const { fonte, verifica } = campione();
    for (const s of [
      "attività prevista il 2026-06-11",
      "attività svolta il 2026-05-11",
      "attività svolta il 2026-06-31",
      "attività svolta il 2026-07-12",
    ]) {
      fonte.supports = [s];
      expect(verifica()[1].stato).toBe("non_osservabile");
    }
    fonte.supports = ["attività svolta il 2026-06-11"];
    expect(verifica()[1].stato).toBe("riscontrato");
    expect(verifica()[1].fatto).toContain("11/06/2026");
    fonte.published_at = null;
    const attivita = verifica()[1];
    expect(attivita.stato).toBe("non_osservabile");
    expect(
      attivita.atti.find((f) => f.url === fonte.url)?.dataOsservazione,
    ).toBe(true);
    expect(attivita.atti.find((f) => f.url === fonte.url)?.titolo).toContain(
      "data di verifica",
    );
  });
});
