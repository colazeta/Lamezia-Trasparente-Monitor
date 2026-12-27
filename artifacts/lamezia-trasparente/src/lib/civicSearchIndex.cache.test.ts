import { describe, expect, it } from "vitest";
import { searchCivicIndex, type CivicSearchItem } from "./civicSearchIndex";

function entry(): CivicSearchItem {
  return {
    id: "1",
    kind: "dataset",
    label: "Città",
    detail: "Sant’Eufemia",
    keywords: "mobilità",
    href: "/dati",
    statusLabel: "",
  };
}

describe("civic search across successive queries", () => {
  it("preserves ranking, limits and result shape on repeated searches", () => {
    const first = entry();
    const second = { ...entry(), id: "2", label: "Mobilità" };
    const index = [first, second];
    expect(searchCivicIndex("mobilita", 1, index)).toEqual([
      { ...second, score: 310 },
    ]);
    expect(searchCivicIndex("  città / sant'eufemia  ", 2, index)).toEqual([
      { ...first, score: 166 },
    ]);
    expect(searchCivicIndex("mobilità", 2, index)).toEqual([
      { ...second, score: 310 },
      { ...first, score: 70 },
    ]);
  });

  it.each(["label", "detail", "keywords"] as const)(
    "refreshes %s without retaining stale matches",
    (field) => {
      const item = entry();
      const previous = item[field];
      expect(searchCivicIndex(previous, 1, [item])).toHaveLength(1);
      item[field] = "Nicastro";
      expect(searchCivicIndex(previous, 1, [item])).toEqual([]);
      expect(searchCivicIndex("nicastro", 1, [item])[0]).toMatchObject(item);
    },
  );
});
