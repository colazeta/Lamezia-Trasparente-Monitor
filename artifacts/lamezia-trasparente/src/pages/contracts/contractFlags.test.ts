import { describe, expect, it } from "vitest";
import type { ContractReferences } from "@/lib/contractIndex";
import type { Journeys } from "@/lib/contractJourney";
import { CANCELLED_CIG_NOTE } from "@/lib/contractTender";
import { contractFlags, signalCounts } from "./contractFlags";
import { isSignalFilter, matchesSignal, signalFilterLabel, signalOrder } from "./signalGuide";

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
    const { items, flagged, multiple } = signalCounts(rows, new Set([1, 3]));
    const hits = Object.fromEntries(items.map((i) => [i.code, [i.hits, i.count]]));
    expect(hits).toMatchObject({ offerte: [1, 1], ravvicinati: [1, 1], valore: [0, 0], fonti: [0, 2] });
    expect(flagged).toBe(2);
    expect(multiple).toBe(0);
    expect(signalCounts(rows, new Set()).flagged).toBe(0);
  });

  it("accetta nei collegamenti solo i segnali previsti", () => {
    expect(["tutti", "multipli", "offerte", "limite"].every(isSignalFilter)).toBe(true);
    expect(matchesSignal(["offerte"], "multipli")).toBe(false);
    expect(matchesSignal(["offerte", "termine"], "multipli")).toBe(true);
    expect(matchesSignal(undefined, "tutti")).toBe(false);
    expect(["all", "toString", ""].some(isSignalFilter)).toBe(false);
    expect(signalFilterLabel("all")).toBeUndefined();
  });

  it("assegna ogni regola a un solo gruppo", () => {
    expect(new Set(signalOrder).size).toBe(signalOrder.length);
    expect(signalCounts(rows, new Set()).items.map((i) => i.code)).toEqual(signalOrder);
  });

  it("usa le stesse parole per limite, tempi, modifiche e importi ripetuti", () => {
    const award = { method: null, outcome: "AGGIUDICATA", awardDate: "2026-02-10", events: [] };
    const direct: ContractReferences[string] = {
      ...base,
      procedure: "Affidamento diretto",
      publication: "2026-02-11",
      cpvCode: "79952000-2",
      contractType: "Servizi",
      ordinaryProcurement: true,
      suppliers: [{ name: "ALFA S.R.L.", key: "a", solo: true }],
    };
    const { flags: found } = contractFlags(
      {
        G: { ...award, id: 7, awardAmount: 139963 },
        H: { ...award, id: 8, awardAmount: 838880, awardDate: "2024-01-10" },
        I: { ...award, id: 9, awardAmount: 50000, awardDate: "2026-05-02" },
        L: { ...award, id: 10, awardAmount: 50000, awardDate: "2026-05-20" },
        M: {
          ...award,
          id: 11,
          events: [
            { kinds: ["start"], date: "2026-01-01", source: "ANAC" },
            { kinds: ["signature"], date: "2026-04-01", source: "ANAC" },
            { kinds: ["extension"], date: "2026-09-01", source: "Albo 1", label: "Proroga" },
            { kinds: ["change"], date: "2026-02-01", source: "Comune", context: true },
          ],
        },
        N: { ...award, id: 12, awardAmount: 4.2 },
      },
      {
        G: { ...direct, tenderTotal: 139963, tenderId: "7" },
        H: { ...direct, tenderTotal: 838880, tenderId: "8", publication: "2024-01-11" },
        I: { ...direct, tenderTotal: 50000, tenderId: "9" },
        L: { ...direct, tenderTotal: 50000, tenderId: "10" },
        M: { ...base, publication: "2026-01-01", procedure: "Procedura aperta", deadline: "2026-01-14" },
        N: { ...base, publication: null, tenderId: "12" },
      },
    );
    const of = (id: number) => found.get(id)?.map((flag) => flag.text.replace(/\u00a0/g, " "));
    expect(of(7)).toEqual([
      "Affidamento diretto a 37 € dal limite",
      "Altri 2 affidamenti diretti simili alla stessa impresa entro 12 mesi",
    ]);
    expect(of(8)).toEqual(["Affidamento diretto oltre il limite di 140.000 €"]);
    expect(of(9)).toContain("Stesso importo in un’altra gara");
    expect(of(11)).toEqual([
      "13 giorni per le offerte, secondo ANAC",
      "Contratto prorogato",
      "Avvio 90 giorni prima della firma",
    ]);
    expect(of(12)).toEqual(["Importo insolito: 4,20 €"]);
  });
});
