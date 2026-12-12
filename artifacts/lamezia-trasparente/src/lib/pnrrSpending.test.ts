import { describe, expect, it } from "vitest";
import { LAMEZIA_PNRR_STATIC_VIEW } from "@/data/lameziaPnrr";
import { contractProjectContext } from "./contractProjectContext";
import type { Journey } from "./contractJourney";
import { buildPnrrEvidenceTimeline } from "./pnrrEvidenceTimeline";
import {
  linkPnrrSpending,
  pnrrByMission,
  pnrrLiquidations,
  summarisePnrr,
} from "./pnrrSpending";

const source = {
  key: "a",
  cup: "C81C22001090006",
  mission: "M1",
  importoFinanziato: 120.45,
};
const projectB = {
  key: "b",
  cup: "C88C22000350006",
  mission: "M5",
  importoFinanziato: null,
};
const contract: Journey = {
  id: 12,
  method: null,
  cup: source.cup,
  outcome: "AGGIUDICATA",
  awardAmount: 55.33,
  events: [
    { kinds: ["liquidation"], date: "2025-01-03", source: "Comune" },
    { kinds: ["liquidation"], date: "2025-01-10", source: "Comune" },
  ],
};
describe("Project and procurement accounts", () => {
  it("counts each CIG once and separates awards from tenders, events and project amounts", () => {
    const projects = [source, projectB];
    const index = linkPnrrSpending(
      projects,
      {
        A111111111: contract,
        B111111111: {
          ...contract,
          id: 13,
          awardAmount: undefined,
          events: [{ ...contract.events[0], context: true }],
        },
        C111111111: { ...contract, id: 14, awardAmount: 0, events: [] },
      },
      {
        B111111111: {
          source: "ANAC",
          day: null,
          publication: null,
          tender: 80000,
        },
      },
    );
    expect(summarisePnrr(projects, index)).toMatchObject({
      count: 2,
      known: 1,
      amount: 120.45,
      linked: 1,
      cigs: 3,
      awards: { known: 1, amount: 55.33 },
      withLiquidation: 1,
    });
    expect(pnrrByMission(projects, index)).toMatchObject([
      { mission: "M1", amount: 120.45, awards: { amount: 55.33 } },
      { mission: "M5", amount: null, awards: { amount: null } },
    ]);
  });
  it("never resolves an ambiguous, partial or conflicting CUP by filtering", () => {
    const duplicate = { ...source, key: "duplicate" };
    const index = linkPnrrSpending(
      [source, duplicate, projectB],
      {
        A111111111: contract,
        B111111111: { ...contract, cup: projectB.cup.slice(0, -1) },
        C111111111: { ...contract, cup: projectB.cup },
      },
      {
        C111111111: {
          source: "ANAC",
          day: null,
          publication: null,
          tender: null,
          discrepancies: ["CUP diverso"],
        },
      },
    );
    expect(index.get("a")?.status).toBe("unmatched");
    expect(summarisePnrr([source, projectB], index).cigs).toBe(0);
  });
  it("keeps a genuine project zero distinct from missing amounts and missing registers", () => {
    const projects = [{ ...source, importoFinanziato: 0 }];
    const index = linkPnrrSpending(projects);
    expect(index.get("a")?.status).toBe("unavailable");
    expect(summarisePnrr(projects, index)).toMatchObject({
      known: 1,
      amount: 0,
      awards: { amount: null },
    });
    expect(linkPnrrSpending(projects, {}).get("a")?.status).toBe("available");
  });
  it.each(pnrrLiquidations)(
    "retains the exact amount, date and source of $cup",
    (act) => {
      const project = LAMEZIA_PNRR_STATIC_VIEW.projects.find(
        (item) => item.cup === act.cup,
      )!;
      const displayed = act.amount.toLocaleString("it-IT", {
        minimumFractionDigits: 2,
      });
      const event = buildPnrrEvidenceTimeline(project).events.find(
        (e) => e.href === act.url && e.date === act.date,
      );
      const municipal = contractProjectContext(
        "B63A87D3EA",
        act.cup,
      )?.events.find((e) => e.url === act.url && e.date === act.date);
      expect(event?.description ?? municipal?.label).toContain(displayed);
    },
  );
});
