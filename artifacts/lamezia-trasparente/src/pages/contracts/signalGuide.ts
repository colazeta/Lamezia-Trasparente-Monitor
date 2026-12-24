import type { CheckId } from "./contractChecks";

// Le stesse parole nel registro, nella scheda e nel Monitor civico.
export const azioni: Record<CheckId, string> = {
  fonti: "Confronta la scheda ANAC con l’atto del Comune e cerca eventuali rettifiche.",
  ravvicinati:
    "Confronta le determine a contrarre, il progetto e il quadro economico. Verifica se le prestazioni erano previste insieme e se sono utilizzabili separatamente.",
  valore: "Confronta capitolato, quantità, durata e prezzi unitari con quelli dei lotti comparabili.",
  offerte: "Controlla bando, tempi per presentare l’offerta, requisiti e verbale di gara.",
  limite:
    "Cerca nella determina a contrarre come è stato stimato il valore, i preventivi richiesti e l’eventuale norma in deroga.",
  impresa: "Cerca nella determina la motivazione della scelta e l’eventuale deroga alla rotazione.",
  termine: "Confronta bando, termine finale, eventuali proroghe e motivazione dell’urgenza.",
  modifiche: "Leggi la perizia o la determina: motivo, nuovo importo e nuova scadenza.",
  avvio: "Cerca il verbale di consegna, la motivazione dell’urgenza e il contratto firmato.",
  importi: "Confronta le schede ANAC e gli oggetti degli atti.",
};
export const limiti: Record<CheckId, string> = {
  fonti:
    "Un annullamento può essere motivato. Gli aggiornamenti delle fonti possono avere tempi diversi.",
  ravvicinati:
    "Stesso progetto, date vicine e codici merceologici simili non provano un frazionamento artificioso. Gli importi sono valori dei lotti, non pagamenti.",
  valore: "La soglia è statistica. Oggetti e durate possono essere diversi.",
  offerte: "Un solo offerente non dimostra restrizioni alla concorrenza.",
  limite:
    "Un valore sotto il limite è ammesso, anche se vicino. Oltre il limite possono esserci deroghe o errori di registrazione.",
  impresa:
    "La legge ammette deroghe motivate alla rotazione fra imprese. Il codice CPV può riunire acquisti diversi.",
  termine:
    "Per un’urgenza motivata bastano 15 giorni. La data ANAC può seguire quella del bando.",
  modifiche: "Varianti e proroghe sono previste dalla legge e possono dipendere da imprevisti.",
  avvio:
    "L’avvio in via d’urgenza è ammesso. Avvio e firma possono riguardare prestazioni diverse.",
  importi: "Possono essere due acquisti uguali, una doppia registrazione o un errore di inserimento.",
};

type Guide = { label: string; pool: string; meaning: string };
export const guide: Record<CheckId, Guide> = {
  offerte: {
    label: "Una sola offerta",
    pool: "gare con offerte note",
    meaning: "Alla gara risulta un solo offerente.",
  },
  termine: {
    label: "Poco tempo per partecipare",
    pool: "gare aperte con date note",
    meaning: "Fra la pubblicazione e il termine per le offerte passano al massimo 15 giorni.",
  },
  limite: {
    label: "A ridosso del limite",
    pool: "affidamenti diretti ordinari",
    meaning:
      "Il valore sfiora o supera il limite per affidare senza gara: 140.000 €, 150.000 € per i lavori.",
  },
  impresa: {
    label: "Stessa impresa, più volte",
    pool: "affidamenti diretti con impresa nota",
    meaning: "La stessa impresa ha ricevuto più affidamenti diretti simili entro 12 mesi.",
  },
  ravvicinati: {
    label: "Affidamenti ravvicinati",
    pool: "affidamenti diretti con progetto noto",
    meaning: "Più affidamenti diretti per lo stesso progetto, pubblicati entro 30 giorni.",
  },
  modifiche: {
    label: "Modificati o prorogati",
    pool: "contratti avviati",
    meaning: "Dopo l’affidamento risultano varianti, modifiche o proroghe.",
  },
  avvio: {
    label: "Avvio prima della firma",
    pool: "contratti con date note",
    meaning: "La prestazione è partita oltre 60 giorni prima della firma del contratto.",
  },
  importi: {
    label: "Importi da ricontrollare",
    pool: "aggiudicazioni con importo",
    meaning: "Lo stesso importo compare in due gare vicine, oppure è insolitamente basso.",
  },
  valore: {
    label: "Valore fuori scala",
    pool: "lotti confrontabili",
    meaning: "Il lotto vale molto più di altri simili per oggetto, anno e procedura.",
  },
  fonti: {
    label: "Dati discordanti o annullati",
    pool: "contratti",
    meaning: "Le fonti non concordano, oppure il codice o la procedura risulta annullata.",
  },
};

export const families: { title: string; codes: CheckId[] }[] = [
  { title: "Concorrenza in gara", codes: ["offerte", "termine"] },
  { title: "Affidamenti diretti", codes: ["limite", "impresa", "ravvicinati"] },
  { title: "Dopo l’affidamento", codes: ["modifiche", "avvio"] },
  { title: "Dati e importi", codes: ["importi", "valore", "fonti"] },
];
export const signalOrder = families.flatMap(({ codes }) => codes);

const groups = { tutti: "Con segnali", multipli: "Con più segnali" } as const;
export type SignalFilter = CheckId | keyof typeof groups;
export function isSignalFilter(value: string): value is SignalFilter {
  return Object.hasOwn(groups, value) || Object.hasOwn(guide, value);
}
export const signalFilterLabel = (value: string) =>
  Object.hasOwn(groups, value)
    ? groups[value as keyof typeof groups]
    : isSignalFilter(value)
      ? guide[value as CheckId].label
      : undefined;
export function matchesSignal(codes: readonly CheckId[] | undefined, filter: SignalFilter) {
  if (!codes?.length) return false;
  if (filter === "tutti") return true;
  if (filter === "multipli") return codes.length > 1;
  return codes.includes(filter);
}
