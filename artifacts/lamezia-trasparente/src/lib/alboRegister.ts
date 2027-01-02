import registerData from "../../../../data/public/albo/registro.json";
import vocabulary from "../../../../data/public/albo/registro-voci.json";
import { isCurrent } from "./scadenze";

/**
 * Il registro dell’Albo: una riga per ogni pubblicazione vista.
 *
 * Lo scrive `scripts/albo-registro.mjs` con un vocabolario chiuso, lo stesso
 * del grafo `/data/albo-registro.jsonld`. Qui diventa pagine e collegamenti.
 */
export type AlboRecord = {
  number: string;
  start: string;
  end: string;
  kind: string;
  office?: string;
  act?: { number: string; date: string };
  topic?: string;
  cig?: string;
  detail?: number;
  source: string;
};

export const alboRegister = registerData as {
  observedAt: string;
  officialUrl: string;
  records: AlboRecord[];
};
export const ALBO_RECORDS = alboRegister.records;

type Entry = { id: string; nome: string };
const byId = <T extends Entry>(list: readonly T[]) =>
  new Map(list.map((entry) => [entry.id, entry]));
const kinds = byId(
  vocabulary.tipi as (Entry & { categoria: string; riservato?: boolean })[],
);
const offices = byId(vocabulary.uffici);
const topics = byId(vocabulary.argomenti);
export const ALBO_THEMES = vocabulary.temi;

/** Le famiglie dei filtri, nell’ordine in cui si cercano. */
export const ALBO_FAMILIES = [
  { id: "deliberazioni", label: "Delibere" },
  { id: "determinazioni", label: "Determine" },
  { id: "ordinanze", label: "Ordinanze" },
  { id: "avvisi", label: "Avvisi" },
  { id: "convocazioni_istituzionali", label: "Convocazioni" },
  { id: "edilizia_urbanistica", label: "Edilizia" },
  { id: "stato_civile", label: "Stato civile" },
  { id: "notifiche_depositi", label: "Notifiche" },
  { id: "elettorale", label: "Elezioni" },
  { id: "atti_diversi", label: "Altro" },
] as const;

export const publicationId = (number: string) =>
  `albo-${number.replace("/", "-")}`;
export const publicationHref = (record: AlboRecord) =>
  `/albo/${publicationId(record.number)}`;

const records = new Map(
  ALBO_RECORDS.map((record) => [publicationId(record.number), record]),
);
export const findPublication = (id: string | null | undefined) =>
  id ? records.get(id) : undefined;

export const kindName = (record: AlboRecord) =>
  kinds.get(record.kind)?.nome ?? "Pubblicazione";
export const familyOf = (record: AlboRecord) =>
  kinds.get(record.kind)?.categoria ?? "atti_diversi";
export const isPersonal = (record: AlboRecord) =>
  Boolean(kinds.get(record.kind)?.riservato);
export const officeName = (record: AlboRecord) =>
  record.office && offices.get(record.office)?.nome;
export const topicOf = (record: AlboRecord) =>
  record.topic ? topics.get(record.topic) : undefined;
export const themeOf = (record: AlboRecord) => topicOf(record)?.tema;
export const themeName = (id: string | undefined) =>
  ALBO_THEMES.find((theme) => theme.id === id)?.nome;

// Un permesso o una convocazione si riconosce dal tipo, non dall’argomento.
const NAMED_BY_KIND = new Set([
  "permesso-costruire",
  "convocazione-commissione",
  "convocazione-consiglio",
  "ordinanza-cimiteriale",
]);

export function publicationTitle(record: AlboRecord, approved?: string | null) {
  if (isPersonal(record)) return kindName(record);
  const subject = approved?.trim().replace(/\s+/g, " ");
  if (subject) return subject;
  return (
    (!NAMED_BY_KIND.has(record.kind) && topicOf(record)?.nome) ||
    kindName(record)
  );
}

