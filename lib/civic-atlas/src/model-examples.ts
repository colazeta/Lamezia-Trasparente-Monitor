/** A few real links for each relation: two titles, two pages to open. Chosen
 * by a fixed rule, so an edition with the same data gives the same examples. */
type Entry = Record<string, unknown>;
export type Example = { from: Side; to: Side };
type Side = { title: string; href?: string };

const list = (v: unknown): unknown[] =>
  v == null ? [] : Array.isArray(v) ? v : [v];
const hidden = /Oggetto (non riprodotto|nella scheda)/;

function nameOf(n: Entry | undefined) {
  const title = ["dct:title", "skos:prefLabel", "schema:name"]
    .flatMap((key) => list(n?.[key]))
    .find((v): v is string => typeof v === "string" && v.trim() !== "");
  if (title) return title;
  // A publication has no title, but its number is what the Albo prints.
  const number = /^albo:(\d{4}\/\d+)$/.exec(String(n?.["dct:identifier"]))?.[1];
  return number && "Albo n. " + number;
}

/** The page that shows a node. An address inside an export is not a page, nor
 * is the identity that the atlas gives to a record shown elsewhere. */
function pageOf(n: Entry) {
  const own = String(n["@id"]);
  const url = (list(n["schema:url"])[0] as Entry | undefined)?.["@id"];
  const href = typeof url === "string" ? url : own;
  return /^https:\/\//.test(href) || (/^\/(?!\/|data\/)/.test(href) && !href.startsWith("/temi?rif="))
    ? href
    : undefined;
}

export function relationExamples(
  graph: { "@graph": Entry[] },
  properties: string[],
  size = 3,
) {
  const index = new Map(graph["@graph"].map((n) => [n["@id"], n]));
  const wanted = new Set(properties);
  // An act of the register has no title of its own: its page describes it.
  const described = new Map<string, Entry>();
  for (const n of index.values())
    if (nameOf(n) && list(n["@type"]).includes("lt:AdministrativeAct"))
      for (const about of list(n["schema:about"]) as Entry[])
        if (typeof about?.["@id"] === "string") described.set(about["@id"], n);
  function side(n: Entry): Side | undefined {
    const shown = nameOf(n) ? n : described.get(String(n["@id"]));
    const title = nameOf(shown);
    if (!shown || !title || hidden.test(title)) return;
    const href = pageOf(shown);
    return { title, ...(href && { href }) };
  }
  const found = new Map<string, (Example & { key: string })[]>();
  for (const n of index.values())
    for (const key of Object.keys(n)) {
      if (!wanted.has(key)) continue;
      const from = side(n);
      if (!from) continue;
      for (const item of list(n[key]) as Entry[]) {
        const target = index.get(item?.["@id"]);
        const to = target && side(target);
        if (!to || to.title === from.title) continue;
        found.set(key, [
          ...(found.get(key) ?? []),
          { from, to, key: n["@id"] + " " + item["@id"] },
        ]);
      }
    }
  // A title of a few words says enough and fits a phone. Then the address decides.
  const weight = ({ from, to }: Example) =>
    [from, to].reduce((sum, s) => sum + Math.abs(s.title.length - 24), 0);
  return new Map(
    [...found].map(([key, all]) => {
      const seen = new Set<string>();
      const chosen: Example[] = [];
      for (const { from, to } of all.sort(
        (a, b) => weight(a) - weight(b) || (a.key < b.key ? -1 : 1),
      )) {
        if (seen.has(from.title) || seen.has(to.title)) continue;
        seen.add(from.title).add(to.title);
        chosen.push({ from, to });
        if (chosen.length === size) break;
      }
      // One town can be the only end of a relation: then the same target recurs.
      for (const { from, to } of all) {
        if (chosen.length === size) break;
        if (seen.has(from.title)) continue;
        seen.add(from.title);
        chosen.push({ from, to });
      }
      return [key, chosen] as const;
    }),
  );
}
