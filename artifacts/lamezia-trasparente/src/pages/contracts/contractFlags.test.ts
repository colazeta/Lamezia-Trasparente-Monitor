import { describe, expect, it } from "vitest";
import type { ContractReferences } from "@/lib/contractIndex";
import type { Journeys } from "@/lib/contractJourney";
import { CANCELLED_CIG_NOTE } from "@/lib/contractTender";
import { contractFlags, signalCounts } from "./contractFlags";
import { isSignalFilter, signalFilterLabel } from "./signalGuide";

const cup = "C86F24000150006";
const journeys: Journeys = {
  A: { id: 1, method: null, outcome: null, cup, events: [] },
  B: { id: 2, method: null, outcome: null, cup, events: [] },
  C: { id: 3, method: null, outcome: "AGGIUDICATA", tenderers: 1, events: [] },
  D: { id: 4, method: null, outcome: "ANNULLATA", events: [] },
  E: { id: 5, method: null, outcome: null, events: [] },
  F: { id: 6, method: null, outcome: null, events: [] },
};
const base = { source: "ANAC", day: null, tender: 100 } as const;
const refs: ContractReferences = {
  A: { ...base, publication: "2026-03-20", procedure: "Affidamento diretto", tenderId: "1" },
  B: { ...base, publication: "2026-03-01", procedure: "Affidamento diretto", tenderId: "2" },
  C: { ...base, publication: "2026-03-01", procedure: "Procedura aperta", tenderId: "3" },
  D: { ...base, publication: null },
  E: { ...base, publication: null, discrepancies: [CANCELLED_CIG_NOTE] },
  F: { ...base, publication: null, discrepancies: ["Gli importi differiscono."] },
};

describe("Segnali per contratto", () => {
  const { rows, flags } = contractFlags(journeys, refs);
  const text = (id: number) => flags.get(id)?.map((flag) => flag.text);

  it("descrive ogni riscontro con parole comuni", () => {
    expect(text(1)).toEqual([
      "Un altro affidamento diretto per lo stesso progetto entro 30 giorni",
    ]);
    expect(flags.get(1)![0].peers.map((row) => row.cig)).toEqual(["B"]);
    expect(text(3)).toEqual(["Una sola offerta in gara"]);
    expect(text(4)).toEqual(["Procedura annullata o revocata"]);
    expect(text(5)).toEqual(["Codice di gara annullato"]);
    expect(text(6)).toEqual(["Le fonti non concordano"]);
  });

  it("conta solo la selezione e confronta con tutto il registro", () => {
    const { items, flagged } = signalCounts(rows, new Set([1, 3]));
    const hits = Object.fromEntries(items.map((i) => [i.code, [i.hits, i.count]]));
    expect(hits).toEqual({ offerte: [1, 1], ravvicinati: [1, 1], valore: [0, 0], fonti: [0, 2] });
    expect(flagged).toBe(2);
    expect(signalCounts(rows, new Set()).flagged).toBe(0);
  });

  it("accetta nei collegamenti solo i segnali previsti", () => {
    expect(["tutti", "offerte", "fonti"].every(isSignalFilter)).toBe(true);
    expect(["all", "toString", ""].some(isSignalFilter)).toBe(false);
    expect(signalFilterLabel("all")).toBeUndefined();
  });
});
