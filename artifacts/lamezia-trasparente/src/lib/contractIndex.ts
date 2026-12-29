import { tenderFacts } from "./contractTender";
import type { CigDetails } from "./anacCigDetails";
import { contractProcess, type ContractProcess } from "./contractProcess";
import type { ContractObservation } from "./buildJourneys";
import type { Contract } from "@workspace/api-client-react";
import type { StaticContractsDataset } from "./staticContractsDataset";

export const CONTRACT_INDEX_PATH = "data/processed/contracts/indice.json";
export const CONTRACT_NEWS_PATH = "data/processed/contracts/ultimi.json";

export type ContractReference = {
  day: string | null;
  source: "Albo" | "ANAC" | "Albo e ANAC";
  tender: number | null;
  publication: string | null;
  cpvCode?: string | null;
  cpvDescription?: string | null;
  contractType?: "Lavori" | "Servizi" | "Forniture";
  tenderId?: string;
  tenderTotal?: number;
  ordinaryProcurement?: boolean;
  tenderStart?: string;
  lotCount?: number;
  frameworkCig?: string;
  cui?: string;
  secondaryCpvs?: { code: string; description?: string }[];
  procedure?: string;
  checkedAt?: string;
  buyerUrl?: string;
  discrepancies?: string[];
  delegated?: boolean;
  cancelled?: true;
  deadline?: string | null;
  suppliers?: ContractSupplier[];
  // Only when the journey has no heading of its own.
  title?: string;
  // Argomento dell’atto nel registro dell’Albo, solo se manca un oggetto leggibile.
  subject?: string;
};
// Only companies and bodies with a valid identifier. Sole traders and
// professionals stay out of the source extract, so a missing name is not a gap.
export type ContractSupplier = {
  name: string;
  key: string;
  role?: "mandataria" | "mandante" | "consorzio";
  solo: boolean;
};
export type SupplierRow = {
  cig: string;
  name: string;
  operatorKey: string;
  role: string;
  solo: boolean;
  date: string | null;
};
const roles: Record<string, ContractSupplier["role"]> = {
  MANDATARIA: "mandataria",
  MANDANTE: "mandante",
  "CONSORZIO STABILE": "consorzio",
};
export type ContractReferences = Record<string, ContractReference>;

// Keep the value of the lot separate from the contract amount throughout.
export function lotOf(contract: Contract, refs?: ContractReferences) {
  return contract.cig ? (refs?.[contract.cig]?.tender ?? null) : null;
}

export function referenceDay(contract: Contract, refs?: ContractReferences) {
  const ref = contract.cig && refs?.[contract.cig];
  return ref ? ref.day : contract.awardDate?.slice(0, 10);
}

/** L’argomento di ogni CIG nel registro dell’Albo, se tutti i suoi atti concordano. */
export function alboSubjects(
  records: readonly { cig?: string; topic?: string }[],
  topics: readonly { id: string; nome: string }[],
) {
  const names = new Map(topics.map(({ id, nome }) => [id, nome]));
  const found = new Map<string, Set<string>>();
  for (const { cig, topic } of records) {
    const name = topic && names.get(topic);
    if (cig && name) found.set(cig, (found.get(cig) ?? new Set()).add(name));
  }
  return new Map(
    [...found].flatMap(([cig, [name, other]]) => (other ? [] : [[cig, name] as const])),
  );
}

