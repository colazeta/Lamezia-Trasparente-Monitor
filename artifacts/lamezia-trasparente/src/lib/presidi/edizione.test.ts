// @vitest-environment node
import { describe, it, expect } from "vitest";
import { edizione, validaSerie } from "./edizione";
import { osservazioni } from "./quadro";
import { andamento, funzioni } from "./tipi";
import { riscontri } from "./riscontri";

const oggi = "2099-12-31";
const d = edizione(oggi);
const ids = new Set(d.schede.map((s) => s.id));
const schede = d.schede.map((s) => osservazioni(d, s));

describe("Edizione pubblica dei presìdi", () => {
  it("copre le 18 funzioni e distingue la natura delle 59 misure del repertorio v0.4", () => {
    expect(ids.size).toBe(59);
    expect(new Set(d.schede.map((s) => s.funzione))).toEqual(
      new Set(Object.values(funzioni)),
    );
    expect(Object.keys(funzioni)).toHaveLength(18);
    expect(
      ["obbligo", "facoltà", "pratica"].map(
        (n) => d.schede.filter((s) => s.natura === n).length,
      ),
    ).toEqual([46, 1, 12]);
    for (const q of schede) {
      expect(q.s.id).toMatch(/^[A-Z]{3,4}-\d{2}$/);
      if (q.interno) expect(riscontri[q.s.id]).toBeTruthy();
    }
    for (const f of Object.values(funzioni))
      expect(
        schede.some(
          (q) => q.s.funzione === f && (q.tracce || q.rubriche.length),
        ),
      ).toBe(true);
  });
  it("non esporta le chiavi dei fornitori o i codici di revisione", () => {
    expect(JSON.stringify(d)).not.toMatch(
      /"(operatorKey|taxCode|fiscalCode|revisori|codiceFiscale|ragioneSociale|supplierKey)"\s*:/,
    );
  });
  it("non assegna un esito sulla base del solo rilievo storico o del solo conteggio", () => {
    const campione = {
      ...d,
      attuali: [],
      misure: [],
      prove: [],
      storico: [],
      indicatori: [],
    };
    const app = os("APP-09");
    function os(id: string) {
      return osservazioni(campione, d.schede.find((s) => s.id === id)!);
    }
    expect(app.autorita).toBe(true);
    expect(app.esiti).toHaveLength(0);
    expect(os("GOV-02").organizzazione).toBe(true);
    const f = d.serie.fonti[0];
    const s = d.schede.find((s) => s.id === f.schede[0])!;
    for (const totale of [0, null, 7]) {
      const q = osservazioni(
        {
          ...campione,
          documenti: [],
          serie: {
            fonti: [f],
            letture: [{ id: f.id, data: "2026-12-13", totale }],
          },
        },
        s,
      );
      expect([q.tracce, q.autorita, q.organizzazione, q.carenza]).toEqual([
        false,
        false,
        false,
        !q.interno,
      ]);
    }
  });
  it("rifiuta duplicati, chiavi extra, fonti estranee e letture future", () => {
    const r = d.serie.letture[0];
    for (const x of [
      { ...r, persona: "x" },
      { ...r, id: "wrong" },
      { ...r, totale: -1 },
      { ...r, data: "2088-01-01" },
    ])
      expect(() =>
        validaSerie({ ...d.serie, letture: [x] }, ids, "2087-01-01"),
      ).toThrow();
    expect(() =>
      validaSerie({ ...d.serie, letture: [r, r] }, ids, oggi),
    ).toThrow();
    expect(() =>
      validaSerie(
        {
          fonti: [{ ...d.serie.fonti[0], url: "https://example.org" }],
          letture: [],
        },
        ids,
        oggi,
      ),
    ).toThrow();
  });
  it("mantiene la data dell’ultima lettura valida e non calcola un delta da una mancata acquisizione", () => {
    const { id } = d.serie.fonti[0];
    const r = andamento(
      {
        ...d.serie,
        letture: [5, null, 0, null].map((totale, i) => ({
          id,
          totale,
          data: "2026-01-0" + (i + 1),
        })),
      },
      id,
    );
    expect([
      r.tentativo.totale,
      r.ultima.totale,
      r.precedente.totale,
      r.delta,
    ]).toEqual([null, 0, 5, -5]);
  });
});
