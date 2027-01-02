import { describe, expect, it } from "vitest";
import type { Contract } from "@workspace/api-client-react";
import { alboSubjects, type ContractReference } from "./contractIndex";
import type { Journey, JourneyEvent } from "./contractJourney";
import { buildJourneys } from "./buildJourneys";
import type { StaticContractsDataset } from "./staticContractsDataset";
import { awardTotals, contractProcess, procedureName } from "./contractProcess";

const contract: Contract = {
  id: 1,
  title: "Lotto 1",
  description: "",
  supplier: "",
  amount: 130000,
  procedureType: "Non determinabile",
  status: "",
  awardDate: "2025-01-03",
};

const ref: ContractReference = {
  source: "Albo e ANAC",
  tender: 120000,
  day: null,
  publication: null,
};

function journey(fields: Partial<Journey> = {}): Journey {
  return {
    id: contract.id,
    events: [],
    method: null,
    outcome: null,
    ...fields,
  };
}

describe("Ambito e tipo di contratto", () => {
  it.each([
    ["45214100-1", "lavori"],
    ["39160000", "forniture"],
    ["80110000-8", "servizi"],
  ])("separa la finalità scolastica dal tipo CPV %s", (cpvCode, type) => {
    const row = contractProcess(contract, null, { ...ref, cpvCode });
    expect(row).toMatchObject({ category: "scuola", type });
  });

  it("usa una descrizione CPV senza dedurre il tipo dal solo ambito", () => {
    const row = contractProcess(contract, null, {
      ...ref,
      cpvDescription: "Servizi di assistenza sociale",
    });
    expect(row).toMatchObject({ category: "sociale", type: "altro" });
  });

  it("privilegia il CPV per il tipo e l'oggetto per l'ambito", () => {
    const row = contractProcess(
      contract,
      journey({
        headline: "Progettazione dei lavori di adeguamento della scuola",
      }),
      { ...ref, cpvCode: "71300000-1" },
    );
    expect(row).toMatchObject({ category: "scuola", type: "servizi" });
  });

  it.each([
    ["Gestione dei nidi comunali", "servizi"],
    ["Servizi per gli istituti scolastici", "servizi"],
    ["Fornitura di libri", "forniture"],
    ["Lavori di riqualificazione", "lavori"],
    ["Progettazione e lavori", "altro"],
    ["Determina comunale", "altro"],
  ])(
    "con CPV assente o inutilizzabile distingue solo oggetti espliciti • %s",
    (title, type) => {
      expect(contractProcess({ ...contract, title }, null).type).toBe(type);
      expect(
        contractProcess({ ...contract, title }, null, {
          ...ref,
          cpvCode: "99999999",
        }).type,
      ).toBe(type);
    },
  );
});

