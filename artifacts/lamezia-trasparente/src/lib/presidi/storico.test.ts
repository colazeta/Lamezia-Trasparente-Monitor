// @vitest-environment node
import { describe, it, expect } from "vitest";
import type { ProvaFattuale, CasoFattuale } from "./fatto";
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

const caso = (
  id: string,
  stato: CasoFattuale["stato"] = "non_osservabile",
): CasoFattuale => ({
  id,
  titolo: "Caso di prova",
  stato,
  fatto: "Verifica sintetica iniziale",
  atti: [
    {
      url: "https://example.org/atto.pdf",
      titolo: "Primo documento",
      data: "2026-01-03",
    },
    { url: "/contratti", titolo: "Secondo documento", data: "2026-02-04" },
  ],
});
const verifica: ProvaFattuale = {
  id: "prova-sintetica",
  scheda: "APP-01",
  domanda: "Quale riscontro?",
  unita: "CIG",
  periodo: "Rilevazione di marzo",
  perimetro: "Solo affidamenti diretti",
  regola: "Allineare le fonti per codice",
  limite: "Copertura parziale",
  prossimo: "Controllare la fonte",
  fonti: [{ url: "https://example.org", titolo: "Catalogo" }],
  casi: [caso("CASO-A"), caso("CASO-B", "da_verificare")],
};
const primaConCasi = registra(vuoto, { ...uno, prove: [verifica] });

