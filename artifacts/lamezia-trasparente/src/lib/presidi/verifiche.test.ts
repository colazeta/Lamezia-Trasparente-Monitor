// @vitest-environment node
import { describe, it, expect } from "vitest";
import { edizione } from "./edizione";
import { osservazioni } from "./quadro";
import { copertura, esportaCasi, linkCaso, righeCasi } from "./osservatorio";
import { conta } from "./fatto";
import { validaProve } from "./verifiche";
import { fattiInventario } from "./fattiInventario";
import { fattiSeguiti } from "./fattiSeguiti";
import documenti from "./documenti.json";
import inventario from "./inventario.json";

const oggi = "2099-12-31";
const d = edizione(oggi);
const ids = new Set(d.schede.map((s) => s.id));
const righe = righeCasi(d.prove);
const p = d.prove[0],
  c = p.casi[0];
describe("Prove per singolo passaggio", () => {
  it("conta ogni coppia regola-unità una sola volta e accetta più passaggi sullo stesso procedimento", () => {
    const tot = conta(righe.map((r) => r.caso));
    expect(Object.values(tot).reduce((a, b) => a + b, 0)).toEqual(righe.length);
    expect(new Set(righe.map(linkCaso)).size).toBe(righe.length);
    for (const r of righe) {
      expect(r.caso.atti.length).toBeGreaterThan(0);
      expect(r.caso.atti.some((a) => a.data)).toBe(true);
      expect(
        righeCasi([r.prova], r.caso.id, r.caso.stato, r.prova.scheda),
      ).toContainEqual(r);
    }
    expect(
      validaProve([p, { ...p, id: "altro-test" }], ids, oggi),
    ).toHaveLength(2);
  });
  it("separa un atto da una verifica, anche quando il documento descrive un controllo", () => {
    const unita = d.schede.find((s) => s.id === "APP-09")!;
    const q = osservazioni({ ...d, prove: [], attuali: [] }, unita);
    expect(copertura(q)).toBe("fonti");
    expect(
      copertura({
        ...q,
        prove: [{ ...p, casi: [{ ...c, stato: "non_osservabile" }] }],
      }),
    ).toBe("fonti");
    expect(
      copertura({
        ...q,
        prove: [{ ...p, casi: [{ ...c, stato: "da_verificare" }] }],
      }),
    ).toBe("fatti");
    expect(q.esiti).toHaveLength(0);
  });
  it("rifiuta duplicati, contenuti inattesi, date future e URL non ammessi", () => {
    const valida = (caso: unknown) =>
      validaProve([{ ...p, casi: [caso] }], ids, oggi);
    for (const atti of [
      [],
      [{ ...c.atti[0], data: "2101-01-01" }],
      [{ ...c.atti[0], url: "//altro.invalid" }],
      [{ ...c.atti[0], dataOsservazione: true }],
      [{ ...c.atti[0], persona: "x" }],
    ])
      expect(() => valida({ ...c, stato: "riscontrato", atti })).toThrow();
    expect(() => validaProve([p, p], ids, oggi)).toThrow();
    expect(() => validaProve([{ ...p, casi: [c, c] }], ids, oggi)).toThrow();
    expect(() =>
      validaProve([{ ...p, scheda: "ZZZ-01" }], ids, oggi),
    ).toThrow();
  });
  it("conserva nei CSV il fatto, il contesto, le fonti e il collegamento puntuale", () => {
    const r = { prova: p, caso: { ...c, fatto: ' =Caso("test")' } };
    const csv = esportaCasi([r]);
    expect(csv).toContain('\' =Caso(""test"")');
    expect(csv).toContain(linkCaso(r));
    expect(csv).toContain(p.limite.replaceAll('"', '""'));
    expect(csv).toContain(c.atti[0].url);
  });
  it("non deduce la risposta ad ANAC da un atto successivo, da una griglia popolata o da un’autodichiarazione", () => {
    const base = documenti.filter((f) => f.passaggio !== "risposta-anac-335");
    const aggiornata = {
      ...d.serie,
      letture: d.serie.letture.map((v) => ({ ...v, totale: 12 })),
    };
    const cerca = (dati: typeof documenti) =>
      fattiSeguiti(aggiornata, dati).find((p) => p.scheda === "APP-09")!
        .casi[0];
    expect(cerca(base).stato).toBe("non_osservabile");
    const nuovo = {
      ...base.find((f) => f.passaggio === "elenco-235")!,
      url: "https://example.org/risposta",
      passaggio: "risposta-anac-335",
      livello: "atto",
      fatto: "Esempio sintetico di trasmissione documentata.",
    };
    expect(() =>
      cerca([...base, { ...nuovo, livello: "resoconto" }]),
    ).toThrow();
    expect(() => cerca([...base, { ...nuovo, data: "2025-01-01" }])).toThrow();
    expect(cerca([...base, nuovo]).stato).toBe("riscontrato");
  });
  it("richiede che il prospetto copra il semestre e la mappa si riferisca al piano approvato", () => {
    for (const [scheda, passaggio, data] of [
      ["FOI-01", "registro-2026-1", "2026-06-29"],
      ["GOV-02", "mappa-piao-2026", "2026-09-29"],
    ]) {
      const base = documenti.filter((f) => f.passaggio !== passaggio);
      const fonte = {
        ...base.find((f) => f.scheda === scheda)!,
        tipo: "documento",
        livello: "atto",
        url: "https://example.org/allegato",
        passaggio,
        data,
      };
      expect(() => fattiSeguiti(d.serie, [...base, fonte])).toThrow(
        "Seguito senza prova autonoma",
      );
    }
  });
  it("non scambia due registrazioni per due immobili e non considera gli allegati prova del riuso", () => {
    const r = inventario.edizioni[0].schede[0];
    const input = {
      ...inventario,
      edizioni: [{ mese: "2026-11", schede: [{ ...r, allegati: 0 }] }],
    };
    expect(fattiInventario(d.serie, oggi, input)[0].casi[0].stato).toBe(
      "non_osservabile",
    );
    input.edizioni[0].schede[0].allegati = 2;
    expect(fattiInventario(d.serie, oggi, input)[0].casi[0].stato).toBe(
      "da_verificare",
    );
    input.edizioni[0].schede.push(r);
    expect(() => fattiInventario(d.serie, oggi, input)).toThrow();
  });
});
