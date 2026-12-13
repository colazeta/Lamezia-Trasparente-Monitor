import type { Riferimento } from "./tipi";

// Un test documentale descrive una sola fase verificabile e può fermarsi prima dell'esito.
export type ProvaFattuale = {
  id: string; // chiave stabile della regola, minuscole ascii e trattini
  scheda: string;
  domanda: string; // domanda breve e concreta riferita alla coorte
  unita: string; // plurale
  periodo: string;
  perimetro: string; // denominatore ed esclusioni
  regola: string; // criterio riproducibile, in breve
  limite: string; // cosa non è dimostrato
  prossimo: string; // atto o fatto ulteriore da cercare
  fonti: { titolo: string; url: string }[]; // cataloghi reali consultabili
  casi: CasoFattuale[]; // una riga per unità, senza nomi o dati di persone
};
export type CasoFattuale = {
  // Fatto oggetto della domanda. Non è la data di acquisizione della fonte.
  evento?: string | null;
  tempo?: import("./periodi").TempoCaso;
  id: string; // chiave stabile, ad es. CIG o CUP o codice sito, documento
  titolo: string; // titolo breve, niente nomi di persone
  stato: "riscontrato" | "da_verificare" | "non_osservabile";
  fatto: string; // fatto sintetico con data o cifre
  atti: (Riferimento & { dataOsservazione?: true })[]; // almeno uno datato (YYYY-MM-DD) e con URL ufficiale o percorso pubblico /...
};

export const livelliDocumento: Record<string, string> = {
  autorita: "Rilievo dell’autorità",
  competenza: "Competenza",
  piano: "Programma",
  regola: "Regola",
  avviso: "Avviso",
  decisione: "Decisione",
  richiamo: "Rinvio ad altro atto",
  resoconto: "Dichiarazione dell’ente",
  atto: "Atto di gestione",
};
export const stati = {
  riscontrato: "Riscontrato",
  da_verificare: "Da chiarire",
  non_osservabile: "Dati insufficienti",
} as const;
export type StatoCaso = keyof typeof stati;
export const esitiCaso = Object.keys(stati) as StatoCaso[];
export function conta(casi: CasoFattuale[]) {
  const c = { riscontrato: 0, da_verificare: 0, non_osservabile: 0 };
  for (const caso of casi) c[caso.stato]++;
  return c;
}
