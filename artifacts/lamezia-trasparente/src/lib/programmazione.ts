import programme from "../../../../data/curated/programmazione/programmazione-2026-2028.json";
import comparison from "../../../../data/curated/programmazione/affidamenti-2026.json";
import type { SpendingKey } from "./contractSpending";

export type View = "lavori" | "acquisti" | "fuori";
/** 0 nel programma, 1 servizi tecnici, 2 gara avviata, 3 lavori aggiudicati. */
export type Stage = 0 | 1 | 2 | 3;

export interface LinkedContract {
  cig: string;
  title: string;
  works: boolean;
  procedure: string;
  date: string;
  lotValue: number;
  awardedValue: number | null;
  awarded: boolean;
}

export interface Item {
  id: string;
  view: View;
  title: string;
  field: SpendingKey;
  /** `null` quando la fonte riporta un importo da verificare. */
  total: number | null;
  /** Importi per riga del muro: anni per il programma, gruppi per il resto. */
  parts: readonly number[];
  kind: "lavori" | "servizi" | "forniture";
  cup: string | null;
  note: string | null;
  stage: Stage;
  contracts: readonly LinkedContract[];
  startYear?: number;
  months?: number;
  page?: number;
  cui?: string;
  isNew?: boolean;
  privateCapital?: boolean;
  /** CUP con una scheda nella sezione PNRR, anche di un progetto collegato. */
  pnrrCup?: string | null;
  date?: string;
  procedure?: string;
  awarded?: boolean;
}

export const YEAR_ROWS = ["2026", "2027", "2028", "Dopo il 2028"] as const;
export const OUTSIDE_ROWS = [
  "Oltre soglia",
  "Sotto soglia",
  "Somma urgenza",
] as const;
export const STAGES = [
  "Nel programma",
  "Servizi tecnici",
  "Gara avviata",
  "Lavori aggiudicati",
] as const;

// Ambiti assegnati da a Lumera voce per voce: la scheda ufficiale non li riporta.
const fieldLists: Partial<Record<SpendingKey, string>> = {
  mobilita:
    "L201900004 L202100002 L202100013 L201900021 L201900032 L201900033 L201900038 L202000001 L202000006 L202200001 L202600006 L201900046",
  ambiente:
    "L201900005 L201900022 L201900025 L202300005 L202300006 L202400002 L202400003 L202400004 L202600001 L202100011 L202100019 L201900026 L201900037 L201900042 L202500003 L202500006 L202500007 L202500010 L202500011 L201900045 F202600004",
  territorio:
    "L201900008 L202600002 L202600004 L202100010 L201900030 L201900023 L202000002 S202600010",
  scuola:
    "L202200005 L202600009 L202600010 L202200006 L202000004 F202600001 S202600001 F202600002 S202600003",
  sociale:
    "L202200004 L202200010 L202200014 S202600002 S202600004 S202600006 S202600007",
  comune: "L201900027 S202600009 S202600012 F202600010",
  energia: "L202200003 L202100015 F202600003",
  cultura: "L202200002 L201900009 L202500005 L202600003 S202600005",
  sport: "L202100016",
  sicurezza: "L202500004 S202600008 F202600009",
  digitale: "F202600005 F202600006 F202600007 F202600008 S202600011",
  altro: "L202500009",
};
const fields = new Map(
  Object.entries(fieldLists).flatMap(([field, ids]) =>
    ids.split(" ").map((id) => [id, field as SpendingKey] as const),
  ),
);

const contracts = new Map(
  (comparison.programmeContracts as LinkedContract[]).map((contract) => [
    contract.cig,
    contract,
  ]),
);

const byDate = (a: LinkedContract, b: LinkedContract) =>
  a.date.localeCompare(b.date);
const linked = (cigs: readonly string[]) =>
  cigs.flatMap((cig) => contracts.get(cig) ?? []).sort(byDate);

function stageOf(list: readonly LinkedContract[]): Stage {
  if (list.some((contract) => contract.works && contract.awarded)) return 3;
  if (list.some((contract) => contract.works)) return 2;
  return list.length ? 1 : 0;
}

const typographic = (text: string) => text.replaceAll("'", "’");
export const itemId = (cui: string) => cui[0] + cui.slice(-9);

