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

export function buildContractIndex(
  data: StaticContractsDataset,
  observation?: ContractObservation,
  details?: CigDetails,
) {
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
    const ref: ContractReference = {
      day:
        [act, publication, facts.outcomeDate]
          .filter((d): d is string => !!d)
          .sort()
          .at(-1) ?? null,
      ...facts.ref,
      source: !anac ? "Albo" : local.has(contract.cig) ? "Albo e ANAC" : "ANAC",
    };
    const process = contractProcess(contract, journey ?? null, ref);
    refs[contract.cig] = { ...ref, day: process.lastDay };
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
