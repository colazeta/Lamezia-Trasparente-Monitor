import snapshot from "@/data/generated/pnrrPagamenti.json";

export const paymentData = snapshot;
export type PaymentRecord = (typeof snapshot.projects)[number];
export type PaymentProject = { cup?: string | null; key: string };

// Only a unique CUP on each side can carry a payment. Look up before filtering.
export function matchPayments(
  projects: PaymentProject[],
  entries: PaymentRecord[] = snapshot.projects,
) {
  const map = new Map<string, PaymentRecord>();
  const code = (p: PaymentProject) => p.cup?.trim().toUpperCase();
  for (const p of projects) {
    const cup = code(p);
    if (
      !cup ||
      !/^[A-Z0-9]{15}$/.test(cup) ||
      projects.filter((x) => code(x) === cup).length !== 1
    )
      continue;
    const matches = entries.filter((row) => row.cup === cup);
    if (matches.length === 1) map.set(p.key, matches[0]);
  }
  return map;
}

export function paymentSummary(
  projects: PaymentProject[],
  index: Map<string, PaymentRecord>,
  authority: string,
) {
  const values = projects
    .flatMap((p) => index.get(p.key) ?? [])
    .filter((row) => row.implementer === authority);
  let paid = 0,
    funded = 0,
    count = 0;
  for (const row of values) {
    if (
      row.paidPnrr == null ||
      !Number.isFinite(row.paidPnrr) ||
      !Number.isFinite(row.fundedPnrr)
    )
      continue;
    paid += Math.round(row.paidPnrr * 100);
    funded += Math.round(row.fundedPnrr * 100);
    count++;
  }
  return {
    count,
    matched: values.length,
    paid: count ? paid / 100 : null,
    funded: count ? funded / 100 : null,
    share: funded > 0 ? paid / funded : null,
  };
}
