import { describe, expect, it } from "vitest";
import { buildJourneys, repeatedTenderAwards } from "./buildJourneys";
import { eventInPhase, hasEvidence, hasStep } from "./contractJourney";
import type { StaticContractsDataset } from "./staticContractsDataset";

type Award = Parameters<typeof buildJourneys>[1]["records"][number];
type Fact = Parameters<typeof buildJourneys>[2]["records"][number];
const cig = "B123456789";
const other = "B123456780";
const generatedAt = "2026-12-12T08:00:00Z";
const archive = (name: string) =>
  `https://dati.anticorruzione.it/opendata/download/dataset/${name}/filesystem/${name}_csv.zip`;

const award: Award = {
  cig,
  outcome: "AGGIUDICATA",
  awardDate: "2026-02-10",
  awardAmount: 975.25,
  numberOfTenderers: 3,
  awardCriterion: "MINOR PREZZO",
  sourceArchiveUrl: archive("aggiudicazioni"),
};
const start: Fact = {
  cig,
  kind: "start",
  date: "2026-03-01",
  sourceArchiveUrl: archive("avvio-contratto"),
};

function observe({
  outcome = null,
  awards = [],
  execution = [],
  withheldCigs = [],
  contracts = [{ id: 1, cig }],
  acts = [],
}: {
  outcome?: string | null;
  awards?: Award[];
  execution?: Fact[];
  withheldCigs?: string[];
  contracts?: { id: number; cig: string; cup?: string }[];
  acts?: Partial<StaticContractsDataset["procurementEvents"][number]>[];
} = {}) {
  const data = {
    contracts,
    procurementEvents: acts,
    authorityDiscovery: {
      records: [
        {
          cig,
          outcome,
          outcomeDate: outcome ? "2026-02-15" : null,
          tenderAmount: 1200,
          publicationDate: "2026-01-03",
          procedureType: "PROCEDURA APERTA",
          sourceArchiveUrl: archive("cig"),
        },
      ],
    },
  } as StaticContractsDataset;
  return buildJourneys(
    data,
    { schemaVersion: "anac-awards.v1", generatedAt, records: awards },
    {
      schemaVersion: "anac-execution.v1",
      generatedAt,
      records: execution,
      withheldCigs,
    },
  ).journeys;
}

