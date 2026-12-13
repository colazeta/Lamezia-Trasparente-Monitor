// @vitest-environment node
import { describe, it, expect } from "vitest";
import { registra, cronologia } from "./storico";

const vuoto = { versione: 1, giorni: [] };
const doc = {
  scheda: "GOV-01",
  url: "https://www.comune.lamezia-terme.cz.it/avviso.pdf",
  titolo: "DOCUMENTO DI PROVA",
};
const misura = {
  scheda: "APP-01",
  titolo: "Copertura di prova",
  fonte: "Prova",
  unita: "CIG",
  periodo: "2025",
  limite: "Perimetro fisso",
  valore: 5,
  totale: 12,
  osservata: "2026-03-01",
};
function campione(generata: string, valore = 5) {
  return {
    generata,
    schede: [{ id: "APP-01" }, { id: "GOV-01" }, { id: "FOI-01" }],
    documenti: [doc],
    misure: [{ ...misura, valore, osservata: generata }],
  };
}
const uno = campione("2026-03-01"),
  due = campione("2026-03-08"),
  tre = campione("2026-03-15");
const prima = registra(vuoto, uno);

describe("Cronologia documentale dei presìdi", () => {
  it("distingue la prima lettura dalle novità e non esporta tracce o testi delle fonti", () => {
    const c = cronologia(prima, uno);
    expect(c.periodi).toEqual([
      {
        data: uno.generata,
        precedente: null,
        conRiscontri: 2,
        documenti: 1,
        misure: 1,
        variazioni: [],
      },
    ]);
    expect(JSON.stringify(prima)).not.toMatch(
      /https|avviso|PROVA|Perimetro|CIG|titolo/,
    );
    expect(JSON.stringify(c)).not.toMatch(/[0-9a-f]{32}/);
  });
  it("non inventa una nuova acquisizione a ogni build, ma conserva le letture esplicitamente registrate", () => {
    expect(cronologia(prima, due).date).toEqual([uno.generata]);
    const stabile = registra(prima, due);
    expect(stabile.giorni[1].schede).toEqual([]);
    expect(cronologia(stabile, tre).date).toEqual([uno.generata, due.generata]);
  });
  it("ignora date di consultazione, ordine dei dati e frammenti della stessa fonte", () => {
    const b = {
      ...due,
      schede: [...due.schede].reverse(),
      documenti: [doc, { ...doc, url: doc.url + "?utm_source=x#page=5" }],
    };
    expect(cronologia(prima, b)).toEqual(cronologia(prima, uno));
    expect(registra(prima, { ...b, generata: uno.generata })).toEqual(prima);
  });
  it("registra sostituzioni anche a parità di numero di documenti", () => {
    const b = { ...due, documenti: [{ ...doc, url: doc.url + "?id=22" }] };
    expect(cronologia(prima, b).periodi[0].variazioni).toEqual([
      {
        scheda: "GOV-01",
        documentiAggiunti: 1,
        documentiRimossi: 1,
        misureAggiunte: 0,
        misureRimosse: 0,
        misureVariate: 0,
      },
    ]);
  });
  it("rispetta le letture intermedie, lo zero e il ritorno alla prima consistenza", () => {
    const b = registra(prima, campione(due.generata, 0));
    const c = cronologia(b, tre);
    expect(
      c.periodi.map((p) => [p.precedente, p.variazioni[0]?.misureVariate]),
    ).toEqual([
      [due.generata, 1],
      [uno.generata, 1],
      [null, undefined],
    ]);
    expect(registra(b, due)).toEqual(registra(prima, due));
    expect(b.giorni[1].schede).toHaveLength(1);
    expect(prima.giorni).toHaveLength(1);
  });
  it.each([
    { totale: null },
    { totale: 13 },
    { periodo: "2026" },
    { limite: "Altra base" },
    { fonte: "Nuova fonte" },
    { unita: "Contratti" },
  ])(
    "non calcola un cambiamento di valore a perimetro diverso %o",
    (cambio) => {
      const b = { ...due, misure: [{ ...misura, ...cambio, valore: 7 }] };
      expect(cronologia(prima, b).periodi[0].variazioni[0]).toMatchObject({
        scheda: "APP-01",
        misureAggiunte: 1,
        misureRimosse: 1,
        misureVariate: 0,
      });
    },
  );
  it("non azzera una misura uscita dal campione", () => {
    const p = cronologia(prima, { ...due, misure: [] }).periodi[0];
    expect(p.conRiscontri).toEqual(1);
    expect(p.variazioni[0]).toMatchObject({
      misureRimosse: 1,
      misureVariate: 0,
    });
  });
  it("rifiuta dati incompleti, ambigui e campi estranei nello storico", () => {
    for (const cambi of [
      { valore: null },
      { valore: undefined },
      { valore: 13 },
      { totale: 0 },
      { scheda: "APP-04" },
    ]) {
      expect(() =>
        registra(prima, {
          ...due,
          misure: [{ ...misura, ...cambi }],
        } as typeof due),
      ).toThrow();
    }
    expect(() =>
      registra(prima, { ...due, misure: [misura, misura] }),
    ).toThrow();
    expect(() =>
      registra(prima, { ...due, schede: [{ id: "APP-01" }] }),
    ).toThrow();
    expect(() => registra({ ...prima, persona: "x" }, due)).toThrow();
    expect(() =>
      registra({ ...prima, giorni: [prima.giorni[0], prima.giorni[0]] }, due),
    ).toThrow();
    expect(() => registra(registra(prima, due), uno)).toThrow();
    expect(() =>
      registra({ ...prima, giorni: [{ data: uno.generata, schede: [] }] }, uno),
    ).toThrow();
  });
});
