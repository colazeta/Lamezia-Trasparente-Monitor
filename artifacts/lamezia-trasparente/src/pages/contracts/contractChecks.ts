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
  cancelled?: boolean;
  procedureOutcome?: string | null;
  tenderId?: string;
  framework?: string;
  type?: "Lavori" | "Servizi" | "Forniture";
  total?: number;
  ordinary?: boolean;
  deadline?: string | null;
  award?: number;
  awardDate?: string;
  operator?: string;
  started?: string;
  signed?: string;
  running?: boolean;
  changes?: { kind: "modifica" | "proroga"; label: string; date: string | null; source: string; url?: string }[];
};

const euros = new Intl.NumberFormat("it-IT", { style: "currency", useGrouping: "always", currency: "EUR" });
const day = (r: Evidence) => Date.parse(r.day || "") / 86400000;
const direct = (r: Evidence) => r.procedure?.toLowerCase() === "affidamento diretto";
const group = (r: Evidence) =>
  r.cpv && /^\d{8}(-\d)?$/.test(r.cpv) && r.procedure && Number.isFinite(day(r))
    ? [r.cpv.slice(0, 3), r.day?.slice(0, 4), r.procedure.toLowerCase()].join(" · ")
    : null;

export type CheckId = "fonti" | "ravvicinati" | "valore" | "offerte" |
  "limite" | "impresa" | "termine" | "modifiche" | "avvio" | "importi";

const works = (r: Evidence) => r.type === "Lavori";
export function nearby(row: Evidence, pool: Evidence[]) {
  // Un progetto comprende di norma sia i lavori sia i servizi tecnici: confronta solo acquisti dello stesso genere.
  return pool.filter(other => other.cup === row.cup && other.tenderId !== row.tenderId &&
    works(other) === works(row) && Math.abs(day(other) - day(row)) <= 30);
}

// Art. 50 del D.Lgs. 36/2023, in vigore per le procedure dal 1° luglio 2023.
export const directLimit = (r: Evidence) => works(r) ? 150000 : 140000;
const awardedOn = (r: Evidence) => Date.parse(r.awardDate || "") / 86400000;
const division = (r: Evidence) => r.cpv && /^\d{8}/.test(r.cpv) && !r.cpv.startsWith("99") ? r.cpv.slice(0, 2) : null;
export function sameSupplier(row: Evidence, pool: Evidence[]) {
  return pool.filter(other => other.operator === row.operator && other.tenderId !== row.tenderId &&
    division(other) === division(row) && Math.abs(awardedOn(other) - awardedOn(row)) <= 365);
}
export function sameAmount(row: Evidence, pool: Evidence[]) {
  return pool.filter(other => other.award === row.award && other.tenderId !== row.tenderId &&
    (other.awardDate === row.awardDate ||
      (!!row.operator && other.operator === row.operator && Math.abs(awardedOn(other) - awardedOn(row)) <= 30)));
}
export const offerDays = (r: Evidence) => Date.parse(r.deadline || "") / 86400000 - day(r);
export const daysToSignature = (r: Evidence) => (Date.parse(r.signed || "") - Date.parse(r.started || "")) / 86400000;

export const revocation = (r: Evidence) =>
  /^(?:ANNULLAT|REVOCAT)/i.test(r.procedureOutcome?.trim() ?? "")
    ? "Esito della procedura: " + r.procedureOutcome + ". Lo stato del CIG è distinto."
    : undefined;

const distinct = (input: Evidence[]) => [...new Map(input.map(r => [r.cig, r])).values()];
export const usable = (input: Evidence[]) =>
  distinct(input).filter(r => !revocation(r) && !r.excluded && !r.issues?.length);
// La stessa base per il segnale «limite» e per il grafico della vista «Con o senza gara».
export const ordinaryDirect = (clean: Evidence[]) =>
  clean.filter(r => direct(r) && !r.framework && r.ordinary && r.type && r.total && r.total > 0 &&
    (r.day ?? "") >= "2023-07-01");

