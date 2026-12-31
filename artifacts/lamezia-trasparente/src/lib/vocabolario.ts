import {
  entries,
  readings,
  sources,
  type Entry,
  type Reading,
  type Reference,
} from "@/data/vocabolario";

export const dictionaryPath = "/vocabolario";
export const genres = [...new Set(readings.map((t) => t.genre))];
export const sayingGenres = ["Proverbio", "Detto", "Modo di dire"];
export const sayings = readings.filter((t) => sayingGenres.includes(t.genre));
export const topics = [
  ...new Set(sayings.flatMap((t) => (t.saying ? [t.saying.topic] : []))),
].sort((a, b) => a.localeCompare(b, "it"));
export const sourceUrl = (ref: Reference) =>
  sources[ref.source].url + (ref.page ? "#page=" + ref.page : "");

export function normalise(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase("it")
    .replace(/['’‘ʼ᾿]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export const wordById = new Map(entries.map((e) => [e.id, e]));
export const textsFor = (id: string) =>
  readings.filter((t) => t.area !== null && t.words.includes(id));
export const parallelsFor = (id: string) =>
  readings.filter((t) => t.area === null && Object.hasOwn(t.parallels, id));
export const readingLabel = (t: Reading) => t.genre;
export const readingKeys = (t: Reading) =>
  t.area === null ? Object.keys(t.parallels) : t.words;
export function formsIn(t: Reading, entry: Entry) {
  const matching = entry.forms.filter(
    (f) => f.source === t.source && f.area === t.area && f.kind !== "Glossa",
  );
  // A named work takes precedence over unassigned occurrences in the same collection.
  const specific = matching.filter((f) => f.readingId === t.id);
  return specific.length ? specific : matching.filter((f) => !f.readingId);
}
/** Le grafie delle fonti, una volta sola. L’area resta nei dati, non in pagina. */
export const spellingsOf = (entry: Entry) => [
  ...new Set(entry.forms.map((f) => f.spelling)),
];
export const displayForms = (entry: Entry) =>
  [
    ...new Set([
      entry.lemma,
      ...entry.forms
        .filter((f) => f.detail === "Variante locale")
        .map((f) => f.spelling),
    ]),
  ].join(" · ");

export type Item = Entry | Reading;
const isText = (item: Item): item is Reading => "genre" in item;
export const itemKey = (item: Item) => (isText(item) ? "testo" : "voce");
export function indexLabel(item: Item, italian = false) {
  if (isText(item)) return [item.title, readingLabel(item)];
  const forms = displayForms(item);
  return italian ? [item.italian, forms] : [forms, item.italian];
}

function searchFields(item: Item) {
  return (
    isText(item)
      ? [
          item.title,
          item.byline,
          item.genre,
          item.excerpt ?? "",
          item.meaning,
          item.saying?.translation ?? "",
          item.saying?.topic ?? "",
          item.saying?.example ?? "",
          ...readingKeys(item).flatMap((id) => {
            const word = wordById.get(id)!;
            return item.area === null
              ? [item.parallels[id], word.italian]
              : [
                  word.lemma,
                  word.italian,
                  ...formsIn(item, word).map((f) => f.spelling),
                ];
          }),
        ]
      : [
          item.lemma,
          item.italian,
          ...item.forms.map((f) => f.spelling),
          ...(item.origins?.flatMap((o) => [o.language, o.term]) ?? []),
        ]
  ).map(normalise);
}

const fields = new Map<Item, string[]>(
  [...entries, ...readings].map((item) => [item, searchFields(item)]),
);
// Static entries are searched on each keystroke. Normalise these strings once.
const definitions = new Map(entries.map((e) => [e, normalise(e.definition)]));
const labels = new Map<Item, string[]>(
  [...entries, ...readings].map((item) => [item, indexLabel(item)]),
);
const sortKeys = new Map(
  [...labels].map(([item, pair]) => [item, pair.map(normalise)]),
);
function rank(item: Item, q: string) {
  if (!q) return 0;
  const values = fields.get(item)!;
  // An exact title takes precedence over a word linked from another work.
  if (isText(item) && values[0] === q) return 0;
  if (values.includes(q)) return isText(item) ? 0.5 : 0;
  if (values.some((v) => v.startsWith(q))) return 1;
  if (values.some((v) => v.includes(q))) return 2;
  return !isText(item) && definitions.get(item)!.includes(q) ? 3 : -1;
}

export function dictionaryView(params: URLSearchParams) {
  const proverbs = params.get("vista") === "proverbi";
  const topic = proverbs
    ? topics.find((t) => t === params.get("tema"))
    : undefined;
  const texts =
    proverbs || params.has("testo") || params.get("vista") === "testi";
  const italian = !texts && params.get("ordine") === "italiano";
  const genre = texts
    ? (proverbs ? sayingGenres : genres).find((g) => g === params.get("genere"))
    : undefined;
  const query = params.get("q") || "";
  const q = normalise(query);
  const items: Item[] = proverbs ? sayings : texts ? readings : entries;
  const rows = items
    .filter(
      (item) =>
        !isText(item) ||
        ((!genre || item.genre === genre) &&
          (!topic || item.saying?.topic === topic)),
    )
    .map((item) => ({ item, score: rank(item, q) }))
    .filter(({ score }) => score >= 0)
    .map(({ item, score }) => {
      const [label, sub] =
        proverbs && isText(item) && item.excerpt
          ? [item.excerpt, item.saying?.translation ?? ""]
          : italian
            ? indexLabel(item, italian)
            : labels.get(item)!;
      const sortKey = proverbs
        ? normalise(label)
        : sortKeys.get(item)![italian ? 1 : 0];
      return {
        item,
        label,
        sub,
        sortKey,
        initial: sortKey[0].toUpperCase(),
        score,
      };
    })
    .sort(
      (a, b) => a.score - b.score || a.sortKey.localeCompare(b.sortKey, "it"),
    );
  const letters = [...new Set(rows.map((r) => r.initial))].sort();
  const letter = proverbs
    ? undefined
    : letters.find((l) => l === params.get("iniziale"));
  const results = rows.filter((r) => !letter || letter === r.initial);
  const id = params.get(texts ? "testo" : "voce");
  const requested = results.find((r) => r.item.id === id);
  // Open with a documented comparison on a first visit.
  const first =
    !texts && !q && !letter && !italian
      ? results.find((r) => r.item.id === "atu")
      : undefined;
  const selected = (requested || first || results[0])?.item;
  return {
    texts,
    proverbs,
    topic,
    italian,
    genre,
    query,
    letters,
    letter,
    results,
    selected,
    unavailable: !!id && !requested,
  };
}
