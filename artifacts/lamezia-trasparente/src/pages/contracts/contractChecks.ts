export type Evidence = {
  id: number;
  cig: string;
  title: string;
  cup?: string | null;
  procedure?: string;
  cpv?: string | null;
  day?: string | null;
  lot?: number | null;
  bidders?: number;
  issues?: string[];
  excluded?: boolean;
  procedureOutcome?: string | null;
  tenderId?: string;
  framework?: string;
};

const euros = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
const day = (r: Evidence) => Date.parse(r.day || "") / 86400000;
const direct = (r: Evidence) => r.procedure?.toLowerCase() === "affidamento diretto";
const group = (r: Evidence) =>
  r.cpv && /^\d{8}(-\d)?$/.test(r.cpv) && r.procedure && Number.isFinite(day(r))
    ? [r.cpv.slice(0, 3), r.day?.slice(0, 4), r.procedure.toLowerCase()].join(" · ")
    : null;

export type CheckId = "fonti" | "ravvicinati" | "valore" | "offerte";

export function nearby(row: Evidence, pool: Evidence[]) {
  return pool.filter(other => other.cup === row.cup && other.tenderId !== row.tenderId &&
    Math.abs(day(other) - day(row)) <= 30);
}

export function analyseContracts(input: Evidence[], visible: Set<number>) {
  const all = [...new Map(input.map(r => [r.cig, r])).values()];
  const cancellation = (r: Evidence) =>
    /^(?:ANNULLAT|REVOCAT)/i.test(r.procedureOutcome?.trim() ?? "")
      ? "Esito della procedura: " + r.procedureOutcome + ". Lo stato del CIG è distinto."
      : undefined;
  const clean = all.filter(r => !cancellation(r) && !r.excluded && !r.issues?.length);
  const projects = clean.filter(r => direct(r) && !r.framework && r.tenderId &&
    /^[A-Z0-9]{15}$/.test(r.cup || "") && Number.isFinite(day(r)));
  const lots = clean.filter(r => !r.framework && group(r) && r.lot && r.lot > 0 && Number.isFinite(r.lot));
  const open = clean.filter(r => r.procedure?.toLowerCase() === "procedura aperta" &&
    Number.isInteger(r.bidders) && (r.bidders ?? 0) > 0);

  function rule(code: CheckId, label: string, method: string, pool: Evidence[], reason: (r: Evidence) => string | undefined) {
    const sample = pool.filter(r => visible.has(r.id));
    const hits = sample.flatMap(row => {
      const note = reason(row);
      return note ? [{ row, note }] : [];
    });
    return { code, label, method, count: sample.length, hits };
  }

  const values = new Map<string, number[]>();
  for (const r of lots) {
    const key = group(r)!;
    if (!values.has(key)) values.set(key, []);
    values.get(key)!.push(r.lot!);
  }
  for (const amounts of values.values()) amounts.sort((a,b) => a-b);
  const comparable = lots.filter(r => values.get(group(r)!)!.length >= 10);
  return [
    rule("fonti", "Discordanze e annullamenti", "Differenze tra fonti, CIG annullati, procedure annullate o revocate. Verifica lo stato nel fascicolo. Questi CIG sono esclusi dagli altri confronti.", all,
      r => [...(r.issues ?? []), cancellation(r)].filter(Boolean).join(" ")),
    rule("ravvicinati", "Affidamenti ravvicinati", "Stesso CUP, affidamenti diretti di gare diverse pubblicati entro 30 giorni. Escluse le adesioni note ad accordi quadro. Verifica gli oggetti dei lotti.",
      projects, r => {
        const peers = nearby(r, projects);
        return peers.length ? "CUP " + r.cup + " · " + r.day + " · altri CIG " +
          peers.map(x => x.cig + " (" + x.day + ")").join(", ") : undefined;
      }),
    rule("valore", "Lotti di valore insolito", "Escluse le adesioni note ad accordi quadro. Almeno 10 lotti positivi per gruppo CPV (3 cifre), anno di pubblicazione e procedura. Soglia esplorativa Q3 + 1,5 × (Q3 − Q1), quartili per rango superiore. Confronta quantità e durata.",
      comparable, r => {
        const amounts = values.get(group(r)!)!;
        const q1 = amounts[Math.ceil(amounts.length / 4) - 1]!;
        const q3 = amounts[Math.ceil(amounts.length * .75) - 1]!;
        const limit = q3 + 1.5 * (q3 - q1);
        return r.lot! > limit ? euros.format(r.lot!) + " · soglia " + euros.format(limit) +
          " su " + amounts.length + " lotti · CPV " + group(r) : undefined;
      }),
    rule("offerte", "Un solo offerente", "Procedure aperte con numero di offerenti noto e positivo. Consulta il verbale di gara per le condizioni di partecipazione.",
      open, r => r.bidders === 1 ? "Procedura aperta · 1 offerente registrato" : undefined),
  ];
}
