// Public roll calls only, reviewed 27 Dec 2026 against the final substantive
// vote in each council act (text copies below, originals in councilSessionJuly21).
// Recheck the named lists and totals before adding an act. Never infer a vote
// from attendance, an amendment, immediate enforceability or group membership.
// Proposal dates: notice of 17 July. Publication dates: Albo register 2026.
export const sittingId = "albo-2026-2491-consiglio-comunale-2026-07-21";
export const participants = {
  "adelaide-colosimo": "Adelaide Colosimo",
  "alessandro-saullo": "Alessandro Saullo",
  "annita-vitale": "Annita Vitale",
  "antonio-lorena": "Antonio Lorena",
  "antonio-mastroianni": "Antonio Mastroianni",
  "bernadette-serratore": "Bernadette Serratore",
  "carmelina-isa-muraca": "Carmelina Isa Muraca",
  "carmine-villella": "Carmine Villella",
  "davide-mastroianni": "Davide Mastroianni",
  "doris-lo-moro": "Doris Lo Moro",
  "fabrizio-muraca": "Fabrizio Muraca",
  "francesco-caruso": "Francesco Caruso",
  "gennarino-masi": "Gennarino Masi",
  "giancarlo-nicotera": "Giancarlo Nicotera",
  "giovanni-manuel-raso": "Giovanni Manuel Raso",
  "lidia-vescio": "Lidia Vescio",
  "maria-grandinetti": "Maria Grandinetti",
  "maria-lucia-raso": "Maria Lucia Raso",
  "mario-murone": "Mario Murone",
  "massimo-cristiano": "Massimo Cristiano",
  "matteo-folino": "Matteo Folino",
  "michele-rosato": "Michele Rosato",
  "oscar-branca": "Oscar Branca",
  "titina-caruso": "Titina Caruso",
  "salvatore-gennaro-vescio": "Salvatore Gennaro Vescio",
} as const;
export type Person = keyof typeof participants;
export const choices = [
  "Favorevole",
  "Contrario",
  "Astenuto",
  "Assente",
] as const;
export type Choice = (typeof choices)[number];
type Roll = Record<Choice, readonly Person[]>;
export type Decision = {
  proposal: number;
  proposed: string;
  number: number;
  publication: string;
  published: string;
  title: string;
  time?: string;
  roll?: Roll;
  copy?: string;
};
const firstTwo: Roll = {
  Favorevole: [
    "mario-murone",
    "francesco-caruso",
    "titina-caruso",
    "adelaide-colosimo",
    "massimo-cristiano",
    "matteo-folino",
    "maria-grandinetti",
    "antonio-lorena",
    "antonio-mastroianni",
    "carmelina-isa-muraca",
    "giovanni-manuel-raso",
    "michele-rosato",
    "alessandro-saullo",
    "salvatore-gennaro-vescio",
    "carmine-villella",
  ],
  Contrario: [
    "oscar-branca",
    "doris-lo-moro",
    "gennarino-masi",
    "fabrizio-muraca",
    "giancarlo-nicotera",
    "maria-lucia-raso",
    "bernadette-serratore",
    "lidia-vescio",
    "annita-vitale",
  ],
  Astenuto: [],
  Assente: ["davide-mastroianni"],
};
export const decisions: readonly Decision[] = [
  {
    proposal: 1839,
    proposed: "25 giu",
    number: 60,
    publication: "2026/2491",
    published: "27 lug",
    title: "Rendiconto della gestione 2025",
    time: "14:50",
    roll: firstTwo,
    copy: "https://www.delibo.it/lamezia-terme-079160/delibere/approvazione-del-rendiconto-della-gestione-per-l-esercizio-2025-ai-yrEIi305rqgBSP6-",
  },
  {
    proposal: 2073,
    proposed: "17 lug",
    number: 61,
    publication: "2026/2492",
    published: "27 lug",
    title: "Riequilibrio finanziario pluriennale",
    time: "15:26",
    roll: firstTwo,
    copy: "https://www.delibo.it/lamezia-terme-079160/delibere/ricorso-alla-procedura-di-riequilibrio-finanziario-pluriennale-ai-_x3unUTPIAFYIxte",
  },
  {
    proposal: 1719,
    proposed: "12 giu",
    number: 63,
    publication: "2026/2504",
    published: "28 lug",
    title: "Definizione agevolata dei carichi iscritti a ruolo",
    time: "19:40",
    copy: "https://www.delibo.it/lamezia-terme-079160/delibere/adesione-alla-definizione-agevolata-di-cui-all-articolo-1-commi-da-82-c2olVeFCd617X-Gp",
    roll: {
      Favorevole: [
        "mario-murone",
        "oscar-branca",
        "francesco-caruso",
        "titina-caruso",
        "adelaide-colosimo",
        "massimo-cristiano",
        "maria-grandinetti",
        "antonio-lorena",
        "antonio-mastroianni",
        "carmelina-isa-muraca",
        "giovanni-manuel-raso",
        "michele-rosato",
        "alessandro-saullo",
        "salvatore-gennaro-vescio",
        "carmine-villella",
      ],
      Contrario: [],
      Astenuto: [],
      Assente: [
        "matteo-folino",
        "doris-lo-moro",
        "gennarino-masi",
        "davide-mastroianni",
        "fabrizio-muraca",
        "giancarlo-nicotera",
        "maria-lucia-raso",
        "bernadette-serratore",
        "lidia-vescio",
        "annita-vitale",
      ],
    },
  },
  {
    proposal: 485,
    proposed: "17 feb",
    number: 62,
    publication: "2026/2503",
    published: "28 lug",
    title: "Modifica del regolamento TARI",
    // Final substantive vote (pp. 4–5), not the separate amendment
    // at 19:09 or immediate enforceability at p. 6.
    time: "19:21",
    copy: "https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_at/download_lib.php?key=0900f23080cea2a0&nome=466300_CIMUNIC-03cz26m208d.pdf#page=4",
    roll: {
      Favorevole: [
        "mario-murone",
        "francesco-caruso",
        "titina-caruso",
        "adelaide-colosimo",
        "massimo-cristiano",
        "maria-grandinetti",
        "antonio-lorena",
        "antonio-mastroianni",
        "carmelina-isa-muraca",
        "giovanni-manuel-raso",
        "michele-rosato",
        "alessandro-saullo",
        "salvatore-gennaro-vescio",
        "carmine-villella",
      ],
      Contrario: [
        "gennarino-masi",
        "bernadette-serratore",
        "lidia-vescio",
        "annita-vitale",
      ],
      Astenuto: ["oscar-branca"],
      Assente: [
        "matteo-folino",
        "doris-lo-moro",
        "davide-mastroianni",
        "fabrizio-muraca",
        "giancarlo-nicotera",
        "maria-lucia-raso",
      ],
    },
  },
];
export function voteFor(d: Decision, slug: string) {
  return choices.find((c) => d.roll?.[c].some((key) => key === slug));
}
