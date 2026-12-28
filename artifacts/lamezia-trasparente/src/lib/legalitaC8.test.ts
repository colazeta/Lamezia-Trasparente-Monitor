// @vitest-environment node
import { describe, expect, it } from "vitest";

import { archivio, type Episodio } from "./cronaca";
import { allaStessaData } from "./cronacaConfronto";
import { edizione } from "./presidi/edizione";
import { osservazioni } from "./presidi/quadro";
import { copertura } from "./presidi/osservatorio";
import { perMandato } from "./presidi/selezioneMandato";
import { confrontaC8, cronacaC8, raggruppaC8 } from "./legalitaC8";

const eventi = archivio!.filter((e) => e.catalogo === "criminologico");
const gennaio = {
  al: "2026-01-15",
  verifiche: ["2025-01", "2026-01"].map((mese) => ({
    mese,
    stato: "riscontro",
  })),
};
function episodio(start: string): Episodio {
  return {
    ...eventi[0],
    event_id: start,
    temporal: { start, precision: "exact_date" },
  };
}
describe("Rassegna criminologica C8", () => {
  it("riconcilia i due totali con la rassegna, separando gli intervalli", () => {
    const c = cronacaC8!;
    expect(c).not.toBeNull();
    const attesi = allaStessaData(eventi, c.fino);
    for (const k of ["ora", "prima"] as const) {
      if (c.mesi.some((m) => m[k] === null)) {
        expect(c[k]).toBeNull();
      } else {
        expect(c[k]).toBe(attesi[k]);
        expect(c.mesi.reduce((n, m) => n + m[k]!, 0) + c.plurimensili[k]!).toBe(
          c[k],
        );
      }
    }
  });
  it("isola i plurimensili e include nel confronto solo gli intervalli conclusi", () => {
    const fonte = {
      al: "2026-03-15",
      verifiche: ["2025", "2026"].flatMap((anno) =>
        ["01", "02", "03"].map((m) => ({
          mese: anno + "-" + m,
          stato: "riscontro",
        })),
      ),
    };
    const righe = [
      ...Array.from({ length: 20 }, (_, i) =>
        episodio("2025-01-" + String(i + 1).padStart(2, "0")),
      ),
      ...Array.from({ length: 20 }, (_, i) =>
        episodio("2026-01-" + String(i + 1).padStart(2, "0")),
      ),
    ];
    const intervallo = (start: string, end: string): Episodio => ({
      ...episodio(start),
      temporal: { start, end, precision: "bounded_interval" },
    });
    const c = confrontaC8(
      [
        ...righe,
        intervallo("2026-01-30", "2026-02-01"),
        intervallo("2026-02-26", "2026-03-16"),
      ],
      fonte,
    );
    expect(c).toMatchObject({
      ora: 21,
      prima: 20,
      differenza: 1,
      percentuale: 5,
      plurimensili: { ora: 1, prima: 0 },
      completi: { ora: 21, prima: 20 },
      parziale: true,
    });
    expect(c?.mesi.map((m) => m.ora)).toEqual([20, 0, 0]);
  });
  it("esclude la cronaca generale, i duplicati e le date oltre il limite di entrambi gli anni", () => {
    const e = episodio("2026-01-15");
    const c = confrontaC8(
      [
        e,
        e,
        { ...episodio("2025-01-05"), catalogo: "generale" },
        episodio("2025-01-16"),
        episodio("2026-01-16"),
      ],
      gennaio,
    );
    expect(c).toMatchObject({
      ora: 1,
      prima: 0,
      differenza: 1,
      percentuale: null,
      mesi: [{ mese: 1, ora: 1, prima: 0 }],
      completi: { ora: null, prima: null },
    });
  });
  it("non trasforma controlli assenti in zero", () => {
    expect(confrontaC8(null, gennaio)).toBeNull();
    expect(confrontaC8([], { ...gennaio, al: "2026-02-31" })).toBeNull();
    const c = confrontaC8([], {
      ...gennaio,
      verifiche: gennaio.verifiche.slice(1),
    });
    expect(c).toMatchObject({
      ora: 0,
      prima: null,
      differenza: null,
      percentuale: null,
    });
  });
  it("usa lo stesso giorno limite anche negli anni bisestili", () => {
    const c = confrontaC8([episodio("2024-02-29")], {
      al: "2024-02-29",
      verifiche: ["2023-01", "2023-02", "2024-01", "2024-02"].map((mese) => ({
        mese,
        stato: "riscontro",
      })),
    });
    expect(c).toMatchObject({
      fino: "2024-02-28",
      parziale: true,
      ora: 0,
      prima: 0,
    });
  });
});

describe("Presìdi C8", () => {
  const base = edizione("2099-12-31");
  const gruppi = raggruppaC8(base);
  const schede = gruppi.flatMap((g) => g.schede);
  it("rispetta la selezione del mandato e la classificazione della pagina dei presìdi", () => {
    const attuale = perMandato(base, "attuale");
    expect(gruppi.map((g) => g.titolo)).toEqual([
      "Casi esaminati",
      "Fonti senza esempi",
      "Dati insufficienti",
      "Dati interni",
    ]);
    expect(new Set(schede.map((s) => s.id)).size).toBe(base.schede.length);
    for (const gruppo of gruppi) {
      expect(gruppo.schede.map((s) => s.id)).toEqual(
        attuale.schede
          .filter((s) => copertura(osservazioni(attuale, s)) === gruppo.id)
          .map((s) => s.id),
      );
    }
    expect(schede).toHaveLength(base.schede.length);
  });
  it("conserva i riferimenti alle prove e i termini cercabili", () => {
    const contratto = schede.find((s) => s.id === "APP-14");
    expect(contratto?.href).toBe("/presidi?scheda=APP-14&prova=anac-avvio");
    expect(contratto?.ricerca).toContain("badcf087c1");
    expect(schede.find((s) => s.id === "CTL-02")?.href).toBe(
      "/presidi?scheda=CTL-02&prova=pareri-preventivi",
    );
  });
  it("rifiuta edizioni vuote o con ID duplicati", () => {
    expect(() => raggruppaC8({ ...base, schede: [] })).toThrow();
    expect(() =>
      raggruppaC8({ ...base, schede: [...base.schede, base.schede[0]] }),
    ).toThrow();
  });
});
