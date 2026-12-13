import { it, expect, afterEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { distributionItems, histogram } from "@/lib/contractDistribution";
import type { ContractReference } from "@/lib/contractIndex";
import { ContractDistribution } from "@/pages/contracts/ContractDistribution";
afterEach(() => window.history.replaceState({}, "", "/contratti"));
const lot: ContractReference = {
  day: null,
  source: "ANAC",
  publication: "2026-02-01",
  contractType: "Servizi",
  cpvCode: "71300000-1",
  tenderId: "321",
  tenderTotal: 216000,
  ordinaryProcurement: true,
  tender: 14000,
  lotCount: 1,
};
const contracts = [{ id: 1, cig: "A" }];
const row = {
  id: 1,
  method: null,
  outcome: null,
  awardAmount: 13000,
  events: [],
};
const journeys = { A: row, B: { ...row, id: 2 } };
function reference(change: Partial<ContractReference>) {
  return distributionItems(
    contracts,
    { A: { ...lot, ...change } },
    journeys,
    "eu",
  )[0]?.threshold;
}
it("uses the publication period and verified type, with separate annex services", () => {
  expect(reference({})).toBe(216000);
  expect(reference({ publication: "2025-12-11" })).toBe(221000);
  expect(reference({ contractType: "Lavori", cpvCode: "45100000" })).toBe(
    5404000,
  );
  expect(reference({ cpvCode: "79950000-8" })).toBe(750000);
  expect(
    distributionItems(contracts, { A: lot }, journeys, "it")[0]?.threshold,
  ).toBe(140000);
  for (const change of [
    { contractType: "Lavori" as const },
    { cpvCode: null },
    { publication: "2028-01-03" },
    { ordinaryProcurement: false },
    { tenderStart: "2025-12-31" },
    { lotCount: 2 },
    { tenderTotal: undefined },
    { frameworkCig: "ABC" },
    { delegated: true },
  ]) {
    expect(reference(change)).toBeUndefined();
  }
});
it("counts a full procedure once even under a lot filter and keeps awards separate", () => {
  const two = { ...lot, lotCount: 2 };
  const refs = { A: two, B: two };
  const items = distributionItems(contracts, refs, journeys, "eu");
  expect(items).toHaveLength(1);
  expect(items[0]).toMatchObject({
    amount: 216000,
    lots: [
      { id: 1, cig: "A" },
      { id: 2, cig: "B" },
    ],
  });
  expect(
    distributionItems(
      contracts,
      { A: two, B: { ...two, tenderTotal: 2 } },
      journeys,
      "eu",
    ),
  ).toHaveLength(0);
  expect(distributionItems(contracts, refs, journeys, "award")[0].amount).toBe(
    13000,
  );
  expect(
    distributionItems(
      contracts,
      refs,
      { A: { ...row, outcome: "ANNULLATA" } },
      "award",
    ),
  ).toHaveLength(0);
});
it("assigns cents at either side and counts observations outside the range", () => {
  const { bins, low, high } = histogram(
    [172799.99, 172800, 215999.99, 216000, 259199.99, 259200].map((amount) => ({
      threshold: 216000,
      amount,
      lots: [],
      title: "",
    })),
    20,
  );
  expect(bins.map((b) => b.length)).toEqual([1, 0, 0, 0, 1, 1, 0, 0, 0, 1]);
  expect([low.length, high.length]).toEqual([1, 1]);
});
it("links a column to the original files and resets it on metric changes", () => {
  render(
    <ContractDistribution
      contracts={contracts}
      refs={{ A: lot }}
      journeys={journeys}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: /^Da 0% a meno di/ }));
  expect(screen.getByRole("link", { name: "CIG A" }).getAttribute("href")).toBe(
    "/contratti/1",
  );
  fireEvent.click(screen.getByRole("button", { name: "Aggiudicazioni" }));
  expect(screen.queryByRole("link", { name: "CIG A" })).toBeNull();
});

it("restores shared limits and links to the matching CIG", () => {
  window.history.replaceState(
    {},
    "",
    "/contratti?grafico=it&fascia=10&soglia=140000",
  );
  render(
    <ContractDistribution
      contracts={contracts}
      refs={{ A: { ...lot, tenderTotal: 139999 } }}
      journeys={journeys}
    />,
  );
  expect(
    screen.getByRole("button", { name: "Affidamento diretto" }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByLabelText("Intervallo del grafico")).toHaveValue("10");
  fireEvent.click(
    screen.getByRole("button", { name: /^Da 137\.200.*a meno di 140\.000/ }),
  );
  expect(screen.getByRole("link", { name: "CIG A" })).toBeVisible();
  fireEvent.change(screen.getByLabelText("Intervallo del grafico"), {
    target: { value: "50" },
  });
  expect(new URLSearchParams(window.location.search).get("fascia")).toBe("50");
  expect(screen.queryByRole("link", { name: "CIG A" })).toBeNull();
});

it("separates counts within the selected range from the tails", () => {
  render(
    <ContractDistribution
      contracts={contracts}
      refs={{ A: { ...lot, tenderTotal: 10000 } }}
      journeys={journeys}
    />,
  );
  expect(screen.getByText("0 tra −50% e la soglia")).toBeVisible();
  expect(
    screen.getByRole("button", { name: "Meno di -50% · 1" }),
  ).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Meno di -50% · 1" }));
  expect(screen.getByRole("link", { name: "CIG A" })).toBeVisible();
});
