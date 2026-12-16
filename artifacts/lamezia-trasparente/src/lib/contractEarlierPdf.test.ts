import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { readVerifiedAlboDocument } from "../../albo-document-serving";
import * as evidence from "./contractActEvidence";
import { earlierPdf } from "./contractEarlierPdf";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("earlier steps cited in municipal determinations", () => {
  it.each([
    ["80442759B9", "2026/2736", [1, 1, 1]],
    ["B9E7D56EB2", "2026/2733", [5, 5, 5, 5]],
    ["BCC389A2DD", "2026/2762", [10, 11]],
    ["BCBA16AF4C", "2026/2746", [5, 6]],
    ["B24820344C", "2026/2784", [1]],
    ["B10F05AA17", "2026/2785", [1, 1]],
    ["B94F3C7834", "2026/2798", [1]],
    ["BA17F7B9CE", "2026/2797", [3, 3]],
    ["BA19CCDBF3", "2026/2802", [3, 3, 3]],
    ["BBD93EF334", "2026/2799", [1, 1]],
    ["BCD358274C", "2026/2847", [2]],
    ["A01D5289C5", "2026/2732", [6]],
  ] as const)(
    "links %s to the reviewed page of its verified PDF",
    (cig, number, pages) => {
      const path = evidence.contractActPdf(number)!;
      expect(
        readVerifiedAlboDocument(root, path.slice(1))
          ?.subarray(0, 5)
          .toString(),
      ).toBe("%PDF-");
      const prior = evidence.contractActEvidence(cig);
      expect(prior.some((event) => event.reference === "Albo " + number)).toBe(
        true,
      );
      const facts = earlierPdf(cig);
      expect(facts).toHaveLength(pages.length);
      for (const [index, event] of facts.entries()) {
        const page = pages[index]!;
        expect(event.url).toBe(`${path}#page=${page}`);
        expect(event.source).toContain(
          `Albo ${number} · pag. ${page} · determina n. `,
        );
        const [d, m, y] = event.source.slice(-10).split("/");
        if (event.date) {
          expect(event.date).toBe(
            new Date(event.date).toISOString().slice(0, 10),
          );
          expect(event.date < `${y}-${m}-${d}`).toBe(true);
        } else {
          expect(event.note).toBeTruthy();
        }
        expect(
          prior.some(
            (old) => old.date === event.date && event.kinds.includes(old.kind),
          ),
        ).toBe(false);
      }
    },
  );

  it("withholds the entire citation if the reviewed document is replaced or excluded", () => {
    const lookup = vi.spyOn(evidence, "contractActPdf");
    try {
      lookup.mockReturnValueOnce(
        `/data/public/albo/documents/2026/${"1".repeat(64)}.pdf`,
      );
      expect(earlierPdf("BA19CCDBF3")).toEqual([]);
      lookup.mockReturnValueOnce(undefined);
      expect(earlierPdf("BA19CCDBF3")).toEqual([]);
    } finally {
      lookup.mockRestore();
    }
  });

  it("keeps the requests and offers for the two book orders separate", () => {
    const first = earlierPdf(" ba17f7b9ce ");
    const second = earlierPdf("BA19CCDBF3");
    expect(first.map((e) => e.label?.match(/\d+/)?.[0])).toEqual([
      "101059",
      "2774",
    ]);
    expect(second.map((e) => e.label?.match(/\d+/)?.[0])).toEqual([
      "101057",
      "2314",
      "3031",
    ]);
    expect(second.map((e) => e.date)).toEqual([
      "2025-12-30",
      "2026-01-12",
      "2026-01-13",
    ]);
    expect(first.map((e) => e.kinds)).toEqual([["invitation"], ["offer"]]);
    expect(second.map((e) => e.kinds)).toEqual([
      ["invitation"],
      ["offer"],
      ["offer"],
    ]);
  });

  it("keeps the project context and effective date distinct from the original award", () => {
    expect(earlierPdf("80442759B9")).toMatchObject([
      { date: "2017-01-04", context: true, kinds: ["programme"] },
      { date: "2019-06-28", kinds: ["selection"] },
      { date: "2021-03-17", kinds: ["award"] },
    ]);
    expect(earlierPdf("BBD93EF334")[0]?.context).toBe(true);
  });

  it("tracks only preparatory commitments as allocations", () => {
    expect(earlierPdf("B10F05AA17")).toMatchObject([
      { date: "2024-03-28", kinds: ["allocation"] },
      { date: "2024-04-02", kinds: ["other"] },
    ]);
    expect(earlierPdf("B24820344C")[0]?.kinds).toEqual(["allocation"]);
    expect(earlierPdf("B94F3C7834")[0]?.kinds).toEqual(["other"]);
  });

  it("keeps the dates of the citing acts separate from undated invitations and offers", () => {
    expect(earlierPdf("BCBA16AF4C")).toMatchObject([
      { date: null, kinds: ["invitation"] },
      { date: null, kinds: ["offer"] },
    ]);
    expect(earlierPdf("BC89409ED8")).toEqual([]);
    expect(earlierPdf("BCC389A2DD")).toMatchObject([
      { date: "2026-08-23", kinds: ["selection"] },
      { date: null, kinds: ["offer"] },
    ]);
  });

  it("does not turn a draft, activation order or unilateral signature into a concluded contract", () => {
    expect(earlierPdf("A01D5289C5")[0]?.kinds).toEqual(["other"]);
    expect(earlierPdf("B9E7D56EB2").map((e) => e.kinds)).toEqual([
      ["invitation"],
      ["other"],
      ["award"],
      ["other"],
    ]);
    for (const value of [
      "9181061337",
      "C84E21000290001",
      "A01D5289C",
      "A01D5289C5 B9E7D56EB2",
      "__proto__",
    ])
      expect(earlierPdf(value)).toEqual([]);
  });
});
