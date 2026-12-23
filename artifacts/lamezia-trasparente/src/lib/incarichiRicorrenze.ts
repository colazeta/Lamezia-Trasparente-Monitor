import snapshot from "@/data/generated/incarichimetroAwards.json";
import type { Contract } from "@workspace/api-client-react";

export const supplierSnapshot = snapshot;
type SourceRow = (typeof snapshot.records)[number];
export type SupplierAward = Omit<
  SourceRow,
  "date" | "amount" | "cpv" | "category"
> & {
  date: string | null;
  amount: number | null;
  cpv: string | null;
  category: string | null;
  contractId: Contract["id"];
  title: string;
  // Cancelled in ANAC. Listed for reference, never added to a total.
  cancelled?: true;
};

// Keep the register as the authority for accessible detail links. An operator
// extracted from an act or the local supplier field is never an identity key.
export function matchSupplierAwards(
  contracts: readonly Pick<Contract, "id" | "cig" | "title">[],
  rows: readonly SourceRow[] = snapshot.records,
  cancelled?: ReadonlySet<string>,
): SupplierAward[] {
  const available = new Map(
    contracts.map((c) => [c.cig?.trim().toUpperCase(), c]),
  );
  const matches: SupplierAward[] = [];
  for (const row of rows) {
    const contract = available.get(row.cig);
    if (!contract || !row.operatorKey) continue;
    matches.push({
      ...row,
      contractId: contract.id,
      title: contract.title,
      ...(cancelled?.has(row.cig) ? { cancelled: true as const } : {}),
    });
  }
  return matches;
}

export function comparableAmount(row: SupplierAward) {
  return !row.cancelled &&
    row.solo &&
    row.lotCount === 1 &&
    row.amount != null &&
    Number.isFinite(row.amount) &&
    row.amount > 0
    ? row.amount
    : null;
}

export function groupSuppliers(
  awards: readonly SupplierAward[],
  query = "",
  year = "",
  order = "gare",
) {
  const needle = query.trim().toLocaleLowerCase("it");
  const groups = new Map<string, Map<string, SupplierAward>>();
  for (const row of awards) {
    if (!row.operatorKey || (year && year !== row.date?.slice(0, 4))) continue;
    const group =
      groups.get(row.operatorKey) ?? new Map<string, SupplierAward>();
    if (!group.has(row.cig)) group.set(row.cig, row);
    groups.set(row.operatorKey, group);
  }
  // The search locates suppliers. Show their full history for the selected year
  // even when a query matches only one of the CIGs or a previous company name.
  return Array.from(groups, ([id, byCig]) => {
    const rows = [...byCig.values()].sort(
      (a, b) =>
        (b.date ?? "").localeCompare(a.date ?? "") ||
        a.cig.localeCompare(b.cig),
    );
    const amounts = rows
      .map(comparableAmount)
      .filter((value): value is number => value !== null);
    return {
      id,
      rows,
      name: rows[0].name,
      tenders: new Set(rows.map((r) => r.tenderId)).size,
      priced: amounts.length,
      amount: amounts.length
        ? amounts.reduce((sum, n) => sum + Math.round(n * 100), 0) / 100
        : null,
    };
  })
    .filter(
      ({ rows }) =>
        !needle ||
        rows.some((r) =>
          [r.name, r.cig, r.title, r.tenderId, r.cpv, r.category].some((t) =>
            t?.toLocaleLowerCase("it").includes(needle),
          ),
        ),
    )
    .sort(
      (a, b) =>
        (order === "importo" ? (b.amount ?? 0) - (a.amount ?? 0) : 0) ||
        b.tenders - a.tenders ||
        b.rows.length - a.rows.length ||
        a.name.localeCompare(b.name, "it") ||
        a.id.localeCompare(b.id),
    );
}
