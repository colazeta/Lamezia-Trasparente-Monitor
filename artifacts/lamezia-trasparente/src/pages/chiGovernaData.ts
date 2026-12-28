import snapshot from "./chiGovernaSnapshot.json";

export type Person = {
  name: string;
  role: string;
  profile?: string | null;
  deleghe?: string[];
  origin2025?: string;
  originSource?: string;
};
export type Group = { label: string; members: Person[]; sources: string[] };
export type Source = { url: string; name: string };
export type Topic = { d: string; i: number };

// Dated, manually reviewed extract of public offices only. Reconcile the
// roll call with the municipal profiles after each change of office. Recheck
// each delegation on the linked profile and update the dates independently.
// The electoral context and profile URLs reuse data/sources/organi-istituzionali-*
// with the July succession of Vescio (the June directory predates it).
export const dates = snapshot.dates;
export const sources: Record<string, Source> = snapshot.sources;
export const executive: Person[] = snapshot.executive;

// Reconstructed public affiliations, not a register of formal council groups.
// In particular, UDC is reported for Nicotera in the 3 November session coverage.
export const blocks: Group[] = snapshot.blocks;
export const members = blocks.flatMap((block) => block.members);

export const lists: Record<string, string> = {
  "CANDIDATA SINDACA": "Candidata sindaca",
  "FRATELLI D'ITALIA": "Fratelli d’Italia",
  AZIONE: "Azione",
  "FORZA ITALIA": "Forza Italia",
  "NOI MODERATI": "Noi Moderati",
  "PARTITO DEMOCRATICO": "Partito Democratico",
  "LEGA SALVINI CALABRIA": "Lega Salvini Calabria",
  "LAMEZIA DOMANI": "Lamezia Domani",
  "PER VIVERE BENE": "Per Vivere Bene",
  "GIANPAOLO BEVILACQUA SINDACO DEL POPOLO": "Bevilacqua Sindaco del Popolo",
  "CALABRIA AZZURRA": "Calabria Azzurra",
};

// Assign seats by the list of candidacy, including replacements. Never assign
// an unknown list to the largest coalition or infer it from today's affiliation.
function coalition(label: string, origins: string[]): Group {
  return {
    label,
    members: members.filter((person) =>
      origins.includes(person.origin2025 ?? ""),
    ),
    sources: ["elezioni", "proclamazione"],
  };
}

export const elected = [
  coalition("Mario Murone", [
    "FRATELLI D'ITALIA",
    "FORZA ITALIA",
    "NOI MODERATI",
    "LEGA SALVINI CALABRIA",
    "LAMEZIA DOMANI",
    "CALABRIA AZZURRA",
  ]),
  coalition("Doris Lo Moro", [
    "CANDIDATA SINDACA",
    "PARTITO DEMOCRATICO",
    "AZIONE",
    "PER VIVERE BENE",
  ]),
  coalition("Gianpaolo Bevilacqua", [
    "GIANPAOLO BEVILACQUA SINDACO DEL POPOLO",
  ]),
];

export const topics: Topic[] = executive
  .flatMap((person, i) => (person.deleghe ?? []).map((d) => ({ d, i })))
  .sort((a, b) => a.d.localeCompare(b.d, "it"));

// Search aids only. Always return the actual political delegation, never
// a synonym as an official title or a referral to an administrative office.
const aliases: Record<string, string> = {
  "Mobilità urbana":
    "trasporto pubblico autobus bus viabilità traffico trasporti parcheggi",
  "Pubblica istruzione":
    "scuola scuole asilo asili mensa alunni scolastica scolastici scolastico scolastiche studenti didattica",
  "Politiche abitative e social housing": "case casa popolare alloggi popolari",
  "Ambiente e sicurezza ambientale": "rifiuti raccolta differenziata verde",
  "Lavori pubblici": "strada strade opere infrastrutture buche marciapiedi",
  Bilancio: "conti soldi",
  Tributi: "tari tasse imu imposte",
  "Welfare e politiche sociali": "assistenza aiuti",
  Cultura: "teatro eventi",
  Sport: "impianti sportivi stadio palestra palestre calcio",
  "Polizia locale": "vigili urbani",
  "Beni culturali": "patrimonio culturale",
  "Patrimonio e beni confiscati": "confisca",
  "Protezione civile": "emergenza emergenze",
  Personale: "assunzioni dipendenti",
  "Musei e biblioteche": "libri lettura museo biblioteca",
  "Salute e benessere": "sanità",
  "Sistemi informativi e transizione al digitale":
    "informatica internet digitale",
  "Benessere animale": "cani gatti animali",
  Cimiteri: "cimitero camposanto",
  "Politiche giovanili": "ragazzi giovani",
};

function normalize(text: string) {
  return text
    .toLocaleLowerCase("it")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const index = topics.map(({ d, i }) => ({
  title: normalize(d),
  words: normalize([d, aliases[d], executive[i].name].join(" ")).split(" "),
}));

export function searchTopics(query: string): Topic[] {
  const value = normalize(query).replace(
    /^chi si occupa (?:di|del|della|delle|dei|dello|degli|dell) /,
    "",
  );
  if (!value) return [];
  const exact = topics.filter((_, n) => index[n].title === value);
  if (exact.length) return exact;
  const terms = value.split(" ");
  return topics.filter((_, n) =>
    terms.every((term) => index[n].words.some((word) => word.startsWith(term))),
  );
}
