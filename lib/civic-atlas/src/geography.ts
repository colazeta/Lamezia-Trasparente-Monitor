import {
  locations,
  odonyms,
  provenance,
  sections,
  sheets,
  type GeoBounds,
} from "./geo-data.generated";
import {
  type SiteStreet,
  landmarks,
  neighbourhoods,
  otherPlaces,
} from "./geo-landmarks";
export { sectionAreas } from "./geo-sections";

import { displayName } from "./place-names";
export type GeoMatch = {
  sourceLabel?: string;
  nameSource?: string;
  /** Legacy statistical or declared context for existing aggregate filters only. */
  contextId?: string;
  id: string;
  label: string;
  kind:
    | "comune"
    | "zona"
    | "quartiere"
    | "frazione"
    | "localita"
    | "strada"
    | "edificio"
    | "microarea";
  /** Confidence in the textual identification, never in the intervention. */
  confidence: "alta" | "media" | "bassa";
  source: string;
  sourceUrl?: string;
  frameSource?: string;
  frameSourceUrl?: string;
  parentId?: string;
  /** Zone del catalogo in cui cade, aggiunte dal sito: docs/geo/zone-di-analisi.md */
  zoneIds?: string[];
  /** Di un vecchio comune, come Nicastro: le sue zone, con la quota di residenti. La somma fa uno. */
  townZones?: Record<string, number>;
  loc21?: string;
  sectionId?: string;
  /** Indicative INSPIRE map sheet of a public building point, not a parcel. */
  sheetId?: string;
  street?: SiteStreet;
  housingStreet?: boolean;
  /** A frame is for navigation only. No spatial join from a frame or centroid. */
  precision?: "punto" | "centroide" | "inquadratura";
  bounds?: GeoBounds;
  lat?: number;
  lon?: number;
};

type Confidence = GeoMatch["confidence"];
const rank = { alta: 3, media: 2, bassa: 1 };
const directory = new Map<string, GeoMatch>();

// Empty profiles are part of the gazetteer too. Presence in the directory
// never creates a mention. Enumerate once, in the static build only.
export function registeredPlaces(): Iterable<GeoMatch> {
  return directory.values();
}

export function geoEntity(id: string): GeoMatch | undefined {
  return directory.get(id);
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\bc\s*[./]\s*da\b/g, "contrada")
    .replace(/\bc\.\s*so\b/g, "corso")
    .replace(/\bv\.\s*le\b/g, "viale")
    .replace(/\bp\.\s*zza\b/g, "piazza")
    .replace(/\bp\.\s*le\b/g, "piazzale")
    .replace(/\bl\.\s*go\b/g, "largo")
    .replace(/\bf\.\s*lli\b/g, "fratelli")
    .replace(/\btrav\./g, "traversa ")
    .replace(/\bs\.?\s*([ps])\.?(?:\s+n[.°]?)?\s*(?=\d)/g, "s$1 ")
    .replace(/\bloc\./g, "localita ")
    .replace(/\bfraz\./g, "frazione ")
    .replace(/\b(?:sant|santa|s)\W*eufemia\b/g, "sant eufemia")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Token trie: matching cost depends on the text and the longest place name,
// not on the number of streets. Ambiguous names cannot pick a winner by order.
type Node = {
  children: Map<string, Node>;
  candidates: Map<string, Confidence>;
};
const node = (): Node => ({ children: new Map(), candidates: new Map() });
const root = node();
function alias(id: string, label: string, confidence: Confidence) {
  let branch = root;
  for (const word of normalize(label).split(" ")) {
    if (!branch.children.has(word)) branch.children.set(word, node());
    branch = branch.children.get(word)!;
  }
  const prior = branch.candidates.get(id);
  if (!prior || rank[prior] < rank[confidence])
    branch.candidates.set(id, confidence);
}

