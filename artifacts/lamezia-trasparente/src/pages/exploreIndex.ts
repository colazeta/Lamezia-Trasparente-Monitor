import { searchSections } from "@/components/search/sectionSearch";
import { OFF_MENU } from "@/components/layout/branches";
import {
  BRANCHES,
  PARTICIPATION,
  findBranch,
  type BranchItem,
} from "@/components/layout/branches";

export const groups = ["La città", "Il Comune", "La ricerca"];
const order = [
  "oggi",
  "mappe",
  "tradizioni",
  "chi-governa",
  "decisioni",
  "spesa",
  "osservatorio",
  "legalita",
  "dati",
];
const names: Record<string, string> = {
  oggi: "Vivere Lamezia",
  tradizioni: "Memorie",
};
// Keep the canonical inventory for old links and search, separate from the illustrated menu.
const excluded = new Set([
  "/preferiti",
  "/metodologia",
  "/beni-confiscati",
  "/legalita",
  "/natale",
]);
export const collections = order.map((slug, index) => {
  const branch = findBranch(slug)!;
  const items = branch.items.filter((item) => !excluded.has(item.href));
  if (slug === "oggi" || slug === "osservatorio") {
    const path = slug === "oggi" ? "/terzo-settore" : "/interventi-locali";
    const extra = PARTICIPATION.items.find((item) => item.href === path);
    if (extra) items.push(extra);
  }
  return {
    slug,
    index,
    label: names[slug] ?? branch.label,
    href: "/esplora/" + slug,
    items,
  };
});
const aliases: Record<string, string> = {
  "/novita": "timeline aggiornamenti rilasci funzionalità previste in lavorazione pubblicate",
  "/atlante-mobilita": "bus autobus fermate",
  "/vocabolario": "dialetto modi di dire proverbi",
  "/contratti": "gare appalti affidamenti",
  "/opendata": "dataset dati aperti",
  "/atlante-territoriale?tema=casa": "immobili prezzi casa",
};
export const clean = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
const index = BRANCHES.flatMap((b) =>
  b.items.map((item) => ({
    item,
    words: clean(
      [
        b.label,
        names[b.slug],
        item.label,
        item.description,
        aliases[item.href],
        collections.find((c) => c.items.includes(item))?.label,
      ].join(" "),
    ),
  })),
);
for (const entry of searchSections) {
  if (Object.prototype.hasOwnProperty.call(OFF_MENU, entry.href))
    index.push({
      item: { href: entry.href, label: entry.label, description: entry.group },
      words: clean(entry.label + " " + entry.keywords),
    });
}
export function matches(query: string): BranchItem[] {
  const terms = clean(query).split(/\s+/);
  return index
    .filter((row) => terms.every((t) => row.words.includes(t)))
    .map((row) => row.item);
}
