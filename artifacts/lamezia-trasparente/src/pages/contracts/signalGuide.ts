import type { CheckId } from "./contractChecks";

// Le stesse parole nel registro, nella scheda e nel Monitor civico.
export const azioni: Record<CheckId, string> = {
  fonti: "Confronta la scheda ANAC con l’atto del Comune e cerca eventuali rettifiche.",
  ravvicinati:
    "Confronta le determine a contrarre, il progetto e il quadro economico. Verifica se le prestazioni erano previste insieme e se sono utilizzabili separatamente.",
  valore: "Confronta capitolato, quantità, durata e prezzi unitari con quelli dei lotti comparabili.",
  offerte: "Controlla bando, tempi per presentare l’offerta, requisiti e verbale di gara.",
};
export const limiti: Record<CheckId, string> = {
  fonti:
    "Un annullamento può essere motivato. Gli aggiornamenti delle fonti possono avere tempi diversi.",
  ravvicinati:
    "Stesso progetto, date vicine e codici merceologici simili non provano un frazionamento artificioso. Gli importi sono valori dei lotti, non pagamenti.",
  valore: "La soglia è statistica. Oggetti e durate possono essere diversi.",
  offerte: "Un solo offerente non dimostra restrizioni alla concorrenza.",
};

type Guide = { label: string; pool: string; meaning: string };
export const guide: Record<CheckId, Guide> = {
  offerte: {
    label: "Una sola offerta",
    pool: "gare aperte confrontabili",
    meaning: "Alla gara, aperta a tutti, risulta un solo offerente.",
  },
  ravvicinati: {
    label: "Affidamenti ravvicinati",
    pool: "affidamenti diretti confrontabili",
    meaning: "Più affidamenti diretti per lo stesso progetto, pubblicati entro 30 giorni.",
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

export const signalOrder = Object.keys(guide) as CheckId[];
export type SignalFilter = CheckId | "tutti";
export function isSignalFilter(value: string): value is SignalFilter {
  return value === "tutti" || Object.hasOwn(guide, value);
}
export const signalFilterLabel = (value: string) =>
  value === "tutti"
    ? "Con segnali"
    : isSignalFilter(value)
      ? guide[value as CheckId].label
      : undefined;