function register(entity: GeoMatch) {
  if (directory.has(entity.id)) throw new Error("Luogo duplicato " + entity.id);
  directory.set(entity.id, entity);
  // Preserve all prior forms and eligibility rules for context-sensitive
  // localities. Expanded road and building names share the original trie.
  if (entity.id.startsWith("area:") || entity.id.startsWith("edificio:")) {
    const name = displayName(entity.id, entity.label);
    if (normalize(name) !== normalize(entity.label))
      alias(entity.id, name, "media");
  }
}

const byName = new Map<string, string>();
// A statistical località is not a legal delimitation of a frazione. Only
// places expressly described as frazioni in the published local archive
// (2021 municipal premises directory and proposal geography) use that tag.
const frazioni = new Set([
  "Fronti",
  "Zangarona",
  "San Pietro Lametino",
  "Caronte",
  "Magolà",
]);
const contextual = new Set([
  "Agli",
  "Annunziata",
  "Aeroporto",
  "Carrà",
  "Censi",
  "Difesa",
  "Ficarella",
  "Fronti",
  "Frasso",
  "Marrano",
  "Maruca",
  "Mendicino",
  "Miglierina",
  "Muretto",
  "Pane",
  "Priano",
  "Risi",
  "Rotoli",
  "Santa Maria",
  "Seminario",
  "Serra",
  "Spineto",
]);
for (const [loc21, [name, bounds]] of Object.entries(locations)) {
  const id = "loc:" + loc21;
  const station = loc21 === "07916010011";
  const label = station ? "Sant’Eufemia Lamezia" : name;
  register({
    id,
    label,
    kind: station ? "quartiere" : frazioni.has(name) ? "frazione" : "localita",
    confidence: "alta",
    ...provenance.istat,
    loc21,
    bounds,
    precision: "inquadratura",
  });
  byName.set(normalize(name), id);
  // ISTAT's combined place must not hide separate mentions of the two quarters.
  if (name !== "Nicastro-Sambiase" && !contextual.has(name))
    alias(id, name, "alta");
  for (const prefix of [
    "località",
    "località di",
    "frazione",
    "frazione di",
    "zona",
    "zona di",
  ]) {
    alias(id, prefix + " " + name, "alta");
  }
  alias(id, "loc21 id " + loc21, "alta");
  if (station) alias(id, "Sant’Eufemia", "media");
}
alias("loc:07916010012", "Sant’Eufemia Vetere", "alta");
alias("loc:07916010002", "Aquafredda", "media");
alias("loc:07916010005", "a Fronti", "media");
alias("loc:07916010005", "di Fronti", "media");
alias("loc:07916010010", "S. Pietro Lametino", "media");
alias("loc:07916030011", "aeroporto di Lamezia", "alta");
alias("loc:07916030011", "aeroporto internazionale di Lamezia", "alta");
alias("loc:07916030011", "aeroporto lametino", "media");
alias("loc:07916030011", "scalo di Lamezia Terme", "media");

for (const { key, aliases, ...item } of neighbourhoods) {
  const id = "quartiere:" + key;
  const loc21 = item.parentId?.startsWith("loc:")
    ? item.parentId.slice(4)
    : undefined;
  register({
    id,
    ...item,
    loc21,
    kind: "quartiere",
    confidence: "alta",
    ...(item.lat != null && { precision: "centroide" as const }),
  });
  byName.set(normalize(item.label), id);
  for (const name of [item.label, ...(aliases ?? [])]) {
    const qualified = /^(?:rione|quartiere) (.+)$/i.exec(name);
    if (qualified) {
      // A family name such as Caruso and a church dedication such as Santa
      // Lucia require an explicit neighbourhood qualifier.
      for (const prefix of ["rione", "rione di", "quartiere", "quartiere di"])
        alias(id, prefix + " " + qualified[1], "alta");
      continue;
    }
    if (key !== "bella")
      alias(id, name, name === item.label ? "alta" : "media");
    for (const prefix of [
      "quartiere",
      "rione",
      "frazione",
      "zona",
      "località",
    ]) {
      alias(id, prefix + " " + name, "alta");
      alias(id, prefix + " di " + name, "alta");
    }
  }
}

