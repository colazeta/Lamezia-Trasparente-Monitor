import type { ContractReferences } from "@/lib/contractIndex";
import type { Journeys } from "@/lib/contractJourney";
import { CANCELLED_CIG_NOTE } from "@/lib/contractTender";
import {
  analyseContracts,
  daysToSignature,
  directLimit,
  nearby,
  offerDays,
  revocation,
  sameAmount,
  sameSupplier,
  type CheckId,
  type Evidence,
} from "./contractChecks";
import { contractEvidence } from "./contractEvidence";
import { formatEuro } from "./contractValues";
import { guide, signalOrder } from "./signalGuide";

export type Flag = { code: CheckId; text: string; note: string; row: Evidence; peers: Evidence[] };

const others = (peers: Evidence[], one: string, many: (n: number) => string) => {
  // I lotti di una stessa gara sono un solo affidamento.
  const n = new Set(peers.map((row) => row.tenderId)).size;
  return n === 1 ? one : many(n);
};

function describe(code: CheckId, row: Evidence, peers: Evidence[]) {
  switch (code) {
    case "offerte":
      return /^procedura aperta/i.test(row.procedure ?? "")
        ? "Una sola offerta in gara"
        : "Una sola offerta nella gara a inviti";
    case "termine":
      return `${offerDays(row)} giorni per le offerte, secondo ANAC`;
    case "limite": {
      const limit = directLimit(row);
      return row.total! >= limit
        ? `Affidamento diretto oltre il limite di ${formatEuro(limit)}`
        : `Affidamento diretto a ${formatEuro(Math.round((limit - row.total!) * 100) / 100)} dal limite`;
    }
    case "impresa":
      return others(
        peers,
        "Un altro affidamento diretto simile alla stessa impresa entro 12 mesi",
        (n) => `Altri ${n} affidamenti diretti simili alla stessa impresa entro 12 mesi`,
      );
    case "ravvicinati":
      return others(
        peers,
        "Un altro affidamento diretto per lo stesso progetto entro 30 giorni",
        (n) => `Altri ${n} affidamenti diretti per lo stesso progetto entro 30 giorni`,
      );
    case "modifiche":
      return row.changes?.some(({ kind }) => kind === "modifica")
        ? "Contratto modificato dopo l’affidamento"
        : "Contratto prorogato";
    case "avvio":
      return `Avvio ${daysToSignature(row)} giorni prima della firma`;
    case "importi":
      return peers.length
        ? "Stesso importo in un’altra gara"
        : `Importo insolito: ${formatEuro(row.award!)}`;
    case "valore":
      return "Valore molto più alto dei lotti simili";
    default:
      if (revocation(row)) return "Procedura annullata o revocata";
      return row.issues?.every((issue) => issue === CANCELLED_CIG_NOTE)
        ? "Codice di gara annullato"
        : "Le fonti non concordano";
  }
}

const related: Partial<Record<CheckId, typeof nearby>> = {
  ravvicinati: nearby,
  impresa: sameSupplier,
  importi: sameAmount,
};

// I confronti usano l'intero indice, anche quando il registro è filtrato.
export function contractFlags(
  journeys: Journeys,
  refs: ContractReferences,
  titles?: Map<number, string>,
) {
  const rows = contractEvidence(journeys, refs, titles);
  const rules = analyseContracts(rows, new Set(rows.map((r) => r.id)));
  const flags = new Map<number, Flag[]>();
  for (const code of signalOrder) {
    const rule = rules.find((r) => r.code === code)!;
    const pool = rule.hits.map((h) => h.row);
    for (const { row, note } of rule.hits) {
      const peers = related[code]?.(row, pool) ?? [];
      const list = flags.get(row.id) ?? [];
      list.push({ code, note, row, peers, text: describe(code, row, peers) });
      flags.set(row.id, list);
    }
  }
  return { rows, flags };
}

// Quanti contratti della selezione hanno il segnale, su quanti è possibile controllare.
export function signalCounts(rows: Evidence[], visible: Set<number>) {
  const rules = analyseContracts(rows, visible);
  const items = signalOrder.map((code) => {
    const rule = rules.find((r) => r.code === code)!;
    return {
      ...guide[code],
      code,
      method: rule.method,
      count: rule.count,
      hits: rule.hits.length,
      contracts: rule.hits.map(({ row }) => row.id),
    };
  });
  const perContract = new Map<number, number>();
  for (const { row } of rules.flatMap((r) => r.hits))
    perContract.set(row.id, (perContract.get(row.id) ?? 0) + 1);
  return {
    items,
    flagged: perContract.size,
    multiple: [...perContract.values()].filter((n) => n > 1).length,
  };
}
export type SignalItem = ReturnType<typeof signalCounts>["items"][number];
