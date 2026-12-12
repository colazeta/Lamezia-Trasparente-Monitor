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
) {
  const coverage = data.authorityDiscovery;
  const byCig = new Map(coverage.records.map((record) => [record.cig, record]));
  const local = new Map(
    data.contractEntities.map((entity) => [
      entity.cig,
      entity.lastEvidenceDate,
    ]),
  );
  const refs: ContractReferences = {};
  for (const contract of data.contracts) {
    if (!contract.cig) continue;
    const record = byCig.get(contract.cig);
    const publication = record?.publicationDate?.slice(0, 10) ?? null;
    const act = local.get(contract.cig)?.slice(0, 10) ?? null;
    refs[contract.cig] = {
      day:
        [act, publication ?? record?.outcomeDate?.slice(0, 10)]
          .filter(Boolean)
          .sort()
          .at(-1) ?? null,
      source: !record
        ? "Albo"
        : local.has(contract.cig)
          ? "Albo e ANAC"
          : "ANAC",
      tender:
        record?.tenderAmount != null && record.tenderAmount > 0
          ? record.tenderAmount
          : null,
      publication,
    };
  }
  const latest = data.contracts
    .flatMap(({ id, title, cig }) => {
      const row = cig ? refs[cig] : null;
      return row?.day && cig
        ? [
            {
              id,
              title,
              cig,
              day: row.day,
              source: row.source,
              tender: row.tender,
            },
          ]
        : [];
    })
    .sort((a, b) => b.day.localeCompare(a.day) || b.id - a.id)
    .slice(0, 3);
  return {
    news: { latest, count: data.contracts.length },
    register: {
      observation,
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
      local: local.size,
      overlap: data.reconciliation.overlapCigs.length,
      refs,
    },
  };
}

export type ContractIndex = ReturnType<typeof buildContractIndex>;