alias("quartiere:bella", "scuola dell’infanzia di Bella", "alta");

// Omit ambiguous surname-only matches. An alias still requires the road type.
// Do not generate unrestricted "via <last word>" aliases from arbitrary titles.
const firstNames = new Set(
  (
    "antonio arturo aurelio benedetto carlo domenico edoardo enrico felice filippo francesco " +
    "gaetano giacomo giovanni giulio giuseppe leonardo luigi michele nicola paolo pietro roberto " +
    "salvatore tommaso vincenzo vittorio"
  ).split(" "),
);
const extra: Record<string, string[]> = {
  "VIA SENATORE ARTURO PERUGINI": [
    "via Perugini",
    "via A. Perugini",
    "via Arturo Perugini",
    "via Sen. Perugini",
    "via Sen. Arturo Perugini",
    "via Sen. A. Perugini",
  ],
  "VIA SANTISSIMO SALVATORE": ["via SS. Salvatore", "via SS.mo Salvatore"],
  "VIA SANTISSIMO ROSARIO": ["via SS. Rosario", "via SS.mo Rosario"],
  "VIA TOMMASO MARIA FUSCO": ["via Tommaso Fusco", "via T. M. Fusco"],
  "VIA STATTI VIGNOLA": ["via Vignola Statti"],
  "VIALE GUGLIELMO MARCONI": ["via Guglielmo Marconi"],
  "VIA EMILIO LA SCALA": ["via E. La Scala"],
  "VIA GIOVANNI DE SENSI": ["via G. De Sensi"],
  "VIA PONTE SANT'ANTONIO": ["via Ponte S. Antonio"],
  "VIA XX SETTEMBRE": ["via 20 settembre", "via venti settembre"],
  "VIA XXV APRILE": ["via 25 aprile", "via venticinque aprile"],
  "STRADA STATALE 18": [
    "SS 18",
    "Statale 18",
    "strada statale n. 18",
    "Strada statale Tirrena Inferiore",
  ],
  "PIAZZA SAN DOMENICO": ["piazzetta San Domenico", "piazza S. Domenico"],
  "VIA GIOVANNI VENTITREESIMO": ["via Giovanni XXIII", "via Giovanni 23"],
  "VIALE PRIMO MAGGIO": ["viale I maggio", "viale 1 maggio"],
  "LOCALITA' GINEPRI": ["Ginepri"],
  "LOCALITA' BELLAFEMMINA": ["Bellafemmina"],
  "CONTRADA CASTURI": ["Casturi"],
  "CONTRADA SCORDOVILLO": ["Scordovillo"],
  "CONTRADA CARIA": ["località Caria"],
  "CONTRADA CALIA": ["località Calia"],
  "VIA JEAN HENRY DUNANT": ["via Dunant", "via Jean H. Dunant"],
};
for (const [code, [label, parent, bounds]] of Object.entries(odonyms)) {
  const id = "anncsu:" + code;
  const name = normalize(label);
  const words = name.split(" ");
  const [type, first, last] = words;
  const kind =
    type === "rione"
      ? "quartiere"
      : ["localita", "contrada", "vocabolo"].includes(type)
        ? "microarea"
        : "strada";
  const parentId = parent ? byName.get(normalize(parent)) : undefined;
  if (parent && !parentId)
    throw new Error("Località ANNCSU sconosciuta " + parent);
  register({
    id,
    label,
    kind,
    parentId,
    confidence: "alta",
    ...provenance.anncsu,
    ...(bounds && { bounds, precision: "inquadratura" as const }),
  });
  // Identical place names already have a primary località entry.
  if (type === "localita" && byName.has(name.slice(9))) continue;
  if (type === "vico") alias(id, displayName(id, label), "alta");
  alias(id, name, "alta");
  if (type === "rione") {
    for (const prefix of ["rione di", "quartiere", "quartiere di"])
      alias(id, prefix + " " + name.slice(6), "media");
  }
  for (const short of extra[label] ?? []) alias(id, short, "media");
  if (
    ["via", "viale", "piazza", "corso", "largo"].includes(type) &&
    words.length === 3 &&
    firstNames.has(first) &&
    last.length >= 4
  ) {
    alias(id, type + " " + first[0] + " " + last, "media");
    alias(id, type + " " + last, "media");
  }
}
for (const { key, aliases, ...place } of otherPlaces) {
  const id = "area:" + key;
  register({ id, confidence: "media", ...place });
  alias(id, place.label, "media");
  for (const name of aliases ?? []) alias(id, name, "media");
}

