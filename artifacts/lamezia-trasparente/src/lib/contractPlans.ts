// The municipality's adopted drafts (scheda E, elenco annuale) concern
// investments, not individual lots. Dates below are notice dates. A match
// does not establish approval of a tender, sequence or actual expenditure.
// The CUP must be stated explicitly by the linked Albo record or ANAC subject.
// Each project has one verified reference, not a history of revisions.
// 2024 https://comune.lamezia-terme.cz.it/it/news/115165/piano-triennale-opere-pubbliche-2024-2026
// 2025 https://www.comune.lamezia-terme.cz.it/it/news/115170/programma-triennale-opere-pubbliche-2025-2027
// 2026 https://www.comune.lamezia-terme.cz.it/it/news/programma-triennale-opere-pubbliche-2026-2028
const plans = {
  2024: {
    date: "2024-03-05",
    label: "Avviso sullo schema dei lavori pubblici 2024–2026 · Scheda E",
    url: "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/lavori-pubblici/piano-triennale-oo-pp/lp003013907952024001.pdf",
  },
  2025: {
    date: "2025-02-13",
    label: "Avviso sullo schema dei lavori pubblici 2025–2027 · Scheda E",
    url: "https://cloud.municipiumapp.it/s3/3458/allegati/lavori-pubblici/piano-triennale-oo-pp/piano-triennale-2025-2027/lp003013907952025001.pdf",
  },
  2026: {
    date: "2026-02-17",
    label: "Avviso sullo schema dei lavori pubblici 2026–2028 · Scheda E",
    url: "https://cloud.municipiumapp.it/s3/3458/allegati/lavori-pubblici/lp003013907952026001.pdf",
  },
};

const investments = [
  [
    2024,
    10,
    "C83I22000170006",
    "Ristrutturazione e manutenzione dello stadio Rocco Riga",
    ["B5172DCE0C"],
  ],
  [
    2024,
    10,
    "C88C22000350006",
    "Tribune e impianti dello stadio G. Renda",
    ["9705430633"],
  ],
  [
    2024,
    10,
    "C82C22000050006",
    "Demolizione e ricostruzione del plesso scolastico di via delle Rose",
    ["BCC389A2DD"],
  ],
  [
    2024,
    10,
    "C84D22000000007",
    "Progetto Pensieri e parole, intervento in via dei Bizantini",
    ["B17D7E37D4"],
  ],
  [
    2025,
    8,
    "C81B21003460001",
    "Viabilità interna al rione San Teodoro, lotto 5",
    ["B9C8AB7512"],
  ],
  [
    2025,
    9,
    "C84J22000090009",
    "Riduzione dei consumi energetici del Palazzo di Città",
    ["B995BAAB29"],
  ],
  [
    2025,
    9,
    "C86C22000070009",
    "Recupero e riuso del Teatro Politeama",
    ["B7E52B1D20"],
  ],
  [
    2025,
    10,
    "C85H22003140002",
    "Adeguamento del centro servizi per le imprese nell’area industriale Papa",
    ["B43A3A975A", "B791E65AE9", "B787361A83", "B774CF96E0", "B766B8494C"],
  ],
  [
    2024,
    10,
    "C83G22001170002",
    "Ristrutturazione del centro per l’impiego in corso Numistrano",
    ["B54AF21088"],
  ],
  [
    2025,
    10,
    "C85E24000220006",
    "Mensa dell’Istituto comprensivo Ardito Don Bosco",
    ["BC59BBA1AD"],
  ],
  [
    2025,
    10,
    "C86F24000150006",
    "Realizzazione dell’asilo nido NIKE",
    ["B4A8CE6CE1", "B63A87D3EA"],
  ],
  [
    2026,
    9,
    "C84H24000630005",
    "Area per camper in località Capizzaglie",
    ["BCBA16AF4C", "BC89409ED8"],
  ],
  [
    2026,
    9,
    "C82H24000150006",
    "Recupero del cinema teatro Grandinetti",
    ["BC01063AEF"],
  ],
] as const;

export function contractPlan(cig: string): {
  cup: string;
  title: string;
  url: string;
  label: string;
  date: string;
  page: number;
} | null {
  for (const [year, page, cup, title, lots] of investments) {
    if (lots.some((lot) => lot === cig)) {
      return { ...plans[year], cup, title, page };
    }
  }
  return null;
}
