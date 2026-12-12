import type { PnrrViewProject } from "@/data/lameziaPnrr";
import type { ContractReferences } from "./contractIndex";
import {
  isCancelled,
  type Journeys,
  type JourneyEvent,
} from "./contractJourney";
import { awardTotals } from "./contractProcess";

// Individually identified decisions, never an estimate of cumulative expenditure.
// Amounts include VAT. Dates refer to publication or entry in the general register.
export const pnrrLiquidations = [
  {
    cup: "C81B21003550001",
    date: "2026-12-10",
    title: "San Pietro Lametino · Infrastrutture e aree verdi",
    scope:
      "Secondo stato di avanzamento delle infrastrutture e primo delle aree verdi",
    amount: 64816.16,
    source: "Albo 2026/4043 · Determina 1999",
    url: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/291879?p_p_state=pop_up",
  },
  {
    cup: "C86F24000150006",
    date: "2026-05-19",
    title: "Asilo nido Nike",
    scope: "Primo stato di avanzamento dei lavori",
    amount: 117580.1,
    source: "Registro generale 747/2026 · Pagina 6",
    url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-nike/lavori-relativi-all-intervento-di-realizzazione-asilo-nido-nike-liquidazione-sal-n-1-atto-n-78-del-18-05-2026.pdf#page=6",
  },
  {
    cup: "C81B21003510001",
    date: "2025-07-30",
    title: "Riqualificazione del quartiere Anzaro",
    scope: "Anticipo contrattuale",
    amount: 941483.69,
    source: "Registro generale 1336/2025 · Pagina 6",
    url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/pinqua/2390-anzaro/copia_attoesecutivo_n_1336_prop_2025_2213_1.pdf#page=6",
  },
];

type Project = Pick<
  PnrrViewProject,
  "cup" | "key" | "mission" | "importoFinanziato"
>;
type Contract = {
  cig: string;
  id: number;
  title: string;
  type?: string;
  cpv?: string | null;
  awardAmount?: number;
  events: JourneyEvent[];
};
export type ProjectSpending = {
  status: "unavailable" | "unmatched" | "available";
  contracts: Contract[];
  awards: ReturnType<typeof awardTotals>;
  acts: typeof pnrrLiquidations;
  hasLiquidation: boolean;
};

function exactCup(value?: string | null) {
  const code = value?.trim().toUpperCase();
  return code && /^[A-Z0-9]{15}$/.test(code) ? code : null;
}

function citesLiquidation(contract: Contract) {
  return contract.events.some((event) => event.kinds.includes("liquidation"));
}

// Join once, before filtering. Removing rows must never resolve an ambiguous CUP.
export function linkPnrrSpending(
  projects: Project[],
  journeys?: Journeys,
  refs: ContractReferences = {},
) {
  const counts = new Map<string, number>();
  for (const project of projects) {
    const cup = exactCup(project.cup);
    if (cup) counts.set(cup, (counts.get(cup) ?? 0) + 1);
  }
  const byCup = new Map<string, Contract[]>();
  for (const [cig, journey] of Object.entries(journeys ?? {})) {
    const cup = exactCup(journey.cup);
    const ref = refs[cig];
    if (
      !cup ||
      counts.get(cup) !== 1 ||
      !/^[A-Z0-9]{10}$/.test(cig) ||
      ref?.discrepancies?.some((note) => /\bCUP\b/i.test(note)) ||
      (journey.project && exactCup(journey.project.cup) !== cup)
    )
      continue;
    const entries = byCup.get(cup) ?? [];
    entries.push({
      cig,
      id: journey.id,
      title:
        journey.headline ||
        journey.anacTitle ||
        ref?.cpvDescription ||
        "Scheda del contratto",
      type: ref?.contractType,
      cpv: ref?.cpvCode,
      awardAmount:
        !isCancelled(journey) &&
        (journey.awardAmount ?? 0) > 0 &&
        Number.isFinite(journey.awardAmount)
          ? journey.awardAmount
          : undefined,
      events: journey.events
        .filter(
          (e) =>
            !e.context &&
            (e.kinds.includes("liquidation") || e.kinds.includes("payment")),
        )
        .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")),
    });
    byCup.set(cup, entries);
  }
  const result = new Map<string, ProjectSpending>();
  for (const project of projects) {
    const cup = exactCup(project.cup);
    const unique = cup && counts.get(cup) === 1;
    const contracts = (unique ? (byCup.get(cup) ?? []) : []).sort(
      (a, b) => (b.awardAmount ?? 0) - (a.awardAmount ?? 0),
    );
    const acts = unique
      ? pnrrLiquidations.filter((act) => act.cup === cup)
      : [];
    result.set(project.key, {
      status: !unique ? "unmatched" : journeys ? "available" : "unavailable",
      contracts,
      awards: awardTotals(contracts),
      acts,
      hasLiquidation: acts.length > 0 || contracts.some(citesLiquidation),
    });
  }
  return result;
}

export type PnrrSpending = ReturnType<typeof linkPnrrSpending>;

export function summarisePnrr(projects: Project[], index: PnrrSpending) {
  let known = 0,
    cents = 0,
    linked = 0;
  const contracts: Contract[] = [];
  const acts: typeof pnrrLiquidations = [];
  for (const project of projects) {
    const amount = project.importoFinanziato;
    if (amount != null && Number.isFinite(amount)) {
      known++;
      cents += Math.round(amount * 100);
    }
    const row = index.get(project.key);
    if (row?.contracts.length) {
      linked++;
      contracts.push(...row.contracts);
    }
    if (row) acts.push(...row.acts);
  }
  return {
    count: projects.length,
    known,
    amount: known ? cents / 100 : null,
    linked,
    cigs: contracts.length,
    awards: awardTotals(contracts),
    withLiquidation: contracts.filter(citesLiquidation).length,
    acts: acts.sort((a, b) => b.date.localeCompare(a.date)),
  };
}

export function pnrrByMission(projects: Project[], index: PnrrSpending) {
  const groups = new Map<string, Project[]>();
  for (const project of projects) {
    const mission = project.mission || "Missione non indicata";
    const group = groups.get(mission) ?? [];
    group.push(project);
    groups.set(mission, group);
  }
  return [...groups]
    .map(([mission, group]) => ({
      mission,
      ...summarisePnrr(group, index),
    }))
    .sort((a, b) => a.mission.localeCompare(b.mission));
}