export function analyseContracts(input: Evidence[], visible: Set<number>) {
  const all = distinct(input);
  const clean = usable(input);
  const projects = clean.filter(r => direct(r) && !r.framework && r.tenderId &&
    /^[A-Z0-9]{15}$/.test(r.cup || "") && Number.isFinite(day(r)));
  const lots = clean.filter(r => !r.framework && group(r) && r.lot && r.lot > 0 && Number.isFinite(r.lot));
  const competitive = clean.filter(r => /^procedura (?:aperta|ristretta|negoziata)/i.test(r.procedure ?? "") &&
    Number.isInteger(r.bidders) && (r.bidders ?? 0) > 0);
  const limited = ordinaryDirect(clean);
  const suppliers = clean.filter(r => direct(r) && !r.framework && r.operator && r.tenderId && division(r) &&
    (r.award ?? 0) >= 5000 && Number.isFinite(awardedOn(r)));
  const tenders = clean.filter(r => /^procedura aperta/i.test(r.procedure ?? "") && offerDays(r) > 0);
  const running = clean.filter(r => r.running);
  const timed = clean.filter(r => Number.isFinite(daysToSignature(r)));
  const priced = clean.filter(r => r.award && r.award > 0 && r.tenderId);
  const plural = (n: number) => n === 1 ? "altro CIG " : "altri CIG ";
  const list = (rows: Evidence[]) => rows.map(x => x.cig).join(", ");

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
      r => [...(r.issues ?? []), revocation(r)].filter(Boolean).join(" ")),
    rule("ravvicinati", "Affidamenti ravvicinati", "Stesso CUP, affidamenti diretti di gare diverse pubblicati entro 30 giorni. I lavori si confrontano con i lavori, i servizi con servizi e forniture. Escluse le adesioni note ad accordi quadro. Verifica gli oggetti dei lotti.",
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
    rule("offerte", "Un solo offerente", "Procedure aperte, ristrette e negoziate con numero di offerenti noto e positivo. Consulta il verbale di gara per le condizioni di partecipazione.",
      competitive, r => r.bidders === 1 ? r.procedure + " · 1 offerente registrato" : undefined),
    rule("limite", "Affidamenti diretti vicino o oltre il limite", "Affidamenti diretti ordinari pubblicati dal 1° luglio 2023, sull’importo complessivo di gara ANAC. Limite dell’art. 50 del D.Lgs. 36/2023: 150.000 € per i lavori, 140.000 € per servizi e forniture. Il segnale parte dal 90% del limite. Esclusi accordi quadro, settori speciali e contratti esclusi.",
      limited, r => r.total! >= directLimit(r) * .9 ? "Valore di gara " + euros.format(r.total!) + " · limite " + euros.format(directLimit(r)) : undefined),
    rule("impresa", "Affidamenti ripetuti alla stessa impresa", "Affidamenti diretti da almeno 5.000 € alla stessa impresa, in gare diverse, con la stessa divisione CPV (2 cifre) e aggiudicati entro 12 mesi, per almeno 40.000 € in tutto. Solo imprese identificate negli archivi ANAC. Esclusi gli accordi quadro noti.",
      suppliers, r => {
        const peers = sameSupplier(r, suppliers);
        const total = [r, ...peers].reduce((sum, x) => sum + x.award!, 0);
        return peers.length && total >= 40000 ? "Divisione CPV " + division(r) + " · aggiudicazione " + r.awardDate + " · " + plural(peers.length) + list(peers) : undefined;
      }),
    rule("termine", "Poco tempo per partecipare", "Procedure aperte con date note. Conta i giorni fra la pubblicazione registrata da ANAC e il termine per le offerte. Il segnale parte da 15 giorni o meno. La data ANAC può seguire la pubblicazione del bando.",
      tenders, r => offerDays(r) <= 15 ? offerDays(r) + " giorni · pubblicazione " + r.day + " · termine " + r.deadline : undefined),
    rule("modifiche", "Contratti modificati o prorogati", "Contratti con firma o esecuzione documentata. Cerca varianti, modifiche e proroghe datate negli atti comunali o in ANAC. Un atto non raccolto non risulta.",
      running, r => r.changes?.length ? r.changes.map(c => c.label + (c.date ? " (" + c.date + ")" : "") + " · " + c.source).join(" · ") : undefined),
    rule("avvio", "Avvio prima della firma", "Contratti con data di avvio o consegna e data di firma. Il segnale parte da oltre 60 giorni di distanza. Un CIG può comprendere più prestazioni e più contratti.",
      timed, r => daysToSignature(r) > 60 ? "Avvio " + r.started + " · firma " + r.signed + " · " + daysToSignature(r) + " giorni" : undefined),
    rule("importi", "Importi da ricontrollare", "Aggiudicazioni con importo noto. Cerca lo stesso importo in gare diverse, nello stesso giorno oppure alla stessa impresa entro 30 giorni, e gli importi sotto 100 €.",
      priced, r => {
        const peers = r.award! >= 5000 ? sameAmount(r, priced) : [];
        return peers.length ? euros.format(r.award!) + " · " + plural(peers.length) + list(peers)
          : r.award! < 100 ? "Aggiudicazione " + euros.format(r.award!) : undefined;
      }),
  ];
}
