import { contractPlan } from "../../lib/contractPlans";
import type { ContractReferences } from "../../lib/contractIndex";
import { eventTitle, inPhase, isCancelled, type Journey, type Journeys } from "../../lib/contractJourney";
import { analyseContracts, nearby, type Evidence } from "./contractChecks";

// Solo eventi del CIG. Quelli del progetto (CUP) fanno da contesto e non lo descrivono.
function timing(journey: Journey) {
  const events = journey.events.filter((e) => !e.context);
  const first = (...kinds: string[]) =>
    events
      .flatMap((e) => (e.date && e.kinds.some((k) => kinds.includes(k)) ? e.date.slice(0, 10) : []))
      .sort()[0];
  const changes = events
    .filter((e) => e.kinds.includes("change") || e.kinds.includes("extension"))
    .sort((a, b) => (a.date ?? "z").localeCompare(b.date ?? "z"))
    .map((e) => ({
      kind: e.kinds.includes("change") ? ("modifica" as const) : ("proroga" as const),
      label: eventTitle(e),
      date: e.date?.slice(0, 10) ?? null,
      source: e.source,
      url: e.url ?? e.archive,
    }));
  const signed = first("signature");
  return {
    started: first("start", "delivery"),
    signed,
    running: !!signed || inPhase(journey, "esecuzione") || inPhase(journey, "chiusura"),
    changes,
  };
}

// Un'unica proiezione per la selezione in Contratti e il monitor sull'intero indice.
export function contractEvidence(
  journeys: Journeys,
  refs: ContractReferences,
  titles = new Map<number, string>(),
): Evidence[] {
  return Object.entries(journeys).map(([cig, j]) => {
    const ref = refs[cig];
    return {
      cig,
      id: j.id,
      title: j.headline || titles.get(j.id) || ref?.title || cig,
      cup: j.cup,
      day: ref?.publication,
      cpv: ref?.cpvCode,
      lot: ref?.tender,
      tenderId: ref?.tenderId,
      framework: ref?.frameworkCig,
      procedure: ref?.procedure,
      issues: ref?.discrepancies,
      procedureOutcome: j.outcome,
      bidders: j.tenderers,
      type: ref?.contractType,
      total: ref?.tenderTotal,
      ordinary: ref?.ordinaryProcurement,
      deadline: ref?.deadline,
      award: j.awardAmount,
      awardDate: j.awardDate,
      operator: ref?.suppliers?.length === 1 && ref.suppliers[0].solo ? ref.suppliers[0].key : undefined,
      ...timing(j),
      excluded: j.withheld || isCancelled(j),
      cancelled: ref?.cancelled,
    };
  });
}

// Solo in generazione. Nessun titolo libero, nominativo o ID numerico del backend.
export function contractSignals(journeys: Journeys, refs: ContractReferences, generatedAt: string) {
  const rows = contractEvidence(journeys, refs);
  const rules = analyseContracts(rows, new Set(rows.map((r) => r.id)));
  return {
    version: 1,
    generatedAt,
    rules: rules.map(({ hits, ...rule }) => {
      const pool = hits.map((h) => h.row);
      return {
        ...rule,
        hits: hits.map(({ row, note }) => ({
          cig: row.cig,
          day: row.day,
          category: refs[row.cig]?.cpvDescription,
          checked: refs[row.cig]?.checkedAt?.slice(0, 10),
          note,
          ...(rule.code === "ravvicinati"
            ? {
                project: {
                  cup: row.cup!,
                  cpv: row.cpv,
                  lot: row.lot,
                  title:
                    contractPlan(row.cig)?.cup === row.cup ? contractPlan(row.cig)?.title : undefined,
                  plans: journeys[row.cig].events.flatMap((e) =>
                    e.context && e.kinds.includes("programme") && e.url && e.date
                      ? [{ titolo: e.label || "Programmazione del progetto", url: e.url, data: e.date }]
                      : [],
                  ),
                  peers: nearby(row, pool)
                    .map((r) => r.cig)
                    .sort(),
                },
              }
            : {}),
        })),
      };
    }),
  };
}

export type Signals = ReturnType<typeof contractSignals>;
