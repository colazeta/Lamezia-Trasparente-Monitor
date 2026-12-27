import { expect, it } from "vitest";
import type { ContractReference } from "@/lib/contractIndex";
import { contractRoute, routeShares } from "@/lib/contractRoute";
import type { Evidence } from "@/pages/contracts/contractChecks";
import { aboveLimit, limitSteps } from "@/pages/contracts/contractLimits";

const award = (id: number, total: number, change: Partial<Evidence> = {}): Evidence => ({
  id,
  cig: "C" + id,
  title: "Acquisto " + id,
  procedure: "Affidamento diretto",
  day: "2025-03-01",
  type: "Servizi",
  tenderId: "T" + id,
  ordinary: true,
  total,
  ...change,
});
const all = (rows: Evidence[]) => new Set(rows.map(({ id }) => id));

it("groups the procedures by how the company is chosen", () => {
  const route = (method: string, ref = {}) =>
    contractRoute({ method }, ref);
  expect(route("Affidamento diretto")).toBe("diretto");
  expect(route("Affidamento diretto", { frameworkCig: "ABC" })).toBe("accordo");
  expect(
    route("Affidamento diretto in adesione ad accordo quadro/convenzione"),
  ).toBe("accordo");
  expect(route("Affidamento diretto a societa' in house")).toBe("altro");
  expect(route("Procedura negoziata senza previa pubblicazione")).toBe("inviti");
  expect(route("Procedura negoziata per affidamenti sotto soglia")).toBe("inviti");
  expect(route("Procedura negoziata previa pubblicazione")).toBe("gara");
  expect(route("Procedura aperta")).toBe("gara");
  expect(route("Procedura ristretta")).toBe("gara");
  expect(route("Altra procedura a fase unica")).toBe("altro");
  expect(contractRoute({ method: null }, {})).toBeUndefined();
});

const ref = (tender?: number, change = {}): ContractReference => ({
  day: null,
  source: "ANAC",
  tender,
  ...change,
});
const journey = (id: number, method: string, outcome: string | null = null) => ({
  id,
  method,
  outcome,
  events: [],
});

it("compares contracts and value, without cancelled codes", () => {
  const contracts = [1, 2, 3, 4, 5].map((id) => ({ id, cig: "C" + id }));
  const shares = routeShares(
    contracts,
    {
      C1: ref(100.1),
      C2: ref(),
      C3: ref(299.9),
      C4: ref(9000, { cancelled: true }),
      C5: ref(9000),
    },
    {
      C1: journey(1, "Affidamento diretto"),
      C2: journey(2, "Affidamento diretto"),
      C3: journey(3, "Procedura aperta"),
      C4: journey(4, "Affidamento diretto"),
      C5: journey(5, "Procedura aperta", "ANNULLATA"),
    },
  );
  expect(shares).toMatchObject({ count: 3, value: 400, missing: 1 });
  expect(shares.groups.map(({ key, count }) => [key, count])).toEqual([
    ["diretto", 2],
    ["gara", 1],
  ]);
  expect(shares.groups[0].valueShare).toBeCloseTo(0.25, 3);
});

it("puts each tender in a tenth of its own limit", () => {
  const rows = [
    award(1, 13999.99),
    award(2, 14000),
    award(3, 126000),
    award(4, 139999.99),
    award(5, 140000),
    award(6, 134999.99, { type: "Lavori" }),
    award(7, 135000, { type: "Lavori" }),
    // Due lotti della stessa gara, un accordo quadro, un regime diverso e una gara del vecchio Codice.
    award(8, 50000, { tenderId: "lotti" }),
    award(9, 50000, { tenderId: "lotti" }),
    award(10, 130000, { framework: "ABC" }),
    award(11, 130000, { ordinary: false }),
    award(12, 130000, { day: "2023-06-30" }),
  ];
  const steps = limitSteps(rows, all(rows));
  expect(steps.map((step) => step.length)).toEqual([
    1, 1, 0, 1, 0, 0, 0, 0, 1, 3,
  ]);
  expect(steps[9].map(({ id }) => id)).toEqual([4, 3, 7]);
  expect(steps[3][0].lots).toBe(2);
  expect(limitSteps(rows, new Set([9]))[3]).toHaveLength(1);
});

it("tells an unexplained award above the limit from those with a reason", () => {
  const rows = [
    award(1, 200000),
    award(2, 300000, { framework: "ABC", ordinary: false }),
    award(3, 400000, { ordinary: false }),
    award(4, 500000, { procedure: "Affidamento diretto a societa' in house" }),
    award(5, 600000, { cancelled: true }),
    award(6, 700000, { excluded: true }),
    award(7, 800000, { procedure: "Procedura aperta" }),
    award(8, 145000, { type: "Lavori" }),
  ];
  expect(aboveLimit(rows, all(rows)).map(({ id, reason }) => [id, reason])).toEqual([
    [4, "house"],
    [3, "regime"],
    [2, "accordo"],
    [1, undefined],
  ]);
});
