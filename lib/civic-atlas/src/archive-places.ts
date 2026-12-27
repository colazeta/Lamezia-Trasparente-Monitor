import { resolveMentions, type GeoMatch } from "./geography";
import { publicLink } from "./index";

export const methods = {
  sede: "Sede in programma",
  zona: "Zona indicata",
  indirizzo: "Indirizzo della sede",
  memoria: "Luogo dell’episodio",
  titolo: "Menzione nel titolo",
  fermata: "Nome di fermata o riferimento della linea",
  tratto: "Riferimento nella scheda del percorso",
  cronaca: "Luogo riportato nell’inventario",
  progetto: "Codice unico del progetto",
  contratto: "Codice identificativo della gara",
  sezione: "Sezione di censimento",
  seggio: "Sede o accesso al seggio nelle comunali del 2025",
  stradario: "Stradario elettorale 2020, senza attribuzione del civico",
  serie: "Ambito della serie statistica",
} as const;
type Method = keyof typeof methods;
type Entry = { id: string; title: string; href: string; source?: string };
type Anchor = { id: string; method: Method };
export type ArchiveReference = Entry & { archive: string; links: Anchor[] };
export type ArchiveIndex = {
  references: ArchiveReference[];
  coverage: Record<
    string,
    { label: string; examined: number; linked: number; ambiguous: number }
  >;
};

// Only public projections enter this builder. Never use a location inferred from
// the parent of a place, a person, a publisher or the seat of an organisation.
export function archiveBuilder(places: Record<string, GeoMatch>) {
  const index: ArchiveIndex = { references: [], coverage: {} };
  const seen = new Set<string>();
  function archive(key: string, label: string) {
    if (Object.hasOwn(index.coverage, key))
      throw Error("Duplicate archive " + key);
    const count = (index.coverage[key] = {
      label,
      examined: 0,
      linked: 0,
      ambiguous: 0,
    });
    return (
      item: Entry,
      extract: (
        add: (method: Method, id: string) => void,
        match: (method: Method, text: string) => void,
      ) => void,
    ) => {
      const uid = key + ":" + item.id;
      if (!item.id || seen.has(uid))
        throw Error("Duplicate or empty archive ID " + uid);
      seen.add(uid);
      count.examined++;
      if (
        !item.title.trim() ||
        !publicLink(item.href) ||
        (item.source && !publicLink(item.source))
      )
        return;
      const links = new Map<string, Anchor>();
      function add(method: Method, id: string) {
        if (!Object.hasOwn(places, id))
          throw Error("Unknown place in " + uid + " " + id);
        if (!links.has(id)) links.set(id, { id, method });
      }
      let ambiguous = false;
      extract(add, (method, text) => {
        const result = resolveMentions(text);
        if (result.ambiguous.length) {
          ambiguous = true;
          return;
        }
        for (const p of result.matches) if (places[p.id]) add(method, p.id);
      });
      if (ambiguous) count.ambiguous++;
      if (!links.size) return;
      count.linked++;
      // Whitelist the public fields even when a caller passes a larger object.
      index.references.push({
        archive: key,
        id: item.id,
        title: item.title,
        href: item.href,
        source: item.source,
        links: [...links.values()],
      });
    };
  }
  return { archive, index };
}
