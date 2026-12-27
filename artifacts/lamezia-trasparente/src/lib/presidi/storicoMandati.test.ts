// @vitest-environment node
import { describe, expect, it } from "vitest";
import { ambiti, type Ambito } from "./periodi";
import { registraMandati, cronologiaAmbito } from "./storicoMandati";

const vuoto = { versione: 1, mandati: {} };
const inizio = "2025-06-12";
const scheda = "APP-14";
const misura = {
  scheda,
  titolo: "Dato sintetico",
  fonte: "Fonte sintetica",
  unita: "CIG",
  periodo: "2025",
  limite: "Coorte di prova",
  totale: 4,
};
function campione(generata: string) {
  return {
    generata,
    schede: [{ id: scheda }],
    documenti: ambiti.flatMap((ambito, i) =>
      Array.from({ length: i + 1 }, (_, n) => ({
        scheda,
        url: "https://example.org/" + ambito + "/" + n,
        ambito,
      })),
    ),
    prove: [
      {
        scheda,
        id: "verifica",
        unita: "CIG",
        regola: "Regola di prova",
        perimetro: "Casi documentati",
        casi: ambiti.map((ambito) => ({
          id: "caso-" + ambito,
          stato: "non_osservabile" as "non_osservabile" | "riscontrato",
          fatto: "Fatto di prova",
          atti: [{ url: "https://example.org/" + ambito, data: "2025-06-25" }],
          tempo: { ambito },
        })),
      },
    ],
    mandati: {
      inizio,
      ambiti: {
        attuale: { misure: [{ ...misura, valore: 1 }] },
        precedenti: { misure: [{ ...misura, valore: 2 }] },
        incerti: { misure: [] },
      },
    },
  };
}

function leggi(a: Ambito, registro: unknown, d: ReturnType<typeof campione>) {
  return cronologiaAmbito(
    a,
    {
      generata: d.generata,
      schede: d.schede,
      misure: d.mandati.ambiti[a].misure,
      documenti: d.documenti.filter((f) => f.ambito === a),
      prove: d.prove.map((p) => ({
        ...p,
        casi: p.casi.filter((c) => c.tempo.ambito === a),
      })),
    },
    registro,
    d.mandati.inizio,
  );
}

const prima = campione("2026-01-02");
const archivio = registraMandati(vuoto, prima);
describe("Storico per amministrazione", () => {
  it("separa documenti, casi e misure dei tre ambiti e conserva solo le impronte", () => {
    for (const [i, a] of ambiti.entries()) {
      const c = leggi(a, archivio, prima);
      expect(c.periodi).toEqual([
        {
          data: prima.generata,
          precedente: null,
          conRiscontri: 1,
          documenti: i + 1,
          misure: a === "incerti" ? 0 : 1,
          variazioni: [],
        },
      ]);
      expect(JSON.stringify(c)).not.toMatch(/[0-9a-f]{32}/);
    }
    expect(JSON.stringify(archivio)).not.toMatch(
      /https|caso-|Fatto di prova|Regola di prova/,
    );
    expect(registraMandati(archivio, prima)).toEqual(archivio);
  });
  it("un riscontro nel passato e il suo indicatore non cambiano la vista corrente", () => {
    const dopo = campione("2026-01-09");
    dopo.prove[0].casi[1].stato = "riscontrato";
    dopo.mandati.ambiti.precedenti.misure[0].valore = 3;
    const nuovo = registraMandati(archivio, dopo);
    expect(
      leggi("precedenti", nuovo, dopo).periodi[0].variazioni,
    ).toMatchObject([
      {
        scheda,
        misureVariate: 1,
        casiAggiornati: 1,
        casiConNuovoRiscontro: 1,
      },
    ]);
    expect(leggi("attuale", nuovo, dopo).periodi[0].variazioni).toEqual([]);
    expect(leggi("incerti", nuovo, dopo).periodi[0].variazioni).toEqual([]);
    expect(registraMandati(nuovo, dopo)).toEqual(nuovo);
  });
  it("distingue la scoperta di un antecedente da un cambio di stato", () => {
    const dopo = campione("2026-01-09");
    Object.assign(dopo.prove[0].casi[0].tempo, {
      precedente: {
        titolo: "Primo atto",
        data: "2025-01-03",
        url: "https://example.org/primo",
      },
    });
    const vista = leggi("attuale", archivio, dopo);
    expect(vista.periodi[0].variazioni).toMatchObject([
      {
        scheda,
        casiAggiornati: 1,
        casiConNuovoRiscontro: 0,
      },
    ]);
    expect(leggi("attuale", registraMandati(archivio, dopo), dopo)).toEqual(
      vista,
    );
  });
  it("con un nuovo inizio apre tre serie indipendenti e conserva le precedenti", () => {
    const altra = campione("2030-07-01");
    altra.mandati.inizio = "2030-06-30";
    altra.prove[0].casi[0].stato = "riscontrato";
    const nuovo = registraMandati(archivio, altra);
    expect(nuovo.mandati[inizio]).toEqual(archivio.mandati[inizio]);
    for (const a of ambiti) {
      const c = leggi(a, nuovo, altra);
      expect(c.date).toEqual([altra.generata]);
      expect(c.periodi[0]).toMatchObject({ precedente: null, variazioni: [] });
    }
    expect(() => registraMandati(nuovo, prima)).toThrow();
  });
  it("rifiuta dati privi di ambito, serie disallineate e una data di inizio futura", () => {
    const lacuna = structuredClone(prima);
    Reflect.deleteProperty(lacuna.prove[0].casi[0], "tempo");
    expect(() => registraMandati(archivio, lacuna)).toThrow();
    const monco = structuredClone(archivio);
    monco.mandati[inizio].incerti.giorni = [];
    expect(() => leggi("attuale", monco, prima)).toThrow(/non allineate/);
    expect(() => registraMandati(vuoto, campione("2025-01-01"))).toThrow(
      /futuro/,
    );
  });
});
