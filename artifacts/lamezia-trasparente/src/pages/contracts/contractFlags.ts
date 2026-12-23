import type { ContractReferences } from "@/lib/contractIndex";
import type { Journeys } from "@/lib/contractJourney";
import { CANCELLED_CIG_NOTE } from "@/lib/contractTender";
import { analyseContracts, revocation, nearby, type CheckId, type Evidence } from "./contractChecks";
import { contractEvidence } from "./contractEvidence";
import { guide, signalOrder } from "./signalGuide";

export type Flag = { code: CheckId; text: string; note: string; row: Evidence; peers: Evidence[] };

function describe(code: CheckId, row: Evidence, peers: Evidence[]) {
  if (code === "offerte") return "Una sola offerta in gara";
  if (code === "ravvicinati")
    return peers.length === 1
      ? "Un altro affidamento diretto per lo stesso progetto entro 30 giorni"
      : `Altri ${peers.length} affidamenti diretti per lo stesso progetto entro 30 giorni`;
  if (code === "valore") return "Valore molto più alto dei lotti simili";
  if (revocation(row)) return "Procedura annullata o revocata";
  return row.issues?.every((issue) => issue === CANCELLED_CIG_NOTE)
    ? "Codice di gara annullato"
    : "Le fonti non concordano";
}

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
      const peers =
        code === "ravvicinati"
          ? nearby(row, pool).sort((a, b) => (a.day ?? "").localeCompare(b.day ?? ""))
          : [];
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
    return { ...guide[code], code, method: rule.method, count: rule.count, hits: rule.hits.length };
  });
  const flagged = new Set(rules.flatMap((r) => r.hits.map((h) => h.row.id))).size;
  return { items, flagged };
}
export type SignalItem = ReturnType<typeof signalCounts>["items"][number];