for (const { key, aliases, ...place } of landmarks) {
  const id = "edificio:" + key;
  register({
    id,
    kind: "edificio",
    confidence: "alta",
    ...place,
    ...(place.lat != null && { precision: "punto" as const }),
  });
  alias(id, place.label, "alta");
  for (const name of aliases ?? []) alias(id, name, "media");
}

for (const [sectionId, [loc, bounds]] of Object.entries(sections)) {
  const n = Number(sectionId.slice(6));
  const id = "sez:" + sectionId;
  register({
    id,
    label: "Sezione censuaria " + n,
    kind: "microarea",
    confidence: "alta",
    ...provenance.istat,
    sectionId,
    bounds,
    precision: "inquadratura",
    ...(loc && { parentId: "loc:" + loc, loc21: loc }),
  });
  for (const prefix of [
    "sezione censuaria",
    "sezione di censimento",
    "sezione censimento",
    "sezione istat",
  ]) {
    for (const code of [sectionId, n, "n " + n])
      alias(id, prefix + " " + code, "alta");
  }
}
for (const [sheet, [nationalId, bounds]] of Object.entries(sheets)) {
  const id = "foglio:" + sheet;
  register({
    id,
    label: "Foglio catastale " + sheet,
    kind: "microarea",
    confidence: "alta",
    ...provenance.sheets,
    bounds,
    precision: "inquadratura",
  });
  for (const prefix of ["foglio catastale", "foglio"])
    alias(id, prefix + " " + sheet, "alta");
  alias(id, nationalId, "alta");
}
for (const place of directory.values()) {
  if (place.parentId && !directory.has(place.parentId))
    throw new Error("Ambito geografico mancante " + place.parentId);
}

function longest(words: string[], start: number) {
  let branch = root;
  let end = start;
  let match: Map<string, Confidence> | undefined;
  for (let j = start; j < words.length; j++) {
    const next = branch.children.get(words[j]);
    if (!next) break;
    branch = next;
    if (branch.candidates.size) {
      end = j;
      match = branch.candidates;
    }
  }
  return { match, end };
}

// Expand only lists anchored to a recognised street. The omitted road type
// has lower confidence. Never turn "via Roma, Sambiase" into "via Sambiase".
const roadTypes = new Map([
  ["vie", "via"],
  ["via", "via"],
  ["piazze", "piazza"],
  ["piazza", "piazza"],
  ["viali", "viale"],
  ["viale", "viale"],
  ["corsi", "corso"],
  ["corso", "corso"],
]);

