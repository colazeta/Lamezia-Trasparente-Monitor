import type { ContractReferences, ContractReference } from "./contractIndex";
import { getJourney, isCancelled, type Journeys } from "./contractJourney";

type Lot = { cig: string; id: number };
type Item = {
  amount: number;
  lots: Lot[];
  threshold?: number;
  year?: number;
  title: string;
};
export type Measure = "eu" | "it" | "award";

// Positive scope only. CPV families below cover the observed unambiguous
// groups. Do not assign a default threshold to an unfamiliar service.
function scope(r: ContractReference) {
  const cpv = r.cpvCode?.split("-")[0];
  if (!cpv || !/^\d{8}$/.test(cpv)) return;
  if (r.contractType === "Lavori" && cpv.startsWith("45")) return "works";
  if (r.contractType === "Forniture" && /^(0[3-9]|[1-3]\d|4[0-48])/.test(cpv))
    return "goods";
  if (r.contractType !== "Servizi") return;
  const n = Number(cpv);
  if (
    (n >= 80000000 && n <= 80660000) ||
    (n >= 85000000 && n <= 85323000) ||
    (n >= 92000000 && n <= 92700000) ||
    (n >= 55100000 && n <= 55410000) ||
    [
      55523100, 64110000, 79950000, 79951000, 79952000, 79952100, 79953000,
      79954000, 79955000, 79956000,
    ].includes(n)
  )
    return "annex";
  if (/^(50|631|642|665|71|72|773|792|793|794|795|798|90)/.test(cpv))
    return "services";
  return undefined;
}
function basis(r: ContractReference) {
  if (
    !r.ordinaryProcurement ||
    !r.tenderTotal ||
    r.delegated ||
    r.frameworkCig ||
    r.discrepancies?.length
  )
    return;
  const group = scope(r),
    year = Number(r.publication?.slice(0, 4));
  if (!group || !(year >= 2024 && year <= 2027)) return;
  const period = Math.floor(year / 2);
  if (
    r.tenderStart &&
    Math.floor(Number(r.tenderStart.slice(0, 4)) / 2) !== period
  )
    return;
  const works = group === "works";
  return {
    group,
    year,
    period,
    total: r.tenderTotal,
    eu:
      group === "annex"
        ? 750000
        : works
          ? year < 2026
            ? 5538000
            : 5404000
          : year < 2026
            ? 221000
            : 216000,
    it: works ? 150000 : 140000,
  };
}

export function distributionItems(
  visible: { id: number; cig?: string | null; title?: string }[],
  refs: ContractReferences,
  journeys: Journeys,
  measure: Measure,
) {
  const selected = new Map<string, string | undefined>(),
    items: Item[] = [];
  for (const contract of visible) {
    const row = getJourney(contract, journeys),
      cig = contract.cig;
    if (!row || !cig || selected.has(cig)) continue;
    selected.set(cig, contract.title);
    if (
      measure === "award" &&
      row.awardAmount &&
      row.awardAmount > 0 &&
      !isCancelled(row)
    )
      items.push({
        lots: [{ cig, id: row.id }],
        amount: row.awardAmount,
        title: row.headline || contract.title || "Aggiudicazione",
      });
  }
  if (measure === "award") return items;
  const groups = new Map<string, string[]>();
  // Build from the full register before applying a filter on an individual lot.
  for (const [cig, r] of Object.entries(refs)) {
    if (!r.tenderId) continue;
    const group = groups.get(r.tenderId) ?? [];
    group.push(cig);
    groups.set(r.tenderId, group);
  }
  for (const cigs of groups.values()) {
    const lead = cigs.find((cig) => selected.has(cig));
    if (!lead) continue;
    const first = basis(refs[lead]);
    if (
      !first ||
      !cigs.every((cig) => {
        const r = refs[cig],
          b = basis(r);
        return (
          journeys[cig] &&
          !isCancelled(journeys[cig]) &&
          r.lotCount === cigs.length &&
          b &&
          b.group === first.group &&
          b.total === first.total &&
          b.period === first.period
        );
      })
    )
      continue;
    items.push({
      amount: first.total,
      threshold: first[measure],
      year: first.year,
      title:
        cigs.length === 1
          ? journeys[lead].headline ||
            selected.get(lead) ||
            "Gara " + refs[lead].tenderId
          : "Gara " + refs[lead].tenderId + " · " + cigs.length + " lotti",
      lots: cigs.map((cig) => ({ cig, id: journeys[cig].id })),
    });
  }
  return items;
}

// Ten equal classes, inclusive on the left. Compare integer cents so that
// exact threshold values always fall on the right, including at the scale edges.
export function histogram(items: Item[], range: number) {
  const bins: Item[][] = Array.from({ length: 10 }, () => []);
  const low: Item[] = [],
    high: Item[] = [];
  for (const item of items) {
    const cents = Math.round(item.amount * 100),
      t = item.threshold;
    const index = t
      ? Math.floor(((cents - t * (100 - range)) * 5) / (t * range))
      : Math.floor(cents / (range * 10));
    (index < 0 ? low : index >= 10 ? high : bins[index]).push(item);
  }
  return { bins, low, high };
}