describe("Oggetto e procedura", () => {
  it("mantiene un oggetto comunale specifico e completa quelli generici", () => {
    const anacTitle = "Lavori di adeguamento della scuola";
    const headline = "Scuola media · Adeguamento sismico";
    expect(
      contractProcess(contract, journey({ headline, anacTitle })).title,
    ).toBe(headline);
    for (const text of [
      "Determina comunale",
      "Servizi",
      "Fornitura",
      anacTitle + " (ANAC)",
    ]) {
      expect(
        contractProcess(contract, journey({ headline: text, anacTitle })).title,
      ).toBe(anacTitle);
    }
  });

  it.each([
    ["Servizi", "SERVIZI INFORMATICI", "Servizi informatici", "cpv"],
    ["6551376 - lotto 7", "SERVIZI DI INGEGNERIA", "Servizi di ingegneria · lotto 7", "cpv"],
    ["Servizi", null, "Servizi, oggetto da leggere nell’atto", null],
    ["Determina comunale", null, "Oggetto da leggere nell’atto", null],
    ["Asilo nido", "LAVORI DI RISTRUTTURAZIONE", "Asilo nido", "oggetto"],
    [
      "Food academy. CUP: C85H22003140002.cucine industriali",
      null,
      "Food academy · cucine industriali",
      "oggetto",
    ],
  ])(
    "rende leggibile un oggetto generico senza inventarlo • %s",
    (headline, cpvDescription, title, titleSource) => {
      expect(
        contractProcess(contract, journey({ headline }), { ...ref, cpvDescription }),
      ).toMatchObject({ title, titleSource });
    },
  );

  it("usa l’argomento dell’Albo solo se nessuna fonte dice che cosa si compra", () => {
    const albo = { ...ref, cpvDescription: null, subject: "Eventi di Natale" };
    expect(contractProcess(contract, journey({ headline: "Servizi" }), albo)).toMatchObject({
      title: "Eventi di Natale",
      titleSource: "albo",
    });
    expect(
      contractProcess(contract, journey({ headline: "Asilo nido" }), albo).title,
    ).toBe("Asilo nido");
    expect(
      contractProcess(contract, journey({ headline: "Servizi" }), { ...albo, cpvDescription: "SERVIZI INFORMATICI" }).title,
    ).toBe("Servizi informatici");
  });

  it("lascia senza argomento un CIG con atti discordi", () => {
    const topics = [{ id: "natale", nome: "Eventi di Natale" }, { id: "fiere", nome: "Fiere e mercati" }];
    const found = alboSubjects(
      [
        { cig: "A", topic: "natale" },
        { cig: "A", topic: "natale" },
        { cig: "B", topic: "natale" },
        { cig: "B", topic: "fiere" },
        { cig: "C" },
        { topic: "fiere" },
      ],
      topics,
    );
    expect([...found]).toEqual([["A", "Eventi di Natale"]]);
  });

  it("mostra lo stesso processo a prescindere dall'archivio di provenienza", () => {
    const from = (source: string) =>
      contractProcess(
        contract,
        journey({
          events: [{ source, kinds: ["award"], date: "2026-03-15" }],
        }),
      );
    expect(from("Albo 12")).toEqual(from("ANAC · Aggiudicazioni"));
  });

  it("usa il metodo dichiarato nell'atto prima degli altri valori disponibili", () => {
    const localMethod = "Albo · Affidamento diretto dichiarato nell’atto";
    const method = "ANAC: Procedura aperta";
    const base = {
      ...contract,
      procedureType: "Procedura negoziata dichiarata nell'atto",
    };
    expect(contractProcess(base, journey({ localMethod, method })).method).toBe(
      "Affidamento diretto",
    );
    expect(
      contractProcess(base, journey({ localMethod: "Non indicata", method }))
        .method,
    ).toBe("Procedura aperta");
    expect(contractProcess(base, null).method).toBe("Procedura negoziata");
    expect(procedureName("ANAC · Non disponibile")).toBeNull();
    expect(contractProcess(contract, null).method).toBeNull();
  });
});

