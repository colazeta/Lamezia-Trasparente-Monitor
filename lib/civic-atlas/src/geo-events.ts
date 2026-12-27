import type { CivicInput, GeoHint } from "./types";

// Cited programmes identify the planned venue, never proof the event took
// place. Keep unrelated activities, promoters' addresses and meeting venues out.
type EventEdition = {
  documents: Record<string, string>;
  terms: string[];
  url: string;
  sites: [text: string, label: string][];
};

const editions: EventEdition[] = [
  {
    documents: { "delibera:albo-2026-2561": "2026-08-03" },
    terms: ["color fest", "che cosa sono le nuvole"],
    url: "https://comune.lamezia-terme.cz.it/it/eventi/color-fest-xiv-summer-on-a-solitary-beach",
    sites: [
      [
        "Località Marinella",
        "Comune · Color Fest XIV, lungomare Falcone–Borsellino · 11–13 agosto 2026",
      ],
    ],
  },
  {
    documents: {
      "contratto:B4BA6D98E1": "2024-12-12",
      "contratto:B492FC4FD1": "2024-12-04",
    },
    terms: ["capodanno junior", "capodanno di gusto", "2024/25"],
    url: "https://comune.lamezia-terme.cz.it/it/eventi/660903",
    // The municipal listing names two different streets for the same show.
    sites: [
      [
        "Nicastro",
        "Comune · Capodanno Junior, zona indicata nella scheda · 30 dicembre 2024",
      ],
    ],
  },
  {
    documents: { "contratto:B4262AE5B3": "2025-01-26" },
    terms: ["pista di ghiaccio", "mercatini di natale", "lamezia in festa"],
    url: "https://www.lametino.it/ultimora/lamezia-pista-di-ghiaccio-in-piazza-mazzini-dall-8-dicembre-al-7-gennaio.html",
    sites: [
      [
        "Piazza Giuseppe Mazzini",
        "il Lametino · pista di ghiaccio · 8 dicembre 2024 – 7 gennaio 2025",
      ],
      [
        "Corso Giovanni Nicotera",
        "il Lametino · mercatini di Natale · 30 novembre 2024 – 7 gennaio 2025",
      ],
    ],
  },
  {
    documents: { "contratto:B50D961619": "2024-12-31" },
    terms: ["villaggio babbo natale", "festa epifania"],
    url: "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/eventi/manifestinteresse-villaggio-babbo-natale-2024/disciplinare-gara.pdf",
    sites: [
      [
        "Piazza Cinque Dicembre · Sambiase",
        "Comune · disciplinare, Villaggio di Babbo Natale · 14 dicembre 2024",
      ],
      [
        "Corso Giovanni Nicotera",
        "Comune · disciplinare, festa dell’Epifania · 6 gennaio 2025",
      ],
    ],
  },
  {
    documents: {
      "contratto:B43BA70340": "2025-01-07",
      "contratto:B4227B6C14": "2024-11-06",
    },
    terms: [
      "luminarie e degli addobbi natalizi",
      "lamezia in festa",
      "natale 2024",
    ],
    url: "https://www.lametino.it/ultimora/lamezia-luminarie-moderne-e-spettacolari-comune-affida-servizio-per-oltre-80mila-euro.html",
    // Only named installation sites, excluding landmarks used as endpoints,
    // the two homonymous Piazza Stocco records and decorations yet to be sited.
    sites: [
      [
        "Nicastro · Via Garibaldi · Corso Numistrano · Piazzetta San Domenico · Piazza Pietro Ardito · Corso Giovanni Nicotera · Via XX Settembre",
        "il Lametino · capitolato luminarie di Nicastro · dicembre 2024 – gennaio 2025",
      ],
      [
        "Quartiere Bella · Piazza Roma",
        "il Lametino · capitolato luminarie di Bella · dicembre 2024 – gennaio 2025",
      ],
      [
        "Sambiase · Viale Guglielmo Marconi · Via delle Terme · Piazza Fiorentino · Via Eroi di Sapri · Piazza Cinque Dicembre · Viale della Libertà · Via Cupiraggi · Corso Vittorio Emanuele",
        "il Lametino · capitolato luminarie di Sambiase · dicembre 2024 – gennaio 2025",
      ],
      [
        "Sant’Eufemia · Piazza Italia · Via del Mare",
        "il Lametino · capitolato luminarie di Sant’Eufemia · dicembre 2024 – gennaio 2025",
      ],
    ],
  },
  {
    documents: { "contratto:B70D991E47": "2025-05-29" },
    // The index shortens the last word of the ANAC title. Both the service
    // and its May–June window are explicit. July festivities are separate.
    terms: ["allestimento tecnico", "maggio- giugno 2025", "festività religi"],
    url: "https://www.lametino.it/ultimora/lamezia-la-citta-si-prepara-per-le-feste-religiose-oltre-70mila-euro-per-luminarie-e-altri-servizi.html",
    sites: [
      [
        "Piazza Cinque Dicembre · Sambiase",
        "il Lametino · palco per San Francesco di Paola · 31 maggio – 2 giugno 2025",
      ],
      [
        "Corso Numistrano · Nicastro",
        "il Lametino · palco per i Santi Pietro e Paolo · 27 giugno 2025",
      ],
    ],
  },
  {
    documents: { "contratto:BBD93EF334": "2026-08-05" },
    terms: ["luminarie", "allestimento tecnico", "feste patronali 2026"],
    url: "https://www.lametino.it/ultimora/lamezia-feste-patronali-2026-dal-comune-stanziati-115-900-euro-per-luminarie-spettacoli-e-fiera.html",
    sites: [
      [
        "Sambiase · Nicastro · Sant’Eufemia",
        "il Lametino · programma delle luminarie patronali · 31 maggio – 16 luglio 2026",
      ],
    ],
  },
];

export function eventSites(row: CivicInput): GeoHint[] {
  if (!row.date || row.noGeo) return [];
  const edition = editions.find((e) => e.documents[row.id] === row.date);
  if (!edition) return [];
  const title = row.title.toLowerCase().replace(/\s+/gu, " ");
  if (!edition.terms.every((term) => title.includes(term))) return [];
  return edition.sites.map(([text, label]) => ({
    text,
    method: "documento",
    source: { label, url: edition.url },
  }));
}