function roadList(part: string, references: Map<string, GeoMatch>) {
  if (!/\b(?:vi[ea]|vial[ei]|piazz[ea]|cors[io])\b/i.test(part)) return;
  const chunks = part.split(/,|\bed?\b|\//i);
  if (chunks.length < 2) return;
  let type: string | undefined;
  for (const chunk of chunks) {
    const words = normalize(chunk).split(" ");
    const start = words.findIndex((word) => roadTypes.has(word));
    const explicit = start >= 0;
    if (explicit) type = roadTypes.get(words[start]);
    if (!type) continue;
    if (!explicit && (longest(words, 0).match || words[0] === "lamezia")) {
      type = undefined;
      continue;
    }
    const name = [type, ...words.slice(start + 1)];
    const { match, end } = longest(name, 0);
    const id = match?.size === 1 ? [...match.keys()][0] : undefined;
    const road = id?.startsWith("anncsu:") && directory.get(id);
    if (!road || road.kind !== "strada" || end !== name.length - 1) {
      type = undefined;
      continue;
    }
    if ((!explicit || words[start] !== type) && !references.has(road.id))
      references.set(road.id, { ...road, confidence: "media" });
  }
}

// In a waterway inventory "Gabella" is a stream, not the homonymous
// locality. Stop as soon as the list contains an unrecognised item.
function namedStreams(part: string) {
  const heading =
    /\b(?:torrenti|corsi d['’ ]acqua)(?: di lamezia terme)?[\s:]+/i.exec(part);
  if (!heading) return part;
  const start = heading.index + heading[0].length;
  const chunks = part.slice(start).split(/(,|\bed?\b)/i);
  for (let i = 0; i < chunks.length; i += 2) {
    const name = normalize(chunks[i]);
    if (
      !/^(?:canne|piazza|cantagalli|cottola|fella|gabella|bagni(?: di caronte)?)$/.test(
        name,
      )
    )
      break;
    chunks[i] = " torrente " + name + " ";
  }
  return part.slice(0, start) + chunks.join("");
}

/** Public metadata in, gazetteer references out. Never emit text fragments,
 * house numbers, inferred private coordinates or nearest-neighbour matches. */
export function resolveGeography(text: string): GeoMatch[] {
  return resolveMentions(text).matches;
}

// Audit ambiguity without persisting the input, matched spans or addresses.
export function resolveMentions(text: string): {
  matches: GeoMatch[];
  ambiguous: string[][];
} {
  const ambiguous: string[][] = [];
  // Reject private address contexts even if the caller failed to opt out.
  if (
    /\b(?:domiciliat[oa]|residente|domicilio|abitazione privata|sede legale)\b/i.test(
      text,
    )
  )
    return { matches: [], ambiguous };
  const references = new Map<string, GeoMatch>();
  // Hard separators prevent matches between different metadata fields.
  const body = text.replace(/\S+/g, (token) =>
    /@|https?:\/\/|www\./i.test(token) ? "·" : token,
  );
  const parts = body.split(/[·;|\n]/);
  const words = parts.flatMap((part) => {
    const phrase = normalize(namedStreams(part))
      // Only expand explicitly paired place names. "Difesa" and "Pane",
      // for example, are too ambiguous for general conjunction matching.
      .replace(
        /\blocalita serra e annunziata\b/g,
        "localita serra e localita annunziata",
      )
      .replace(
        /\bcasturi calia zangarona\b/g,
        "casturi localita calia zangarona",
      )
      .replace(
        /\blocalita acquadauzano gabella filicioni cubiti e caria\b/g,
        "localita acquadauzano gabella filicioni localita cubiti e localita caria",
      );
    return [...phrase.split(" "), ""];
  });
  for (let i = 0; i < words.length; i++) {
    const { match, end } = longest(words, i);
    if (!match) continue;
    i = end;
    const best = Math.max(
      ...Array.from(match.values(), (confidence) => rank[confidence]),
    );
    const hits = Array.from(match).filter(
      ([, confidence]) => rank[confidence] === best,
    );
    if (hits.length !== 1) {
      ambiguous.push(hits.map(([id]) => id).sort());
      continue;
    }
    const [id, confidence] = hits[0];
    const prior = references.get(id);
    if (!prior || rank[prior.confidence] < best) {
      references.set(id, { ...directory.get(id)!, confidence });
    }
  }
  for (const part of parts) roadList(part, references);
  return { matches: [...references.values()], ambiguous };
}
