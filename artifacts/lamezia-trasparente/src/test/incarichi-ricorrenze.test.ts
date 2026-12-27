import { describe, expect, it } from "vitest";
import {
  groupSuppliers,
  matchSupplierAwards,
  supplierSnapshot,
  type SupplierAward,
} from "@/lib/incarichiRicorrenze";

const award: SupplierAward = {
  title: "Servizio tecnico",
  contractId: 1,
  cig: "B000000001",
  tenderId: "g1",
  name: "Alfa S.r.l.",
  operatorKey: "A",
  date: "2025-11-02",
  cpv: "123",
  category: "Servizi",
  role: "OPERATORE ECONOMICO MONOSOGGETTIVO",
  solo: true,
  lotCount: 1,
  amount: 100.11,
  archive: 0,
  row: 1,
};

describe("Incarichimetro · identificazione dei fornitori", () => {
  it("counts tenders separately from lots and keeps namesakes distinct", () => {
    const first = { ...award, lotCount: 2 };
    const second = { ...first, cig: "B000000002" };
    const third = {
      ...award,
      cig: "B000000003",
      tenderId: "g2",
      date: "2026-03-01",
      name: "Beta S.r.l.",
    };
    const other = {
      ...award,
      cig: "B000000004",
      tenderId: "g3",
      operatorKey: "B",
    };
    const rows = [
      first,
      second,
      third,
      third,
      other,
      { ...award, operatorKey: "" },
    ];
    const groups = groupSuppliers(rows);
    expect(groups).toHaveLength(2);
    expect(groups[0]).toMatchObject({
      name: "Beta S.r.l.",
      tenders: 2,
      priced: 1,
      amount: 100.11,
    });
    expect(groups[0].rows).toHaveLength(3);
    expect(groupSuppliers(rows, "B000000002")[0].tenders).toBe(2);
    expect(groupSuppliers(rows, "Beta", "2025")).toHaveLength(0);
    expect(groupSuppliers(rows, "", "2025")[0]).toMatchObject({
      tenders: 1,
      priced: 0,
      amount: null,
    });
  });
  it("omits group, missing and zero amounts from the individual total", () => {
    const rows = [
      award,
      { ...award, cig: "B000000002", tenderId: "g2", amount: 0 },
      { ...award, cig: "B000000003", tenderId: "g3", amount: null },
      {
        ...award,
        cig: "B000000004",
        tenderId: "g4",
        solo: false,
        amount: 5000,
      },
    ];
    expect(groupSuppliers(rows)[0]).toMatchObject({
      tenders: 4,
      priced: 1,
      amount: 100.11,
    });
  });
  it("lists a cancelled CIG without adding its amount", () => {
    const { records } = supplierSnapshot;
    const row = records.find((r) => r.solo && r.lotCount === 1 && r.amount > 0)!;
    const contract = { id: 1, title: "Servizio", cig: row.cig };
    const total = (cancelled?: Set<string>) =>
      groupSuppliers(matchSupplierAwards([contract], [row], cancelled))[0];
    expect(total()).toMatchObject({ priced: 1, amount: row.amount });
    expect(total(new Set([row.cig]))).toMatchObject({ tenders: 1, priced: 0, amount: null });
  });
  it("links only visible CIGs and keeps a record locator for each award", () => {
    const { records, archives } = supplierSnapshot;
    expect(records.length).toBeGreaterThan(0);
    expect(matchSupplierAwards([])).toEqual([]);
    const contract = { id: 123, title: "Servizio", cig: records[0].cig };
    const matches = matchSupplierAwards([contract]);
    expect(matches.length).toBeGreaterThan(0);
    expect(
      matches.every(
        (row) => row.cig === contract.cig && row.contractId === contract.id,
      ),
    ).toBe(true);
    for (const row of records) {
      expect(row.operatorKey).toMatch(/^[a-f0-9]{32}$/);
      expect(row.row).toBeGreaterThan(0);
      expect(row.row).toBeLessThanOrEqual(archives[row.archive].recordsScanned);
      expect(archives[row.archive].url).toMatch(
        /^https:\/\/dati\.anticorruzione\.it\//,
      );
    }
  });
});
