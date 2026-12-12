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
  const municipal = data.municipal && observation ? data.municipal : undefined;
  const refs: ContractReferences = {};
  for (const contract of data.contracts) {
    if (!contract.cig) continue;
    const record = byCig.get(contract.cig);
    const publication = record?.publicationDate?.slice(0, 10) ?? null;
    const journey = observation?.journeys[contract.cig];
    const latestAct = journey?.acts?.[0];
    const act =
      latestAct?.date ?? local.get(contract.cig)?.slice(0, 10) ?? null;
    const anac =
      !!record || journey?.events.some((e) => e.source.startsWith("ANAC"));
    if (municipal && latestAct) local.set(contract.cig, act);
    refs[contract.cig] = {
      day:
        municipal && latestAct
          ? act
          : ([act, publication ?? record?.outcomeDate?.slice(0, 10)]
              .filter(Boolean)
              .sort()
              .at(-1) ?? null),
      source: !anac ? "Albo" : local.has(contract.cig) ? "Albo e ANAC" : "ANAC",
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
      const journey = cig && municipal ? observation?.journeys[cig] : null;
      const act = journey?.acts?.[0];
      if (municipal && !act) return [];
      return row?.day && cig
        ? [
            {
              id,
              title:
                act && journey?.headline
                  ? (act.provider === "jcitygov" ? act.label + " · " : "") +
                    journey.headline
                  : title,
              ...(act ? { number: act.number } : {}),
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
      local: local.size,
      overlap: municipal
        ? Object.values(refs).filter((r) => r.source === "Albo e ANAC").length
        : data.reconciliation.overlapCigs.length,
      refs,
    },
  };
}

export type ContractIndex = ReturnType<typeof buildContractIndex>;
