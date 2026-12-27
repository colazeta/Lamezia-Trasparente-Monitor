import dati from "./aree.json";
import { linkFonte } from "./fonti";

const nomi: Record<string, string> = {
  A: "Personale",
  B: "Autorizzazioni e altri provvedimenti senza effetto economico diretto",
  C: "Contributi e altri provvedimenti con effetto economico diretto",
  D: "Contratti pubblici",
  E: "Incarichi e nomine",
  F: "Entrate, spese e patrimonio",
  G: "Controlli, ispezioni e sanzioni",
  H: "Affari legali e contenzioso",
  I: "Rifiuti",
  L: "Pianificazione urbanistica",
  M: "Circolazione stradale",
  N: "Servizi funebri e cimiteriali",
  O: "Accesso e trasparenza",
  P: "Dati e riservatezza",
  Q: "Progettazione",
  R: "Somma urgenza",
  S: "Digitalizzazione",
  T: "Decentramento, partecipazione ed enti vigilati",
  V: "Titoli edilizi",
  Z: "Amministratori",
  "—": "Area non leggibile nell’estrazione",
};

export const aree = dati.map((r) => ({
  ...r,
  nome: nomi[r.area],
  mappa: r.alto + r.medio + r.basso,
}));
export const totali = aree.reduce(
  (t, r) => ({
    mappa: t.mappa + r.mappa,
    registro: t.registro + r.registro,
    comuni: t.comuni + r.comuni,
    alto: t.alto + r.alto,
    medio: t.medio + r.medio,
    basso: t.basso + r.basso,
  }),
  { mappa: 0, registro: 0, comuni: 0, alto: 0, medio: 0, basso: 0 },
);

export const confronto = {
  data: "2026-12-26",
  mappa: linkFonte("a6"),
  registro: linkFonte("a7"),
  criterio:
    "Ufficio, area e processo. Si uniformano solo gli spazi e si conserva ogni occorrenza. I livelli dell’allegato 6 riguardano il rischio di corruzione dei processi. Non sono eventi osservati o valutazioni antiriciclaggio.",
  residui: [
    "Tre schede della mappa senza area leggibile riguardano il registro dei trattamenti, la democrazia diretta e l’addizionale regionale.",
    "Quattro righe del registro descrivono il reclutamento per missioni PNRR in uffici diversi.",
    "Per la valutazione d’impatto sulla privacy cambia la sigla dell’ufficio (D.E.Q. e D.P.O.).",
    "Nella voce sul welfare cambia la codifica del simbolo prima di 503/2019. La coppia resta fuori dal conteggio.",
  ],
  aree,
  totali,
};

const fonteDUP =
  "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/dup/2026-2028/dup-2026-2028.pdf";
export const schemaDUP = {
  titolo: "Schema DUP 2026–2028",
  atto: "Giunta n. 65 del 27 febbraio 2026",
  avviso: "https://www.comune.lamezia-terme.cz.it/it/news/schema-dup-2026-2028",
  consultazione: "2026-12-26",
};
export const raffronti: Record<
  string,
  { testo: string; pagina: number; punto: string }
> = {
  D2: {
    pagina: 123,
    punto: "POP_0103",
    testo:
      "La tempestività delle comunicazioni alla UIF è un obiettivo. Da questo impegno non si deduce l’abilitazione a Infostat.",
  },
  D3: {
    pagina: 123,
    punto: "Risorse umane",
    testo:
      "Gli uffici di supporto citati seguono anticorruzione e PIAO. Resta da chiarire se assistano anche il gestore UIF.",
  },
  D4: {
    pagina: 123,
    punto: "POP_0103",
    testo:
      "Il Comune punta a uniformare le valutazioni, tutelare la riservatezza e comunicare tempestivamente alla UIF.",
  },
  D6: {
    pagina: 84,
    punto: "Programma 04",
    testo:
      "Il Comune prevede incroci tra banche dati per gli accertamenti tributari. L’uso per verifiche antiriciclaggio richiede un riscontro distinto.",
  },
  MS10: {
    pagina: 124,
    punto: "OOP_0103",
    testo:
      "Lo schema prevede azioni antiriciclaggio anche nel 2028. Per quell’anno resta da individuare la misura operativa e il relativo indicatore.",
  },
};
export function confrontoDUP(id: string) {
  const r = raffronti[id];
  return r ? { ...r, url: fonteDUP + "#page=" + r.pagina } : undefined;
}

// Solo date di calendario esplicite dell’allegato 9. Il biennio di MS10 resta distinto.
export const scadenze = [
  {
    id: "MS1",
    data: "2026-12-31",
    fase: "Primo insieme di motivazioni per i contratti",
    prova: "Modelli datati e istruzioni agli uffici",
  },
  {
    id: "MS2",
    data: "2026-12-31",
    fase: "Mappa degli atti critici",
    prova: "Elenco dei procedimenti e criteri di selezione",
  },
  {
    id: "MS3",
    data: "2026-12-31",
    fase: "Elaborazione, applicazione e validazione del modello",
    prova: "Versione validata e scheda compilata nell’ufficio pilota",
  },
  {
    id: "MS12",
    data: "2026-12-31",
    fase: "Modelli per le negoziate senza bando",
    prova: "Modello e motivazioni nelle singole determine pertinenti",
  },
  {
    id: "MS2",
    data: "2027-12-31",
    fase: "Regole per la doppia firma",
    prova: "Istruzioni e ambito di applicazione",
  },
  {
    id: "MS1",
    data: "2028-12-31",
    fase: "Estensione delle motivazioni ad altri ambiti",
    prova: "Modelli aggiornati e procedimenti coperti",
  },
];
