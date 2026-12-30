// Editorial selection, not a complete census. See docs/sapori-del-lametino.md.
export type Product = {
  id: "olio" | "vino" | "clementine";
  name: string;
  text: string;
  /** What the link opens, shown to readers. */
  source: string;
  url: string;
  /** Atlas ids of the towns that the production rules name. */
  places?: string[];
  /** Title of the production rules, when `url` opens them. */
  specification?: string;
};

export const products: Product[] = [
  {
    id: "olio",
    name: "Olio Lametia DOP",
    text: "Almeno il 90% di olive Carolea, raccolte entro il 15 gennaio.",
    source: "Gazzetta Ufficiale",
    url: "https://www.gazzettaufficiale.it/eli/gu/2026/07/30/175/sg/pdf",
    places: ["comune:079160"],
    specification: "Disciplinare dell’Olio Lametia DOP",
  },
  {
    id: "vino",
    name: "Vino Lamezia DOC",
    text: "Bianco, rosso e rosato da nove comuni, tra cui Lamezia Terme.",
    source: "Disciplinare, copia AIS",
    url: "https://aisitalia.it/Disciplinari/Calabria/Lamezia.pdf",
    places: ["comune:079160"],
    specification: "Disciplinare del vino Lamezia DOC",
  },
  {
    id: "clementine",
    name: "Clementine di Calabria IGP",
    text: "Si raccolgono da ottobre a febbraio, anche nella Piana.",
    source: "ARSAC",
    url: "https://www.arsacweb.it/wp-content/uploads/2023/09/Opuscolo-DOP-IGP-PAT_web.pdf",
  },
];

export type Dish = {
  /** Entry id in the Vocabolario, which holds spellings and citations. */
  voce: string;
  name: string;
  text: string;
};

export const feasts: { id: "vigilia" | "pasqua"; title: string; dishes: Dish[] }[] = [
  {
    id: "vigilia",
    title: "Vigilia di Natale",
    dishes: [
      { voce: "grispelli", name: "grispèlli", text: "Frittelle" },
      { voce: "pastilli", name: "pastìlli", text: "Castagne secche e sbucciate" },
      { voce: "crucetti", name: "crucètti", text: "Fichi secchi al forno" },
      { voce: "pignulata", name: "pignulata", text: "Dolce di fine cena" },
    ],
  },
  {
    id: "pasqua",
    title: "Pasqua",
    dishes: [
      {
        voce: "fragune",
        name: "fragùne",
        text: "Focacce con ricotta, salsiccia e formaggio",
      },
      { voce: "cuzzupa", name: "cuzzupa", text: "Dolce con un uovo intero" },
    ],
  },
];
