import { describe, expect, it } from "vitest";
import { attiConImportoRegistry } from "@/data/attiConImporto";
import { findPublication, publicationId } from "./alboRegister";
import { amountReadingForPublication, civicPublicationHrefForAmount } from "./attoImportoLink";

describe("identity of the PDF-reviewed Albo reading", () => {
  it("reconciles all seven reviewed readings by exact identities", () => {
    const known = ["2026/4211", "2026/4253", "2026/4298", "2026/4287", "2026/4375", "2026/4234", "2026/4363"];
    for (const publication of known) {
      const row = attiConImportoRegistry.records.find(item => item.alboPublication === publication)!;
      const id = publicationId(row.alboPublication);
      expect(amountReadingForPublication(findPublication(id)!)).toBe(row);
      expect(civicPublicationHrefForAmount(row)).toBe(`/albo/${id}`);
    }
  });
  it("rejects metadata discrepancies rather than guessing by topic or CIG", () => {
    const record = findPublication("albo-2026-4298")!;
    for (const changed of [
      { ...record, detail: undefined }, { ...record, detail: 296685 },
      { ...record, source: "tinnvision" }, { ...record, kind: "delibera-giunta" },
      { ...record, act: undefined }, { ...record, act: { ...record.act!, number: "2154" } },
      { ...record, act: { ...record.act!, date: "2026-12-22" } },
      { ...record, end: "2027-01-13" }, { ...record, number: "2026/4253" },
    ]) expect(amountReadingForPublication(changed)).toBeUndefined();
  });
});
