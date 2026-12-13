import { describe, expect, it } from "vitest";

import { valuta, type Verifica } from "./valutazioni";

const schede = [
  { id: "APP-18", natura: "obbligo" },
  { id: "APP-01", natura: "buona pratica" },
  { id: "AMF-04", natura: "facoltà" },
  { id: "WHB-01", natura: "obbligo" },
  { id: "AML-03", natura: "obbligo" },
];
const oggi = "2026-03-20";
const accertamento = {
  autorita: "Ufficio di esempio",
  estremi: "Atto illustrativo n. 2",
  data: "2025-12-10",
};
const esempio: Verifica = {
  scheda: "APP-18",
  versioneScheda: "0.4",
  requisito: "Verifica finale",
  ambito: "fascicolo",
  periodo: "campione 2025",
  unita: "F-1",
  versione: 1,
  evento: "2025-08-31",
  termine: "2025-11-30",
  osservata: "2026-01-03",
  approvata: "2026-01-04",
  revisori: ["R1", "R2"],
  applicabilita: "maturata",
  regola: "Regola di esempio applicabile al fascicolo",
  competenza: "Ufficio competente per l’atto",
  eccezioni: "Nessuna nel caso illustrativo",
  visibilita: "P",
  fonte: "https://www.comune.lamezia-terme.cz.it/esempio-illustrativo",
  fatto: "Fascicolo illustrativo con certificato",
  spiegazioni: "La verifica riguarda esclusivamente il certificato",
  prova: "atto",
  riscontro: "positivo",
  lacuna: null,
  criticita: null,
  maturita: null,
  motivazioneMaturita: null,
  responsabile: "Ufficio di verifica",
  rimedio: "Verificare il seguito",
  seguito: null,
  avvioRiesame: null,
  N: null,
};

function verifica(patch: Partial<Verifica> = {}) {
  return valuta(schede, [{ ...esempio, ...patch }], oggi);
}

