import type { Contract } from "@workspace/api-client-react";
import type { ContractReference } from "./contractIndex";
import {
  isCancelled,
  milestone,
  type Journey,
  type Kind,
} from "./contractJourney";
import { spendingCategory, spendingLabels } from "./contractSpending";
import { procurementHeading, procurementText } from "./procurementText";

export const stageLabels = {
  procedura: "Preparazione e gara",
  affidamento: "Affidamento",
  stipula: "Stipula",
  esecuzione: "Esecuzione",
  chiusura: "Chiusura",
  interrotta: "Esito senza aggiudicazione",
  altro: "Fase da determinare",
} as const;
export type Stage = keyof typeof stageLabels;
export const typeLabels = {
  lavori: "Lavori",
  servizi: "Servizi",
  forniture: "Forniture",
  altro: "Tipo da determinare",
} as const;
type PurchaseType = keyof typeof typeLabels;

export function procedureName(value?: string | null) {
  const name = value
    ?.replace(/^(?:ANAC|Albo)\s*[:·]\s*/i, "")
    .replace(/ dichiarat[ao] nell['’]atto$/i, "")
    .trim();
  return name && !/^Non (?:determinabile|disponibile|indicat)/i.test(name)
    ? name
    : null;
}

export function cpvLabel(description?: string | null) {
  return description ? procurementHeading(procurementText(description)) : null;
}

// «Servizi», «Determina comunale» o un numero di gara non dicono che cosa si compra.
const lotCode = /^\d{5,}\s*-\s*lotto\s+(\d+)$/i;
const vague = (title: string) =>
  lotCode.test(title) || /^(?:Determina comunale|Servizi|Lavori|Fornitur[ae])$/i.test(title);

// Il CUP ha già il suo posto nella scheda. Nel titolo spezza la lettura.
const withoutCup = (title: string) =>
  title
    .replace(/[\s.,;–-]*\bCUP\b[\s.:]*[A-Z]\d{2}[A-Z0-9]{12}\b[\s.,;–-]*/gi, " · ")
    .replace(/^ · | · $/g, "");

export function plainTitle(
  title: string,
  anacTitle: string | null | undefined,
  cpvDescription: string | null | undefined,
  type: PurchaseType,
  alboSubject?: string | null,
  projectContextTitle?: string | null,
): { title: string; source: "oggetto" | "anac" | "cpv" | "albo" | "context" | null } {
  if (!vague(title))
    return {
      title: withoutCup(title),
      source: title === anacTitle ? "anac" : "oggetto",
    };
  if (anacTitle && !vague(anacTitle))
    return { title: withoutCup(anacTitle), source: "anac" };
  const cpv = cpvLabel(cpvDescription);
  if (cpv) {
    const lot = title.match(lotCode)?.[1];
    return { title: lot ? `${cpv} · lotto ${lot}` : cpv, source: "cpv" };
  }
  // The regional decree identifies the investment, not the lot object.
  // A coarse Albo topic must not override this exact contextual reference.
  if (projectContextTitle)
    return { title: "Atto collegato al progetto · " + projectContextTitle, source: "context" };
  if (alboSubject) return { title: alboSubject, source: "albo" };
  return {
    title:
      type === "altro"
        ? "Oggetto da leggere nell’atto"
        : `${typeLabels[type]}, oggetto da leggere nell’atto`,
    source: null,
  };
}

function purchaseType(
  code: string | null | undefined,
  title: string,
): PurchaseType {
  const prefix = code?.trim().match(/^(\d{2})\d{6}(?:-\d)?$/)?.[1];
  const division = Number(prefix);
  if (division === 45) return "lavori";
  if ((division >= 3 && division <= 44) || division === 48) return "forniture";
  if (division >= 50 && division <= 98) return "servizi";
  // With no usable CPV only explicit, unambiguous objects qualify.
  const possible: PurchaseType[] = [];
  if (/\b(?:lavori|opere edili|costruzione)\b/i.test(title))
    possible.push("lavori");
  if (/\b(?:fornitur[ae]|acquisto|noleggio)\b/i.test(title))
    possible.push("forniture");
  if (
    /\b(?:servizi(?:o)?|gestione dei nidi|mensa scolastica|incarico professionale|progettazione)\b/i.test(
      title,
    )
  )
    possible.push("servizi");
  return possible.length === 1 ? possible[0] : "altro";
}

// A project associated via CUP can contextualise a contract but cannot
// advance the CIG, or change the year of its most recent documented event.
function stageOf(journey: Journey | null, steps: Set<Kind>): Stage {
  if (journey && isCancelled(journey)) return "interrotta";
  const phases = new Set([...steps].map((k) => milestone[k][0]));
  if (phases.has("chiusura")) return "chiusura";
  if (phases.has("esecuzione")) return "esecuzione";
  if (steps.has("signature")) return "stipula";
  if (steps.has("award") || journey?.outcome === "AGGIUDICATA")
    return "affidamento";
  if (
    phases.has("procedura") ||
    phases.has("progetto") ||
    phases.has("programma")
  )
    return "procedura";
  return "altro";
}
const shortNames: Partial<Record<Kind, string>> = {
  allocation: "Impegno di spesa",
  creation: "Creazione CIG",
  perfected: "Perfezionamento CIG",
  invitation: "Invito",
  programme: "Programmazione",
  design: "Progetto",
  decision: "Decisione di contrarre",
  publication: "Pubblicazione",
  selection: "Avvio procedura",
  checks: "Verifiche",
  outcome: "Esito",
  award: "Affidamento",
  signature: "Stipula",
  start: "Avvio",
  urgent: "Consegna urgente",
  delivery: "Consegna",
  executionChecks: "Verifiche",
  progress: "Avanzamento",
  subcontract: "Subappalto",
  change: "Modifica",
  extension: "Proroga",
  commitment: "Impegno",
  partial: "Fine parziale",
  completion: "Ultimazione",
  earlyEnd: "Fine anticipata",
  inspection: "Collaudo",
  regularExecution: "Regolare esecuzione",
};
function priority(k: Kind) {
  if (k === "other") return 0;
  if (k === "publication") return 1;
  if (k === "outcome") return 2;
  return Object.keys(milestone).indexOf(k) + 3;
}
export function contractProcess(
  contract: Contract,
  journey: Journey | null,
  ref?: ContractReference | null,
) {
  const category = spendingCategory({
    title: contract.title,
    headline: journey?.headline,
    anacTitle: journey?.anacTitle,
    description: contract.description,
    cpvCode: ref?.cpvCode,
    cpvDescription: ref?.cpvDescription,
  });
  const title = (journey?.headline || contract.title).replace(
    /\s*\(ANAC\)$/i,
    "",
  );
  const type: PurchaseType = ref?.contractType
    ? (
        {
          Lavori: "lavori",
          Servizi: "servizi",
          Forniture: "forniture",
        } as const
      )[ref.contractType]
    : purchaseType(
        ref?.cpvCode,
        title + " " + (journey?.anacTitle || contract.title),
      );
  const steps = new Set<Kind>();
  let lastDay: string | null = null;
  let latest: Kind = "other";
  let dateLabel: string | undefined;
  for (const event of journey?.events ?? []) {
    if (event.context) continue;
    const day = event.date?.slice(0, 10);
    for (const step of event.kinds) {
      steps.add(step);
      if (
        day &&
        (!lastDay ||
          day > lastDay ||
          (day === lastDay && priority(step) > priority(latest)))
      ) {
        lastDay = day;
        latest = step;
        dateLabel =
          event.dateLabel ??
          (["completion", "partial", "outcome"].includes(step)
            ? event.label
            : undefined);
      }
    }
  }
  if (!lastDay) {
    lastDay = ref
      ? ref.day
      : journey
        ? null
        : (contract.awardDate?.slice(0, 10) ?? null);
    if (lastDay && lastDay === ref?.publication) latest = "publication";
  }
  const stage = stageOf(journey, steps);
  const heading = plainTitle(
    title, journey?.anacTitle, ref?.cpvDescription, type, ref?.subject,
    journey?.regionalProject?.title,
  );
  return {
    title: heading.title,
    titleSource: heading.source,
    cpvLabel: cpvLabel(ref?.cpvDescription),
    category,
    categoryLabel: spendingLabels[category],
    type,
    typeLabel: typeLabels[type],
    stage,
    stageLabel: stageLabels[stage],
    lastDay,
    lastLabel: lastDay
      ? (dateLabel ?? shortNames[latest] ?? milestone[latest][1])
      : "Data non disponibile",
    method:
      procedureName(journey?.localMethod) ??
      procedureName(journey?.method) ??
      procedureName(ref?.procedure) ??
      procedureName(contract.procedureType),
    awardAmount:
      journey?.awardAmount &&
      Number.isFinite(journey.awardAmount) &&
      journey.awardAmount > 0
        ? journey.awardAmount
        : undefined,
  };
}
export type ContractProcess = ReturnType<typeof contractProcess>;

export function awardTotals(rows: { awardAmount?: number }[]) {
  let known = 0,
    cents = 0;
  for (const row of rows) {
    if (
      row.awardAmount != null &&
      Number.isFinite(row.awardAmount) &&
      row.awardAmount > 0
    ) {
      known++;
      cents += Math.round(row.awardAmount * 100);
    }
  }
  return { known, amount: known ? cents / 100 : null };
}