const works: Item[] = programme.works.map((work) => {
  const id = itemId(work.cui);
  const list = linked(work.links.cigs);
  return {
    id,
    view: "lavori",
    title: typographic(work.title),
    field: fields.get(id) ?? "altro",
    total: work.total,
    parts: [work.amounts["2026"], work.amounts["2027"], work.amounts["2028"], 0],
    kind: "lavori",
    cup: work.cup,
    note: work.note && typographic(work.note),
    stage: stageOf(list),
    contracts: list,
    startYear: work.startYear,
    page: work.page,
    cui: work.cui,
    isNew: work.change === "nuovo",
    privateCapital: work.privateCapital > 0,
    pnrrCup: work.links.relatedProjectCup ?? (work.links.pnrr ? work.cup : null),
  };
});

// Alcuni acquisti non hanno CUP: il legame è per oggetto ed è dichiarato.
const bySubject = (cui: string) =>
  comparison.coverage.linked.flatMap((row) =>
    "cui" in row && row.cui === cui ? [row.cig] : [],
  );
const purchases: Item[] = programme.purchases.map((purchase) => {
  const id = itemId(purchase.cui);
  const list = linked([...purchase.links.cigs, ...bySubject(purchase.cui)]);
  return {
    id,
    view: "acquisti",
    title: typographic(purchase.title),
    field: fields.get(id) ?? "altro",
    total: purchase.total,
    parts: [
      purchase.amounts["2026"],
      purchase.amounts["2027"],
      purchase.amounts["2028"],
      purchase.amounts.later,
    ],
    kind: purchase.kind as "servizi" | "forniture",
    cup: purchase.cup,
    note: purchase.note && typographic(purchase.note),
    stage: 0,
    contracts: list,
    startYear: purchase.startYear,
    months: purchase.durationMonths,
    page: purchase.page,
    cui: purchase.cui,
    pnrrCup: purchase.links.pnrr ? purchase.cup : null,
  };
});

const groups = ["oltre-soglia", "sotto-soglia", "somma-urgenza"];
const outside: Item[] = comparison.outsideProgramme.map((award) => ({
  id: award.cig,
  view: "fuori",
  title: award.title,
  field: award.field as SpendingKey,
  total: award.lotValue,
  parts: groups.map((group) =>
    group === award.group ? (award.lotValue ?? 0) : 0,
  ),
  kind: award.kind as Item["kind"],
  cup: award.cup,
  note: award.note,
  stage: 0,
  contracts: [],
  date: award.date,
  procedure: award.procedure,
  awarded: award.awarded,
}));

export const items: Record<View, readonly Item[]> = {
  lavori: works,
  acquisti: purchases,
  fuori: outside,
};
const all = new Map([...works, ...purchases, ...outside].map((i) => [i.id, i]));
export const findItem = (id: string | null) => (id ? all.get(id) : undefined);

/** Riga del muro a cui appartiene una voce fuori programma. */
export function outsideRow(item: Item) {
  const award = comparison.outsideProgramme.find((row) => row.cig === item.id);
  return award ? groups.indexOf(award.group) : -1;
}
/** Vero se la voce sta nella riga: conta anche chi ha l’importo da verificare. */
export const inRow = (item: Item, row: number) =>
  item.view === "fuori" ? outsideRow(item) === row : (item.parts[row] ?? 0) > 0;

export const amountOf = (item: Item, row: number | null = null) =>
  row === null ? (item.total ?? 0) : (item.parts[row] ?? 0);
/** Somma in centesimi, per non perdere i decimali. */
export const sum = (list: readonly Item[], row: number | null = null) =>
  list.reduce(
    (total, item) => total + Math.round(amountOf(item, row) * 100),
    0,
  ) / 100;

export const planUpdatedAt = "2026-12-21";
export const anacReadUntil = comparison.readUntil;
export const thresholds = comparison.thresholds;

const number = (value: number, digits: number) =>
  value.toLocaleString("it-IT", {
    maximumFractionDigits: digits,
    useGrouping: true,
  });
export const exactEuro = (value: number) => number(Math.round(value), 0) + " €";
export const shortEuro = (value: number) =>
  value >= 1e6
    ? number(value / 1e6, value < 1e7 ? 2 : 1) + " mln €"
    : exactEuro(value);