describe("Presìdi · registro documentale", () => {
  it("riproduce il campione illustrativo 10/8/7 del §9.5 senza imputare le lacune", () => {
    const campione = Array.from(
      { length: 10 },
      (_, i): Verifica => ({
        ...esempio,
        N: 10,
        unita: "F-" + i,
        accertamento: i === 7 ? accertamento : undefined,
        prova: i < 7 ? "atto" : i === 7 ? "accertamento" : "insufficiente",
        riscontro: i < 7 ? "positivo" : i === 7 ? "negativo" : null,
        lacuna: i > 7 ? "Fascicolo non accessibile" : null,
      }),
    );
    const r = valuta(schede, campione, oggi);
    expect(r.indicatori).toMatchObject([
      {
        N: 10,
        osservabili: 8,
        positive: 7,
        negative: 1,
        indeterminate: 2,
        attuazione: 0.875,
        copertura: 0.8,
        intervallo: [0.7, 0.9],
      },
    ]);
    expect(r.attuali.map((v) => v.conformita).slice(-4)).toEqual([
      "conforme",
      "non conforme",
      "non determinabile",
      "non determinabile",
    ]);
    expect(r.attuali[0]).not.toHaveProperty("revisori");
  });

  it("non produce classifiche, tassi privi di denominatore o zeri impliciti", () => {
    expect(valuta(schede, [], oggi)).toEqual({
      attuali: [],
      storico: [],
      indicatori: [],
    });
    expect(verifica().indicatori[0]).toMatchObject({
      N: null,
      attuazione: 1,
      copertura: null,
      intervallo: null,
    });
    const lacuna = verifica({
      N: 1,
      prova: "insufficiente",
      riscontro: null,
      lacuna: "Fonte incompleta",
    });
    expect(lacuna.indicatori[0]).toMatchObject({
      osservabili: 0,
      copertura: 0,
      attuazione: null,
      intervallo: [0, 1],
    });
    expect(lacuna.attuali[0]).toMatchObject({
      maturita: null,
      criticita: null,
      conformita: "non determinabile",
    });
    expect(() => verifica({ N: 2 })).toThrow();
  });

  it("separa la maturità dai rilievi giuridici e limita questi ultimi ai soli obblighi", () => {
    for (const scheda of ["APP-01", "AMF-04"]) {
      expect(
        verifica({
          scheda,
          riscontro: "negativo",
          criticita: "Flusso non strutturato",
          maturita: 1,
          motivazioneMaturita: "Ruoli disegnati",
        }).attuali[0],
      ).toMatchObject({
        conformita: null,
        criticita: "Flusso non strutturato",
        maturita: 1,
      });
    }
    expect(
      verifica({
        prova: "accertamento",
        accertamento,
        riscontro: "negativo",
        maturita: 4,
        motivazioneMaturita: "Riesame documentato",
      }).attuali[0],
    ).toMatchObject({ conformita: "non conforme", maturita: 4 });
    expect(
      verifica({
        prova: "accertamento",
        accertamento,
        riscontro: "negativo",
        maturita: 0,
        motivazioneMaturita: "Assenza esplicita",
      }).attuali[0].maturita,
    ).toBe(0);
  });

  it("separa esclusioni, incertezza e scadenze future senza rivalutazioni tacite", () => {
    const registro = (
      ["non applicabile", "incerta", "non dovuta"] as const
    ).map(
      (applicabilita, i): Verifica => ({
        ...esempio,
        N: 0,
        unita: "F-" + i,
        applicabilita,
        riscontro: null,
        termine: applicabilita === "non dovuta" ? "2026-01-05" : null,
      }),
    );
    const r = valuta(schede, registro, oggi);
    expect(r.indicatori[0]).toMatchObject({
      nonApplicabili: 1,
      incerte: 1,
      nonDovute: 1,
      maturate: 0,
      intervallo: null,
      copertura: null,
      attuazione: null,
    });
    expect(r.attuali[0].conformita).toBe("non applicabile");
    expect(r.attuali[2].conformita).toBe("non determinabile");
  });

  it("conserva il seguito, le versioni e i requisiti separati senza doppi conteggi", () => {
    const seguito = {
      data: "2026-02-05",
      fonte: esempio.fonte,
      riscontro: "Riesame completato",
    };
    const aggiornata = {
      ...esempio,
      versione: 2,
      osservata: seguito.data,
      approvata: seguito.data,
      seguito,
    };
    const r = valuta(
      schede,
      [esempio, aggiornata, { ...esempio, requisito: "Chiusura contabile" }],
      oggi,
    );
    expect(r.storico).toMatchObject([{ versione: 1 }]);
    expect(r.attuali).toMatchObject([
      { versione: 2, seguito },
      { versione: 1 },
    ]);
    expect(r.indicatori).toMatchObject([{ maturate: 1 }, { maturate: 1 }]);
    expect(() => valuta(schede, [esempio, esempio], oggi)).toThrow();
    expect(() => valuta(schede, [aggiornata], oggi)).toThrow();
    expect(() => verifica({ seguito })).toThrow();
  });

  it("calcola l’agenda orientativa solo con avvio esplicito, rispettando la fine del mese", () => {
    expect(verifica().attuali[0].agenda).toEqual([]);
    const esito = verifica({ avvioRiesame: esempio.evento }).attuali[0];
    expect(esito.agenda.map((t) => t.data)).toEqual([
      "2025-08-31",
      "2025-09-30",
      "2025-10-30",
      "2025-11-29",
      "2026-02-28",
      "2026-08-31",
    ]);
    expect(esito.termine).toBe(esempio.termine);
  });

  it.each([
    { scheda: "NON-01" },
    { scheda: "AML-03" },
    { scheda: "WHB-01" },
    { revisori: ["R1", "R1"] as [string, string] },
    { competenza: " " },
    { eccezioni: "" },
    { regola: "" },
    { requisito: "" },
    { approvata: "2026-03-21" },
    { osservata: "2025-02-29" },
    { termine: null },
    { termine: "2026-02-01" },
    { applicabilita: "incerta" as const },
    {
      prova: "insufficiente" as const,
      riscontro: null,
      lacuna: "Lacuna",
      criticita: "Organizzazione",
    },
    { riscontro: "negativo" as const },
    { prova: "accertamento" as const, riscontro: "negativo" as const },
    {
      prova: "accertamento" as const,
      riscontro: "negativo" as const,
      accertamento: { ...accertamento, data: "2025-09-10" },
    },
    {
      prova: "accertamento" as const,
      riscontro: "negativo" as const,
      accertamento: { ...accertamento, data: "2026-03-19" },
    },
    { maturita: 5 },
    { maturita: 1 },
    { maturita: 0, motivazioneMaturita: "Manca il documento" },
    { fonte: "http://www.anticorruzione.it/test" },
    { fonte: "javascript:alert(1)" },
    { fonte: "https://www.anticorruzione.it.invalid/x" },
    { fonte: "https://localhost/x" },
    { fonte: "https://user@www.anticorruzione.it/x" },
    { fonte: "https://www.anticorruzione.it/" },
  ])("rifiuta un riscontro non pubblicabile o incompleto %o", (patch) => {
    expect(() => verifica(patch)).toThrow();
  });
});