export function buildContractIndex(
  data: StaticContractsDataset,
  observation?: ContractObservation,
  details?: CigDetails,
  suppliers: readonly SupplierRow[] = [],
  subjects: ReadonlyMap<string, string> = new Map(),
) {
  const suppliersByCig = new Map<string, SupplierRow[]>();
  for (const row of suppliers)
    suppliersByCig.set(row.cig, [...(suppliersByCig.get(row.cig) ?? []), row]);
  const cards = new Map(details?.records.map((r) => [r.cig, r]));
  const coverage = data.authorityDiscovery;
  const byCig = new Map(coverage.records.map((record) => [record.cig, record]));
  const local = new Map(
    data.contractEntities.map((entity) => [
      entity.cig,
      entity.lastEvidenceDate,
    ]),
  );
  const municipal = data.municipal && observation ? data.municipal : undefined;
  const refs: ContractReferences = {};
  const processes = new Map<string, ContractProcess>();
  for (const contract of data.contracts) {
    if (!contract.cig) continue;
    const record = byCig.get(contract.cig);
    const card = cards.get(contract.cig);
    const facts = tenderFacts(record, card, contract.cup);
    const { publication } = facts.ref;
    const journey = observation?.journeys[contract.cig];
    const latestAct = journey?.acts?.[0];
    const act =
      latestAct?.date ?? local.get(contract.cig)?.slice(0, 10) ?? null;
    const anac =
      !!card ||
      !!record ||
      journey?.events.some((e) => e.source.startsWith("ANAC"));
    if (municipal && latestAct) local.set(contract.cig, act);
    // The supplier extract can be older than the awards. Keep a name only when
    // both describe the same award.
    const winners =
      journey?.outcome === "AGGIUDICATA" && journey.awardDate
        ? suppliersByCig
            .get(contract.cig)
            ?.filter((row) => row.date === journey.awardDate)
        : undefined;
    const ref: ContractReference = {
      day:
        [act, publication, facts.outcomeDate]
          .filter((d): d is string => !!d)
          .sort()
          .at(-1) ?? null,
      ...facts.ref,
      ...(winners?.length
        ? {
            suppliers: winners.map(({ name, operatorKey, role, solo }) => ({
              name,
              key: operatorKey,
              ...(roles[role] ? { role: roles[role] } : {}),
              solo,
            })),
          }
        : {}),
      source: !anac ? "Albo" : local.has(contract.cig) ? "Albo e ANAC" : "ANAC",
    };
    const subject = subjects.get(contract.cig);
    if (subject) ref.subject = subject;
    const process = contractProcess(contract, journey ?? null, ref);
    if (process.titleSource !== "albo") delete ref.subject;
    refs[contract.cig] = {
      ...ref,
      day: process.lastDay,
      ...(journey?.headline ? {} : { title: process.title }),
    };
    processes.set(contract.cig, process);
  }
  const latest = data.contracts
    .flatMap(({ id, title, cig }) => {
      const row = cig ? refs[cig] : null;
      const process = cig ? processes.get(cig) : null;
      const act = cig ? observation?.journeys[cig]?.acts?.[0] : null;
      return row?.day && cig
        ? [
            {
              id,
              title: process?.title || title,
              categoryLabel: process?.categoryLabel,
              stageLabel: process?.stageLabel,
              awardAmount: process?.awardAmount,
              ...(act?.date === row.day ? { number: act.number } : {}),
              cig,
              day: row.day,
              source: row.source,
              tender: row.tender,
            },
          ]
        : [];
    })
    .sort(
      (a, b) =>
        b.day.localeCompare(a.day) ||
        (b.number ?? "").localeCompare(a.number ?? "", "it", {
          numeric: true,
        }) ||
        b.id - a.id,
    )
    .slice(0, 3);
  return {
    news: { latest, count: data.contracts.length },
    register: {
      observation,
      ...(municipal ? { albo: municipal } : {}),
      generatedAt: data.generatedAt,
      acquiredAt: coverage.lastSuccessAt,
      lastPublication:
        [...byCig.values()]
          .map((item) => item.publicationDate)
          .filter(Boolean)
          .sort()
          .at(-1) ?? null,
      lastAct: [...local.values()].filter(Boolean).sort().at(-1) ?? null,
      archives: coverage.completedPeriods.length,
      anac: byCig.size,
      ...(details
        ? {
            cigProfiles: Object.values(refs).filter((r) => r.checkedAt).length,
            cpvCount: Object.values(refs).filter((r) => r.cpvCode).length,
            declaredTypes: Object.values(refs).filter((r) => r.contractType)
              .length,
            named: Object.values(refs).filter((r) => r.suppliers).length,
          }
        : {}),
      local: local.size,
      overlap: municipal
        ? Object.values(refs).filter((r) => r.source === "Albo e ANAC").length
        : data.reconciliation.overlapCigs.length,
      refs,
    },
  };
}

export type ContractIndex = ReturnType<typeof buildContractIndex>;
