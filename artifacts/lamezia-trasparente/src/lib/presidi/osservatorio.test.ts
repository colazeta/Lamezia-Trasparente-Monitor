// @vitest-environment node
import { describe, it, expect } from "vitest";
import { edizione } from "./edizione";
import { osservazioni } from "./quadro";
import {
  colori,
  copertura,
  esporta,
  lettura,
  nelle,
  percorsi,
  seleziona,
} from "./osservatorio";

const d = edizione("2099-12-31");
const tutte = d.schede.map((s) => osservazioni(d, s));
const filtri = { area: "", gruppo: "", natura: "", cerca: "", percorso: "" };
const scheda = tutte.find((q) => q.s.id === "APP-09")!;

describe("Osservatorio dei presìdi", () => {
  it("assegna una sola fascia e separa le valutazioni dalle fonti", () => {
    for (const q of tutte) {
      expect(colori.filter((c) => nelle(q, c))).toEqual([copertura(q)]);
      expect(nelle(q, "valutati")).toBe(
        q.esiti.some((v) => v.conformita === "non conforme"),
      );
    }
    expect(copertura({ ...scheda, interno: true, tracce: true })).toBe("fonti");
    expect(copertura({ ...scheda, interno: true, tracce: false })).toBe(
      "interne",
    );
    expect(copertura({ ...scheda, interno: false, tracce: false })).toBe(
      "lacune",
    );
  });
  it("usa tappe esistenti, univoche e ordinate anche se l’archivio cambia ordine", () => {
    expect(new Set(percorsi.map((p) => p.id)).size).toBe(percorsi.length);
    for (const p of percorsi) {
      const ids = p.passi.map(([id]) => id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(
        seleziona(tutte.slice().reverse(), { ...filtri, percorso: p.id }).map(
          (q) => q.s.id,
        ),
      ).toEqual(ids);
    }
  });
  it("combina termini del titolo, CIG e filtri senza ampliare l’insieme", () => {
    const q = {
      ...scheda,
      documenti: [
        { ...scheda.documenti[0], titolo: "Attività per il CIG ABC0000001" },
      ],
    };
    const ricerca = {
      ...filtri,
      cerca: "abc0000001 attività",
      area: "APP",
      percorso: "contratto",
    };
    expect(seleziona([q], ricerca)).toHaveLength(1);
    expect(seleziona([q], { ...ricerca, area: "AML" })).toHaveLength(0);
    expect(seleziona([q], { ...ricerca, gruppo: "novita" })).toHaveLength(
      Number(q.novita),
    );
    expect(seleziona([q], { ...ricerca, gruppo: "constructor" })).toHaveLength(
      0,
    );
  });
  it("esporta solo la selezione, protegge le formule e raddoppia le virgolette", () => {
    const csv = esporta([
      { ...scheda, s: { ...scheda.s, titolo: '  =PROVA("x");y' } },
    ]);
    expect(csv.startsWith('\uFEFF"Codice"')).toBe(true);
    expect(csv).toContain('\'  =PROVA(""x"");y');
    expect(csv).toContain("?scheda=APP-09");
    expect(csv).not.toContain("?scheda=GOV-02");
  });
  it("non assimila una mancata lettura a una griglia vuota", () => {
    const v = d.serie.letture[0];
    const l = lettura({
      ...d,
      serie: {
        ...d.serie,
        letture: [
          { ...v, totale: 0 },
          { ...v, data: "2099-12-31", totale: null },
        ],
      },
    });
    expect(l).toMatchObject({
      valide: 0,
      vuote: 0,
      conVoci: 0,
      assenti: d.serie.fonti.length,
    });
  });
});
