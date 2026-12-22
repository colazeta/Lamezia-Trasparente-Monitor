// Editorial selection, not a complete census. See docs/sapori-del-lametino.md.
export const checked = "2026-12-22";

export const sources = {
  decretoOlio: {
    title: "Decreto 22 luglio 2026, disciplinare della DOP «Lametia»",
    publication: "Gazzetta Ufficiale n. 175 del 30 luglio 2026, 26A03786",
    url: "https://www.gazzettaufficiale.it/eli/gu/2026/07/30/175/sg/pdf",
  },
  disciplinareVino: {
    title: "Disciplinare dei vini DOC «Lamezia»",
    publication: "Testo consolidato riprodotto da AIS Italia",
    url: "https://aisitalia.it/Disciplinari/Calabria/Lamezia.pdf",
  },
  arsac: {
    title: "DOP, IGP e PAT della Calabria",
    publication: "ARSAC, Regione Calabria",
    url: "https://www.arsacweb.it/wp-content/uploads/2023/09/Opuscolo-DOP-IGP-PAT_web.pdf",
  },
} as const;

/** Harvest window for Clementine di Calabria IGP in the ARSAC booklet: October to February. */
export function clementineInSeason(date: Date) {
  const month = date.getMonth() + 1;
  return month >= 10 || month <= 2;
}

export type Dish = {
  /** Entry id in the Vocabolario, which holds spellings and citations. */
  voce: string;
  name: string;
  text: string;
};

export const christmasEve: Dish[] = [
  {
    voce: "grispelli",
    name: "grispèlli",
    text: "Le frittelle delle feste, attese davanti alla porta dopo il canto.",
  },
  {
    voce: "crucetti",
    name: "crucètti",
    text: "Fichi secchi aperti, disposti a croce e passati in forno.",
  },
  {
    voce: "pignulata",
    name: "pignulata",
    text: "Il dolce di fine cena, prima di uscire per la messa.",
  },
];

export const easter: Dish[] = [
  {
    voce: "fragune",
    name: "fragùne",
    text: "Focacce ripiene di ricotta, salsiccia e formaggio.",
  },
  {
    voce: "cuzzupa",
    name: "cuzzupa",
    text: "Il dolce con un uovo intero incastonato nella pasta.",
  },
];