describe("contract evidence by CIG", () => {
  it("shows Nike SAL 1 as a recorded liquidation, not as payment", () => {
    const works = "B63A87D3EA";
    const otherLot = "B4A8CE6CE1";
    const rows = observe({ contracts: [
      { id: 1, cig: works, cup: "C86F24000150006" },
      { id: 2, cig: otherLot, cup: "C86F24000150006" },
    ] });
    const sal1 = rows[works]?.events.filter((event) => event.date === "2026-05-19");
    expect(sal1).toEqual([expect.objectContaining({
      kinds: ["progress", "liquidation"],
      source: "Comune · R.G. 747/2026 · pag. 6",
      label: expect.stringMatching(/SAL 1.*117.580,10.*IVA/),
      url: expect.stringMatching(/18-05-2026\.pdf#page=6$/),
    })]);
    expect(hasStep(rows[works], "payment")).toBe(false);
    expect(rows[otherLot]?.events.some((event) => event.source.includes("747/2026"))).toBe(false);
  });

  it("shows a verified closing notice without inventing validation or payment events", () => {
    const works = "B63A87D3EA";
    const rows = observe({ contracts: [{ id: 1, cig: works, cup: "C86F24000150006" }] });
    const row = rows[works];
    expect(row.events.filter((event) => eventInPhase(event, "chiusura"))).toEqual([
      expect.objectContaining({
        kinds: ["completion"],
        date: "2026-12-04",
        note: expect.stringContaining("data di pubblicazione"),
      }),
    ]);
    expect(hasStep(row, "inspection")).toBe(false);
    expect(hasStep(row, "regularExecution")).toBe(false);
    expect(hasStep(row, "payment")).toBe(false);
  });

  it("keeps an outcome notice distinct from the award date and amount", () => {
    const row = observe({ outcome: "AGGIUDICATA" })[cig];
    expect(hasEvidence(row, "aggiudicata")).toBe(true);
    expect(hasStep(row, "award")).toBe(false);
    expect(row.awardAmount).toBeUndefined();
    expect(row.events.at(-1)).toMatchObject({
      kinds: ["outcome"],
      date: "2026-02-15",
    });
  });

  it("joins only this CIG and orders award, notification and performance independently", () => {
    const rows = observe({
      outcome: "AGGIUDICATA",
      awards: [award],
      contracts: [
        { id: 1, cig },
        { id: 2, cig: other },
      ],
      execution: [start, { ...start, cig: other, kind: "inspection" }],
    });
    expect(rows[cig]).toMatchObject({ awardAmount: 975.25, tenderers: 3 });
    expect(rows[cig].events.map((e) => [e.kinds[0], e.date])).toEqual([
      ["publication", "2026-01-03"],
      ["award", "2026-02-10"],
      ["outcome", "2026-02-15"],
      ["start", "2026-03-01"],
    ]);
    expect(rows[cig].events[1].archive).toBe(award.sourceArchiveUrl);
    expect(rows[other].events.map((e) => e.kinds)).toEqual([["inspection"]]);
    expect(rows[other].awardAmount).toBeUndefined();
  });

  it.each([null, 0, -1, Number.NaN])(
    "never substitutes the lot for the award value %s",
    (value) => {
      const row = observe({
        awards: [{ ...award, awardAmount: value, numberOfTenderers: value }],
      })[cig];
      expect(row.awardAmount).toBeUndefined();
      expect(row.tenderers).toBeUndefined();
      expect(hasStep(row, "award")).toBe(true);
    },
  );

  it("holds back monetary and execution claims for inconsistent outcomes", () => {
    const row = observe({
      outcome: "REVOCATA",
      awards: [award],
      execution: [start],
    })[cig];
    expect(row).toMatchObject({ withheld: true, outcome: null });
    expect(row.awardAmount).toBeUndefined();
    expect(hasStep(row, "award")).toBe(false);
    expect(hasStep(row, "start")).toBe(false);
  });

  it("does not promote amount or date on a revoked record to an award", () => {
    const row = observe({
      awards: [{ ...award, outcome: "ANNULLATA" }],
      execution: [start],
    })[cig];
    expect(hasEvidence(row, "interrotta")).toBe(true);
    expect(row.awardAmount).toBeUndefined();
    expect(hasStep(row, "award")).toBe(false);
    expect(hasStep(row, "start")).toBe(false);
  });

  it("omits a premature start but retains a prior design and valid later events", () => {
    const early = { ...start, date: "2026-01-15" };
    const row = observe({
      awards: [award],
      execution: [early, { ...early, kind: "design" }, start],
    })[cig];
    expect(row.withheld).toBe(true);
    expect(hasStep(row, "design")).toBe(true);
    expect(
      row.events.filter((e) => e.kinds.includes("start")).map((e) => e.date),
    ).toEqual([start.date]);
    expect(observe({ withheldCigs: [cig] })[cig].withheld).toBe(true);
  });

  it("does not infer a payment from an Albo liquidation or a SAL from a shared act", () => {
    const act = {
      date: "2026-07-01",
      title: "Atto",
      contractIds: [1],
      contractIdentityCigs: [cig],
      taxonomyStatus: "classified" as const,
      administrativeActions: ["liquidazione" as const],
    };
    const row = observe({
      acts: [
        act,
        {
          ...act,
          contractIdentityCigs: [cig, other],
          administrativeActions: ["sal"],
        },
        { ...act, contractIds: [2], administrativeActions: ["sal"] },
      ],
    })[cig];
    expect(hasStep(row, "liquidation")).toBe(true);
    expect(hasStep(row, "payment")).toBe(false);
    expect(hasStep(row, "progress")).toBe(false);
  });

  it("shares project context by CUP but restricts the partial notice to its CIG", () => {
    const cup = "C84E21000290001";
    const rows = observe({
      contracts: [
        { id: 1, cig: "A01D5289C5", cup },
        { id: 2, cig: other, cup },
      ],
    });
    expect(rows[other].project?.cup).toBe(cup);
    expect(hasStep(rows.A01D5289C5, "partial")).toBe(true);
    expect(hasStep(rows.A01D5289C5, "completion")).toBe(false);
    expect(hasStep(rows[other], "partial")).toBe(false);
    expect(
      observe({
        contracts: [{ id: 1, cig: "A01D5289C5", cup: "C86F24000150006" }],
      }).A01D5289C5.project,
    ).toBeUndefined();
  });

  it("fails closed on duplicate awards, invalid dates and foreign archives", () => {
    expect(() => observe({ awards: [award, award] })).toThrow();
    expect(() =>
      observe({ execution: [{ ...start, date: "2026-02-29" }] }),
    ).toThrow();
    expect(() =>
      observe({
        awards: [{ ...award, sourceArchiveUrl: "https://example.org/a.zip" }],
      }),
    ).toThrow();
  });
});

describe("Importi ripetuti sui lotti di una gara", () => {
  const lots = [
    { cig: "A", tenderId: "G1", lotCount: 2, tender: 20000.1 },
    { cig: "B", tenderId: "G1", lotCount: 2, tender: 40000.2 },
  ];
  const awards = (a: number | null, b: number | null) =>
    new Map([
      ["A", { awardAmount: a }],
      ["B", { awardAmount: b }],
    ]);

  it("riconosce il totale di gara riportato su ogni lotto", () => {
    const total = { total: 60000.3, lots: 2 };
    expect([...repeatedTenderAwards(awards(60000.3, 60000.3), lots)]).toEqual([
      ["A", total],
      ["B", total],
    ]);
  });

  it("lascia intatti gli importi propri dei lotti e le gare incomplete", () => {
    expect(repeatedTenderAwards(awards(20000.1, 40000.2), lots).size).toBe(0);
    expect(repeatedTenderAwards(awards(50000, 50000), lots).size).toBe(0);
    expect(repeatedTenderAwards(awards(60000.3, null), lots).size).toBe(0);
    expect(repeatedTenderAwards(awards(60000.3, 60000.3), lots.slice(1)).size).toBe(0);
    expect(
      repeatedTenderAwards(
        awards(60000.3, 60000.3),
        lots.map((lot) => ({ ...lot, lotCount: 3 })),
      ).size,
    ).toBe(0);
  });
});
