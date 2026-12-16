// Short public labels and one primary editorial topic per CUP.
// These do not replace the original title or the official mission.
export const topics = {
  casa: "Casa e quartieri",
  mobilita: "Mobilità",
  istruzione: "Scuole e nidi",
  sport: "Sport",
  digitale: "Digitale",
  ambiente: "Ambiente",
  sociale: "Servizi sociali",
} as const;
export type PnrrTopic = keyof typeof topics;
const catalogue: Record<string, [PnrrTopic, string]> = {
  C81C22001090006: ["digitale", "Servizi comunali in cloud"],
  C81F22000650006: ["digitale", "Servizi pubblici online"],
  C51F24004830006: ["digitale", "Stato civile digitale"],
  C83J23000100006: ["digitale", "Punti di facilitazione digitale"],
  C82C22000050006: [
    "istruzione",
    "Ricostruzione della scuola di via delle Rose",
  ],
  C81E23000070006: ["ambiente", "Strutture per la raccolta differenziata"],
  C86F24000180006: ["istruzione", "Asilo nido Estia"],
  C86F24000150006: ["istruzione", "Asilo nido Nike"],
  C85E22000130006: ["istruzione", "Nido d’infanzia Ligea"],
  C85E24000220006: ["istruzione", "Mensa scolastica Ardito – Don Bosco"],
  C88I21000370001: ["casa", "Riqualificazione di immobili e spazi urbani"],
  C88C22000350006: ["sport", "Tribune e impianti dello stadio Renda"],
  C34H22000300006: ["sociale", "Autonomia delle persone con disabilità"],
  C81B21003560001: [
    "mobilita",
    "Dal parco Mitoio al mare lungo il fiume Bagni",
  ],
  C81B21003570001: ["casa", "Pineta e lungomare di Marinella e Cafarone"],
  C81B21003540001: ["mobilita", "Piste ciclabili di Lamezia"],
  C87H21000540001: ["casa", "Recupero delle case nel centro di Sambiase"],
  C81B21003500001: [
    "sport",
    "Area polisportiva di Santa Maria a Sambiase Nord",
  ],
  C87H21000530001: ["casa", "San Teodoro · Alloggi parcheggio, lotto 3"],
  C81B21003490001: [
    "ambiente",
    "San Teodoro · Energia microidraulica, lotto 8",
  ],
  C81B21003550001: ["casa", "Centro storico di San Pietro Lametino"],
  C81B21003520001: ["sociale", "Più servizi al territorio · Spazi sociali"],
  C81B21003480001: ["mobilita", "San Teodoro · Scale mobili, lotto 7"],
  C81B21003470001: [
    "mobilita",
    "San Teodoro e Timpone · Strada esterna, lotto 6",
  ],
  C84E21000290001: ["casa", "San Teodoro · Accoglienza turistica, lotto 1"],
  C87H21000520001: ["casa", "San Teodoro · Alloggi sociali, lotto 2"],
  C81B21003460001: [
    "mobilita",
    "San Teodoro · Viabilità e accessibilità, lotto 5",
  ],
  C81B21003450001: ["casa", "San Teodoro · Parco urbano, lotto 4"],
  C81B21003510001: ["casa", "Riqualificazione del quartiere Anzaro"],
  C83I22000170006: ["sport", "Ristrutturazione dello stadio Riga"],
};

export function describeProject(project: {
  cup?: string | null;
  title: string;
}) {
  const entry = catalogue[project.cup?.trim().toUpperCase() ?? ""];
  return { topic: entry?.[0], name: entry?.[1] ?? project.title };
}
