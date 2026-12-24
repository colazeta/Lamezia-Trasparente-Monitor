import {
  directLimit,
  ordinaryDirect,
  revocation,
  usable,
  type Evidence,
} from "./contractChecks";

// Una gara con più lotti ha un solo valore: conta una volta, anche se il filtro ne mostra un lotto.
export type LimitItem = {
  id: number;
  cig: string;
  title: string;
  total: number;
  limit: number;
  lots: number;
};
function byTender(rows: Evidence[], visible: Set<number>) {
  const tenders = new Map<string, Evidence[]>();
  for (const row of rows) {
    const key = row.tenderId ?? row.cig;
    tenders.set(key, [...(tenders.get(key) ?? []), row]);
  }
  return [...tenders.values()].flatMap((lots) => {
    const lead = lots.find((row) => visible.has(row.id));
    return lead ? [{ lead, lots: lots.length }] : [];
  });
}
const item = ({ lead, lots }: { lead: Evidence; lots: number }): LimitItem => ({
  id: lead.id,
  cig: lead.cig,
  title: lead.title,
  total: lead.total!,
  limit: directLimit(lead),
  lots,
});

// Dieci fasce, ognuna un decimo del limite. L'ultima coincide con il segnale «A ridosso del limite».
// Si lavora in centesimi: un valore pari al limite è già oltre.
export function limitSteps(rows: Evidence[], visible: Set<number>) {
  const steps: LimitItem[][] = Array.from({ length: 10 }, () => []);
  for (const entry of byTender(ordinaryDirect(usable(rows)), visible).map(item)) {
    const step = Math.floor(
      Math.round(entry.total * 1000) / (entry.limit * 100),
    );
    steps[step]?.push(entry);
  }
  for (const step of steps) step.sort((a, b) => b.total / b.limit - a.total / a.limit);
  return steps;
}

export const reasons = {
  accordo: "Ordini su accordi quadro o convenzioni già aggiudicati",
  house: "Affidamenti a società in house",
  regime: "Acquisti fuori dall’appalto ordinario, secondo ANAC",
} as const;
export type Reason = keyof typeof reasons;
function reason(row: Evidence): Reason | undefined {
  if (row.framework || /adesione/i.test(row.procedure ?? "")) return "accordo";
  if (/in house/i.test(row.procedure ?? "")) return "house";
  if (row.ordinary === false) return "regime";
  return undefined;
}

// Affidamenti senza una nuova gara che superano il limite, con il motivo se ANAC lo registra.
export function aboveLimit(rows: Evidence[], visible: Set<number>) {
  const above = rows.filter(
    (row) =>
      !row.excluded &&
      !row.cancelled &&
      !revocation(row) &&
      /^affidamento diretto/i.test(row.procedure ?? "") &&
      row.type &&
      (row.day ?? "") >= "2023-07-01" &&
      (row.total ?? 0) >= directLimit(row),
  );
  return byTender(above, visible)
    .map((entry) => ({ ...item(entry), reason: reason(entry.lead) }))
    .sort((a, b) => b.total - a.total);
}
