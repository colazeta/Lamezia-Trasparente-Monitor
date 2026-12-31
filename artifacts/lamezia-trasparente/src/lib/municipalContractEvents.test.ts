import { describe, expect, it } from "vitest";
import snapshot from "../../../../data/public/canonical/civic-snapshot.json";
import current from "../../../../data/public/contracts/albo-current/latest.json";
import { municipalContractEvents } from "./municipalContractEvents";
import {
  buildStaticContractsDataset,
  type AlboPublicSnapshot,
} from "./staticContractsDataset";
import { buildJourneys } from "./buildJourneys";
import { buildContractIndex } from "./contractIndex";
import { contractProcess } from "./contractProcess";
import { hasEvidence } from "./contractJourney";
import { JCITYGOV_ALBO_OFFICIAL_URL } from "./jcitygovAlboSnapshot";

const legacy = snapshot.albo as unknown as AlboPublicSnapshot;
const observe = (input: unknown) => {
  const data = buildStaticContractsDataset(
    legacy,
    undefined,
    undefined,
    municipalContractEvents(legacy, input),
  );
  const generatedAt = current.observedAt;
  const obs = buildJourneys(
    data,
    { schemaVersion: "anac-awards.v1", generatedAt, records: [] },
    { schemaVersion: "anac-execution.v1", generatedAt, records: [] },
  );
  return { data, ...buildContractIndex(data, obs), ...obs };
};

describe("municipal acts in the contracts register", () => {
  it("can build the current register even without an ANAC response", () => {
    const { data, news, register, journeys } = observe(current);
    expect(register.albo?.currentItems).toBe(current.records.length);
    expect(new Set(data.contracts.map((c) => c.id)).size).toBe(
      data.contracts.length,
    );
    expect(data.coverage.unionInvariantSatisfied).toBe(true);
    for (const act of current.records) {
      const row = journeys[act.cig]!;
      const ref = row.acts?.find(
        (a) => a.number === act.publicationNumber && a.provider === "jcitygov",
      );
      expect(ref).toMatchObject({
        date: act.actDate,
        published: act.publicationDate,
        expires: act.expiresOn,
        url: JCITYGOV_ALBO_OFFICIAL_URL,
      });
      expect(register.refs[act.cig]?.day).toBe(row.acts?.[0]?.date);
      expect(
        row.events.some(
          (e) =>
            e.source === "Albo " + act.publicationNumber &&
            e.date === act.actDate &&
            e.kinds.includes(act.kind as (typeof e.kinds)[number]),
        ),
      ).toBe(true);
    }
    expect(news.latest).toHaveLength(3);
    expect(
      news.latest.every(
        (r) => !!r.number && register.refs[r.cig]?.day === r.day,
      ),
    ).toBe(true);
  });
  it("does not reuse archived PDFs, assume an award, or turn a SAL liquidation into payment", () => {
    const sample = {
      ...current.records[0],
      publicationNumber: "2026/2740",
      cig: "B123456780",
      kind: "progress",
      direct: false,
    };
    const { journeys, data } = observe({ ...current, records: [sample] });
    const row = journeys[sample.cig]!;
    expect(row.events).toHaveLength(1);
    expect(row.events[0]?.url).toBe(JCITYGOV_ALBO_OFFICIAL_URL);
    expect(hasEvidence(row, "liquidazioni")).toBe(true);
    expect(hasEvidence(row, "sal")).toBe(true);
    expect(hasEvidence(row, "pagamenti")).toBe(false);
    expect(hasEvidence(row, "affidamenti")).toBe(false);
    expect(
      data.storylines[row.id]?.indicators.daysToFirstLiquidazione,
    ).toBeNull();
    const nursery = journeys["9149428AD4"]!;
    expect(hasEvidence(nursery, "proroghe")).toBe(true);
    expect(
      nursery.events.filter(
        (e) => e.date === "2026-08-17" && e.kinds.includes("liquidation"),
      ),
    ).toHaveLength(1);
    expect(nursery.acts?.find((a) => a.number === "2026/2740")?.url).toMatch(
      /\.pdf#page=3$/,
    );
  });
  it("rejects duplicate registrations and unreviewed content before publication", () => {
    const first = current.records[0]!;
    for (const records of [
      [first, first],
      [{ ...first, subject: "Testo non verificato" }],
      [{ ...first, extra: "dato estraneo" }],
    ])
      expect(() =>
        municipalContractEvents(legacy, { ...current, records }),
      ).toThrow();
  });
});

describe("regional project evidence in municipal references", () => {
  const cig = "BD80348ABC";
  const cup = "C82D26000140004";
  const sample = current.records.find((row) => row.cig === cig)!;
  it("binds the exact current act to the PAC project without a PNRR or contract-payment claim", () => {
    const { journeys, data } = observe(current);
    const row = journeys[cig]!;
    expect(sample.publicationNumber).toBe("2026/4370");
    expect(row.cup).toBe(cup);
    expect(row.project).toBeUndefined();
    expect(row.regionalProject?.title).toContain("stazione Carabinieri");
    const contract = data.contracts.find((item) => item.cig === cig)!;
    const { register } = buildContractIndex(data, { journeys, awardsAt: current.observedAt, executionAt: current.observedAt }, undefined, [], new Map([[cig, "Mare e demanio"]]));
    expect(register.refs[cig]?.subject).toBeUndefined();
    const process = contractProcess(contract, row, { ...register.refs[cig]!, subject: "Mare e demanio" });
    expect(process.titleSource).toBe("context");
    expect(process.title).toBe("Atto collegato al progetto · Manutenzione straordinaria stazione Carabinieri · Aeroporto");
    expect(process.category).toBe("altro");
    expect(process.stage).toBe("altro");
    const evidence = row.events.find((event) => event.source === "Regione Calabria · DDG 21881/2026");
    expect(evidence).toMatchObject({
      context: true, kinds: ["programme"], date: "2026-12-11",
      url: "https://www.regione.calabria.it/wp-content/uploads/2026/12/Decreto-21881_2026.pdf",
    });
    expect(evidence?.note).toContain("117.000 €");
    expect(evidence?.note).toContain("Pagamento e conclusione dei lavori non attestati");
    expect(data.contracts.find((contract) => contract.cig === cig)?.amount).toBe(0);
    expect(hasEvidence(row, "pagamenti")).toBe(false);
    expect(hasEvidence(row, "affidamenti")).toBe(false);
  });
  it("does not bind a different registration or a different observation date", () => {
    for (const patch of [
      { publicationNumber: "2026/4371" },
      { actDate: "2026-12-30" },
      { expiresOn: "2027-01-16" },
    ]) {
      const row = observe({ ...current, records: [{ ...sample, ...patch }] }).journeys[cig]!;
      expect(row.cup).toBeUndefined();
      expect(row.events.some((event) => event.source === "Regione Calabria · DDG 21881/2026")).toBe(false);
    }
  });
});