/** «Determina n. 1702 · Patrimonio, cultura e sport» */
export function publicationLine(record: AlboRecord) {
  const title = publicationTitle(record);
  const kind = kindName(record);
  const act = record.act
    ? `${title === kind ? "N." : `${kind} n.`} ${record.act.number}`
    : title === kind
      ? null
      : kind;
  return (
    [act, officeName(record)].filter(Boolean).join(" · ") ||
    `Pubblicazione ${record.number}`
  );
}

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’`´]/g, "'")
    .toLowerCase();

// «asilo» trova anche «Asili nido», «scuola» anche «Scuole».
const stem = (word: string) =>
  /^\p{L}{5,}$/u.test(word) ? word.replace(/[aeio]$/, "") : word;

// The bundled register and vocabulary are static for the lifetime of the page.
// Cache only register fields, never queries or separately authorised titles.
const registerTexts = new WeakMap<AlboRecord, string>();

function registerText(record: AlboRecord) {
  const cached = registerTexts.get(record);
  if (cached !== undefined) return cached;
  const text = fold(
    [
      kindName(record),
      topicOf(record)?.nome,
      themeName(themeOf(record)),
      officeName(record),
      record.number,
      record.act?.number,
      record.cig,
    ].filter(Boolean).join(" "),
  );
  registerTexts.set(record, text);
  return text;
}

/** `titles` porta gli oggetti già autorizzati nell’edizione pubblica. */
export function searchPublications(
  { q = "", family = "", theme = "" },
  titles?: ReadonlyMap<string, string>,
) {
  const words = fold(q).split(/\s+/).filter(Boolean).map(stem);
  return ALBO_RECORDS.filter((record) => {
    if (family && familyOf(record) !== family) return false;
    if (theme && themeOf(record) !== theme) return false;
    if (!words.length) return true;
    const text = registerText(record);
    let title: string | undefined;
    return words.every((word) => {
      if (text.includes(word)) return true;
      if (!titles || isPersonal(record)) return false;
      // Only consult the authorised titles supplied for this specific call.
      title ??= fold(titles.get(publicationId(record.number)) ?? "");
      return title.includes(word);
    });
  });
}

/** Quanti numeri del registro comunale mancano, anno per anno e dove. */
export function registerCoverage(year: string, minimumGap = 100) {
  const numbers = ALBO_RECORDS.filter((r) => r.number.startsWith(`${year}/`))
    .map((r) => Number(r.number.slice(5)))
    .sort((a, b) => a - b);
  const last = numbers.at(-1) ?? 0;
  const gaps: [number, number][] = [];
  let expected = 1;
  for (const n of numbers) {
    if (n - expected >= minimumGap) gaps.push([expected, n - 1]);
    expected = n + 1;
  }
  return { collected: numbers.length, last, gaps };
}

const OFFICIAL_RECORD =
  "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/";

/** Il sistema da cui proviene la riga, non la data della sua ultima lettura. */
export function recordSourceLabel(record: AlboRecord) {
  if (record.source === "tinnvision") return "Archivio precedente (Tinnvision)";
  if (record.source === "jcitygov") return "Albo comunale (JCityGov)";
  return undefined;
}

/** La scheda JCityGov del Comune, finché il Comune la mostra. */
export function officialRecordHref(record: AlboRecord, now?: Date) {
  return record.source === "jcitygov" &&
    typeof record.detail === "number" &&
    Number.isSafeInteger(record.detail) &&
    record.detail > 0 &&
    isCurrent({ until: record.end }, now)
    ? OFFICIAL_RECORD + record.detail
    : null;
}

/**
 * Una seduta porta nel suo identificativo il numero di pubblicazione o quello
 * della scheda comunale: `albo-2026-2840-commissione-iv-…`.
 */
export function sessionsOf(record: AlboRecord, ids: readonly string[]) {
  const [year, number] = record.number.split("/");
  const prefixes = [number, record.detail]
    .filter(Boolean)
    .map((key) => `albo-${year}-${key}-`);
  return ids.filter((id) => prefixes.some((prefix) => id.startsWith(prefix)));
}

/** Le altre pagine del sito che parlano dello stesso atto. */
export function publicationLinks(record: AlboRecord) {
  const links: { href: string; label: string; detail: string }[] = [];
  if (record.cig)
    links.push({
      href: `/contratti?q=${record.cig}`,
      label: "Il contratto",
      detail: `CIG ${record.cig}`,
    });
  if (familyOf(record) === "deliberazioni")
    links.push({
      href: `/delibere/${publicationId(record.number)}`,
      label: "La delibera",
      detail: "Norme, seduta e decisioni sullo stesso tema",
    });
  if (familyOf(record) === "convocazioni_istituzionali")
    links.push({
      href: "/convocazioni",
      label: "Tutte le sedute",
      detail: "Consiglio e commissioni",
    });
  return links;
}

export function relatedPublications(record: AlboRecord, limit = 5) {
  if (!record.topic) return [];
  return ALBO_RECORDS.filter(
    (other) => other.topic === record.topic && other.number !== record.number,
  ).slice(0, limit);
}
