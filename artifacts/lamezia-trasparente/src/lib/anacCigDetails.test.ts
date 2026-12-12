import { describe, it, expect } from "vitest";
import {
  readCigDetail,
  cigEndpoint,
  cigDetailsSchema,
  usableCpv,
} from "./anacCigDetails";
import { buildJourneys } from "./buildJourneys";
import { buildContractIndex } from "./contractIndex";
import { contractProcess } from "./contractProcess";
import { tenderFacts } from "./contractTender";
import { hasEvidence, isCancelled } from "./contractJourney";
import type { StaticContractsDataset } from "./staticContractsDataset";

const acquiredAt = "2026-12-12T14:00:00.000Z";
const cig = "B123456789",
  other = "B123456780";
const sa = "00301390795";
const bando = {
  CIG: cig,
  NUMERO_GARA: "0012345",
  N_LOTTI_COMPONENTI: "2",
  OGGETTO_PRINCIPALE_CONTRATTO: "Servizi".toUpperCase(),
  IMPORTO_LOTTO: 2500,
  DATA_SCADENZA_OFFERTA: "2026-05-04",
  CUP: [{ CUP: "C87B20000610001" }],
  CPV: [
    { COD_CPV: "39160000-1", FLAG_PREVALENTE: 0 },
    { COD_CPV: "99999999", FLAG_PREVALENTE: 0 },
    {
      COD_CPV: "45240000-1",
      FLAG_PREVALENTE: 1,
      DESCRIZIONE_CPV: "OPERE IDRAULICHE",
    },
  ],
  TIPO_SCELTA_CONTRAENTE: "PROCEDURA APERTA",
  OGGETTO_LOTTO: "not-for-publication",
};
const payload = {
  codice_risposta: "NOKSN",
  stazione_appaltante: { CF_AMMINISTRAZIONE_APPALTANTE: sa },
  incaricati: [{ cognome: "not-for-publication" }],
  pubblicazioni: {
    DATA_CREAZIONE: "2025-03-31",
    DATA_LETTERA_INVITO: "2026-04-04",
    DATA_PUBBLICAZIONE: "2026-04-01",
    LINK_SITO_COMMITTENTE: "https://other.invalid/arbitrary",
  },
  bando,
};
const read = (data: unknown) => readCigDetail(cig, data, acquiredAt);
const data = {
  contracts: [
    { id: 1, cig, title: "Opere idrauliche" },
    { id: 2, cig: other, title: "Altro lotto" },
  ],
  authorityDiscovery: { records: [], completedPeriods: [] },
  procurementEvents: [],
  contractEntities: [],
  reconciliation: { overlapCigs: [] },
} as unknown as StaticContractsDataset;
const details = cigDetailsSchema.parse({
  source: cigEndpoint,
  records: [read(payload)],
});
const observe = (input = data) =>
  buildJourneys(
    input,
    { schemaVersion: "anac-awards.v1", generatedAt: acquiredAt, records: [] },
    {
      schemaVersion: "anac-execution.v1",
      generatedAt: acquiredAt,
      records: [],
    },
    details,
  );

describe("verified individual CIG profiles", () => {
  it("selects only the flagged primary CPV and drops personal, arbitrary and placeholder fields", () => {
    const r = read(payload);
    expect(r).toMatchObject({
      primary: { code: "45240000-1" },
      secondary: [{ code: "39160000-1" }],
      contractType: "Servizi",
      lotCount: 2,
      tenderId: "0012345",
    });
    expect(JSON.stringify(r)).not.toMatch(
      /not-for-publication|99999999|other.invalid/,
    );
    expect(usableCpv("00000000-0")).toBeUndefined();
    expect(
      read({
        ...payload,
        bando: { ...bando, CPV: [bando.CPV[2], bando.CPV[2]] },
      })?.primary,
    ).toBeUndefined();
    expect(
      cigDetailsSchema.safeParse({ ...details, records: [r, r] }).success,
    ).toBe(false);
    expect(
      cigDetailsSchema.safeParse({
        ...details,
        records: [{ ...r, incaricati: [] }],
      }).success,
    ).toBe(false);
  });
  it("requires a matching code and a verified local mandate", () => {
    const outside = {
      ...payload,
      stazione_appaltante: { CF_AMMINISTRAZIONE_APPALTANTE: "80000100802" },
    };
    expect(read(outside)).toBeNull();
    expect(
      read({ ...outside, bando: { ...bando, CF_SA_DELEGANTE: sa } })?.delegated,
    ).toBe(true);
    expect(read({ ...payload, codice_risposta: "NOKCN" })).toBeNull();
    expect(read({ ...payload, bando: { CIG: other } })).toBeNull();
    expect(
      read({
        ...payload,
        bando: { CIG: cig },
        pubblicazioni: { DATA_CREAZIONE: "2026-02-31" },
      }),
    ).toBeNull();
    const cal = { ...outside, bando: { ...bando, CIG: "9476260921" } };
    expect(readCigDetail("9476260921", cal, acquiredAt)?.delegated).toBe(true);
    expect(
      readCigDetail(
        "9476260921",
        { ...cal, bando: { ...cal.bando, CUP: [] } },
        acquiredAt,
      ),
    ).toBeNull();
  });
  it("enriches an Albo-only contract by CIG, without transferring events to other lots", () => {
    const observation = observe(),
      row = observation.journeys[cig];
    const { register } = buildContractIndex(data, observation, details);
    expect(register.cpvCount).toBe(1);
    const ref = register.refs[cig];
    expect(ref).toMatchObject({
      tender: 2500,
      cpvCode: "45240000-1",
      contractType: "Servizi",
      tenderId: "0012345",
    });
    expect(row.events.map((e) => e.kinds[0])).toEqual([
      "creation",
      "publication",
      "invitation",
    ]);
    expect(hasEvidence(row, "decisioni")).toBe(false);
    expect(hasEvidence(row, "inviti")).toBe(true);
    expect(row.deadline).toBe("2026-05-04");
    expect(row.awardAmount).toBeUndefined();
    expect(contractProcess(data.contracts[0], row, ref)).toMatchObject({
      type: "servizi",
      stage: "procedura",
      lastDay: "2026-04-04",
    });
    expect(observation.journeys[other].events).toEqual([]);
    expect(register.refs[other].tenderId).toBeUndefined();
  });
  it("keeps the status of the CIG distinct from the result of the procedure", () => {
    const fact = tenderFacts(undefined, {
      ...details.records[0],
      outcome: "AGGIUDICATA",
      cancelled: true,
    });
    expect(fact.outcome).toBe("AGGIUDICATA");
    expect(fact.ref.discrepancies?.join(" ")).toContain("annullato");
  });
  it("does not export an award from an adjacent lot or invent the date of the decision", () => {
    const rows = observe({
      ...data,
      contracts: ["9476260921", "BD04E69A2A"].map((cig, id) => ({
        ...data.contracts[0],
        id,
        cig,
      })),
    }).journeys;
    expect(isCancelled(rows.BD04E69A2A)).toBe(true);
    expect(rows.BD04E69A2A.events.some((e) => e.kinds.includes("award"))).toBe(
      false,
    );
    expect(
      rows["9476260921"].events.find((e) => e.kinds.includes("decision"))?.date,
    ).toBeNull();
    expect(hasEvidence(rows["9476260921"], "offerte")).toBe(true);
  });
});