describe("Confronto dei singoli casi", () => {
  it("introduce una base su uno storico esistente senza false novità e non espone le impronte", () => {
    const aggiornato = registra(prima, { ...due, prove: [verifica] });
    expect(aggiornato.giorni[0]).toEqual(prima.giorni[0]);
    expect(aggiornato.giorni[1].schede).toHaveLength(1);
    expect(JSON.stringify(aggiornato)).not.toMatch(
      /CASO-|prova-sintetica|example.org|affidamenti|Verifica|contratti/,
    );
    const c = cronologia(aggiornato, { ...tre, prove: [verifica] });
    expect(c.date).toEqual([uno.generata, due.generata]);
    expect(c.periodi.map((v) => v.variazioni)).toEqual([[], []]);
    expect(JSON.stringify(c)).not.toMatch(/[0-9a-f]{32}/);
  });
  it("non registra l’ordine di regole, casi o atti, URL equivalenti o testi descrittivi", () => {
    const r = { ...verifica, id: "seconda" };
    const iniziale = registra(vuoto, { ...uno, prove: [verifica, r] });
    const v = {
      ...verifica,
      domanda: "Altra formulazione",
      casi: [...verifica.casi].reverse().map((c) => ({
        ...c,
        titolo: "Nuovo titolo",
        fatto: "Verifica  sintetica iniziale",
        atti: [...c.atti].reverse().concat({
          ...c.atti[0],
          url: c.atti[0].url + "?utm_source=x#page=5",
        }),
      })),
    };
    expect(registra(iniziale, { ...uno, prove: [r, v] })).toEqual(iniziale);
    expect(cronologia(iniziale, { ...due, prove: [r, v] }).date).toEqual([
      uno.generata,
    ]);
  });
  it("separa unità entrate e uscite, nuovi riscontri ed evidenze riviste", () => {
    const v = {
      ...verifica,
      periodo: "Rilevazione successiva",
      casi: [caso("CASO-A", "riscontrato"), caso("CASO-C", "riscontrato")],
    };
    const r = registra(primaConCasi, { ...due, prove: [v] });
    const w = {
      ...v,
      casi: [
        caso("CASO-A", "da_verificare"),
        { ...v.casi[1], fatto: "Nuova evidenza del controllo" },
      ],
    };
    const c = cronologia(r, { ...tre, prove: [w] });
    expect(c.periodi[1].variazioni).toMatchObject([
      {
        scheda: "APP-01",
        casiEntrati: 1,
        casiUsciti: 1,
        casiAggiornati: 1,
        casiConNuovoRiscontro: 1,
      },
    ]);
    expect(c.periodi[0].variazioni).toMatchObject([
      {
        casiEntrati: 0,
        casiUsciti: 0,
        casiAggiornati: 2,
        casiConNuovoRiscontro: 0,
      },
    ]);
    expect(registra(r, { ...due, prove: [v] })).toEqual(r);
    expect(registra(r, { ...due, prove: [verifica] })).toEqual(
      registra(primaConCasi, { ...due, prove: [verifica] }),
    );
  });
  it("distingue la consultazione dalla data effettiva di un atto", () => {
    const estratto = (
      data: string,
      url = "/estratto",
      dataAtto = "2026-03-01",
    ) => ({
      ...verifica,
      casi: [
        {
          ...verifica.casi[0],
          atti: [
            { ...verifica.casi[0].atti[0], data: dataAtto },
            {
              titolo: "Estrazione",
              url,
              data,
              dataOsservazione: true as const,
            },
          ],
        },
      ],
    });
    const iniziale = registra(vuoto, {
      ...uno,
      prove: [estratto(uno.generata)],
    });
    expect(
      cronologia(iniziale, { ...due, prove: [estratto(due.generata)] }).date,
    ).toEqual([uno.generata]);
    for (const prova of [
      estratto(due.generata, "/nuovo"),
      estratto(due.generata, "/estratto", due.generata),
    ]) {
      expect(
        cronologia(iniziale, { ...due, prove: [prova] }).periodi[0].variazioni,
      ).toMatchObject([{ casiAggiornati: 1, casiConNuovoRiscontro: 0 }]);
    }
  });
  it("rileva la sostituzione di un atto senza inferire un cambio di stato", () => {
    const v = {
      ...verifica,
      casi: verifica.casi.map((c) => ({
        ...c,
        atti: [{ ...c.atti[0], url: c.atti[0].url + "?id=5" }],
      })),
    };
    const c = cronologia(primaConCasi, { ...due, prove: [v] });
    expect(c.periodi[0].variazioni).toMatchObject([
      { casiAggiornati: 2, casiConNuovoRiscontro: 0 },
    ]);
  });
  it.each([
    { regola: "Altro criterio" },
    { perimetro: "Campione diverso" },
    { unita: "CUP" },
  ])("riparte da una base diversa senza attribuire progressi %o", (cambio) => {
    const v = { ...verifica, ...cambio, casi: [caso("CASO-A", "riscontrato")] };
    const r = registra(primaConCasi, { ...due, prove: [v] });
    expect(r.giorni[1].schede).toHaveLength(1);
    const c = cronologia(r, {
      ...tre,
      prove: [{ ...v, casi: [...v.casi, caso("CASO-B", "riscontrato")] }],
    });
    expect(c.periodi[1].variazioni).toEqual([]);
    expect(c.periodi[0].variazioni).toMatchObject([
      { casiEntrati: 1, casiAggiornati: 0, casiConNuovoRiscontro: 0 },
    ]);
  });
  it("distingue input senza prove dalla rimozione dei casi", () => {
    expect(registra(primaConCasi, uno)).toEqual(primaConCasi);
    expect(cronologia(primaConCasi, due).date).toEqual([uno.generata]);
    const r = registra(primaConCasi, { ...due, prove: [] });
    expect(cronologia(r, tre).periodi[0].variazioni).toMatchObject([
      { casiUsciti: 2, casiAggiornati: 0, casiConNuovoRiscontro: 0 },
    ]);
  });
  it("blocca duplicati, casi privi di atti datati, date future e stati non ammessi", () => {
    const a = verifica.casi[0];
    for (const prove of [
      [verifica, verifica],
      [{ ...verifica, scheda: "GOV-99" }],
      [{ ...verifica, casi: [a, a] }],
      [{ ...verifica, casi: [{ ...a, atti: [] }] }],
      [{ ...verifica, casi: [{ ...a, atti: [{ ...a.atti[0], data: "" }] }] }],
      [
        {
          ...verifica,
          casi: [{ ...a, atti: [{ ...a.atti[0], data: "2030-01-01" }] }],
        },
      ],
      [{ ...verifica, casi: [{ ...a, stato: "inadempimento" }] }],
    ])
      expect(() =>
        registra(prima, { ...due, prove: prove as ProvaFattuale[] }),
      ).toThrow();
  });
});