describe("Fase più avanzata e ultimo evento documentato", () => {
  it.each([
    ["B63A87D3EA", "2026-12-04", "Pubblicato avviso ai creditori", "chiusura"],
    ["A0187A63A4", "2026-12-04", "Pubblicato avviso ai creditori", "chiusura"],
    [
      "A01D5289C5",
      "2026-12-07",
      "Pubblicato avviso di fine parziale",
      "esecuzione",
    ],
  ])(
    "conserva la data dell’avviso senza attribuirla ai lavori di %s",
    (cig, lastDay, lastLabel, stage) => {
      const data = {
        contracts: [{ ...contract, cig }],
        procurementEvents: [],
        authorityDiscovery: { records: [] },
      } as unknown as StaticContractsDataset;
      const generatedAt = "2026-12-12T08:00:00Z";
      const { journeys } = buildJourneys(
        data,
        { schemaVersion: "anac-awards.v1", generatedAt, records: [] },
        {
          schemaVersion: "anac-execution.v1",
          generatedAt,
          records: [],
          withheldCigs: [],
        },
      );
      expect(
        contractProcess({ ...contract, cig }, journeys[cig]),
      ).toMatchObject({ lastDay, lastLabel, stage });
    },
  );

  it("separa la regolare esecuzione dalla liquidazione successiva", () => {
    const events: JourneyEvent[] = [
      {
        source: "Albo 21",
        kinds: ["progress", "liquidation"],
        date: "2026-08-18T12:00:00Z",
      },
      {
        source: "ANAC · Esecuzione",
        kinds: ["regularExecution"],
        date: "2026-07-06",
      },
      { source: "Albo 19", kinds: ["change"], date: "2026-08-13" },
    ];
    for (const sequence of [events, [...events].reverse()]) {
      expect(
        contractProcess(contract, journey({ events: sequence })),
      ).toMatchObject({
        stage: "chiusura",
        lastLabel: "Liquidazione",
        lastDay: "2026-08-18",
      });
    }
  });

  it("a parità di data dà priorità alla stipula sulla pubblicazione e sull'esito", () => {
    const events: JourneyEvent[] = [
      { source: "Albo 2", kinds: ["signature"], date: "2026-08-12" },
      {
        source: "ANAC · CIG",
        kinds: ["publication", "outcome"],
        date: "2026-08-12",
      },
    ];
    expect(contractProcess(contract, journey({ events }))).toMatchObject({
      stage: "stipula",
      lastLabel: "Stipula",
    });
  });

  it("un'ultimazione parziale appartiene ancora all'esecuzione", () => {
    const events: JourneyEvent[] = [
      { source: "Albo 3", kinds: ["partial"], date: "2026-12-07" },
    ];
    expect(contractProcess(contract, journey({ events }))).toMatchObject({
      stage: "esecuzione",
      lastLabel: "Fine parziale",
    });
  });

  it("non attribuisce al CIG fasi o date del solo progetto CUP", () => {
    const cup = "CUP di progetto";
    const context: JourneyEvent = {
      source: "Comune",
      kinds: ["completion"],
      date: "2026-12-04",
      context: true,
    };
    const decision: JourneyEvent = {
      source: "Albo 1",
      kinds: ["decision"],
      date: "2025-11-02",
    };
    expect(
      contractProcess(contract, journey({ cup, events: [context, decision] })),
    ).toMatchObject({
      stage: "procedura",
      lastDay: "2025-11-02",
      lastLabel: "Decisione di contrarre",
    });
    expect(
      contractProcess(contract, journey({ cup, events: [context] })),
    ).toMatchObject({
      stage: "altro",
      lastDay: null,
      lastLabel: "Data non disponibile",
    });
  });

  it("distingue un esito positivo senza data da una procedura interrotta", () => {
    expect(
      contractProcess(contract, journey({ outcome: "AGGIUDICATA" })),
    ).toMatchObject({
      stage: "affidamento",
      lastDay: null,
    });
    expect(
      contractProcess(
        contract,
        journey({
          outcome: "NON AGGIUDICATA",
          events: [
            { source: "Albo 1", kinds: ["selection"], date: "2025-11-02" },
          ],
        }),
      ).stage,
    ).toBe("interrotta");
  });

  it("in assenza di eventi datati usa la pubblicazione disponibile", () => {
    const day = "2026-01-30";
    expect(
      contractProcess(contract, journey(), { ...ref, day, publication: day }),
    ).toMatchObject({
      lastDay: day,
      lastLabel: "Pubblicazione",
    });
  });
});

describe("Valori di aggiudicazione", () => {
  it("somma ai centesimi i soli importi aggiudicati, senza sostituire lotti o importi generici", () => {
    const rows = [0.1, 0.2, undefined, -1, 0].map((awardAmount) =>
      contractProcess(contract, journey({ awardAmount }), ref),
    );
    expect(rows[2].awardAmount).toBeUndefined();
    expect(awardTotals(rows)).toEqual({ known: 2, amount: 0.3 });
  });

  it("non presenta come zero un totale privo di importi positivi e finiti", () => {
    expect(
      awardTotals([
        {},
        { awardAmount: 0 },
        { awardAmount: -10 },
        { awardAmount: NaN },
        { awardAmount: Infinity },
      ]),
    ).toEqual({ known: 0, amount: null });
  });
});

it("uses a reviewed regional project as context only, ahead of a coarse Albo topic", () => {
  const local = { ...contract, title: "Determina comunale", description: "" };
  const regionalProject = { cup: "C82D26000140004", title: "Manutenzione stazione Carabinieri · Aeroporto" };
  const context = journey({ headline: "Determina comunale", regionalProject });
  const result = contractProcess(local, context, { ...ref, subject: "Mare e demanio" });
  expect(result).toMatchObject({
    title: "Atto collegato al progetto · Manutenzione stazione Carabinieri · Aeroporto",
    titleSource: "context", category: "altro", type: "altro", stage: "altro",
  });
  expect(contractProcess(local, { ...context, anacTitle: "Fornitura di libri" }, ref).title).toBe("Fornitura di libri");
  expect(contractProcess(local, context, { ...ref, cpvDescription: "Servizi di assistenza sociale" }).titleSource).toBe("cpv");
  expect(contractProcess({ ...local, title: "Fornitura di libri" }, { ...context, headline: "Fornitura di libri" }, ref).titleSource).toBe("oggetto");
});
