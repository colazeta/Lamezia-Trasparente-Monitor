// The same vocabulary powers the civic overview, the list filters and individual files.
// An entry represents a source mentioning a step, never a certification of compliance.
export const phaseKeys = [
  "programma",
  "progetto",
  "procedura",
  "esito",
  "esecuzione",
  "chiusura",
] as const;
export type Phase = (typeof phaseKeys)[number];

export const phaseName: Record<Phase, string> = {
  programma: "Programmazione",
  progetto: "Progettazione",
  procedura: "Procedura",
  esito: "Esito e stipula",
  esecuzione: "Esecuzione",
  chiusura: "Chiusura",
};

export const milestone = {
  programme: ["programma", "Programmazione dell’intervento"],
  design: ["progetto", "Approvazione del progetto"],
  allocation: ["procedura", "Impegno di spesa"],
  creation: ["procedura", "Creazione della scheda CIG"],
  perfected: ["procedura", "Perfezionamento del CIG"],
  invitation: ["procedura", "Lettera di invito"],
  offer: ["procedura", "Presentazione dell’offerta"],
  decision: ["procedura", "Decisione di contrarre"],
  publication: ["procedura", "Pubblicazione registrata da ANAC"],
  selection: ["procedura", "Avvio della procedura"],
  checks: ["procedura", "Verifiche sull’operatore"],
  award: ["esito", "Aggiudicazione"],
  outcome: ["esito", "Esito registrato da ANAC"],
  signature: ["esito", "Stipula del contratto"],
  start: ["esecuzione", "Inizio effettivo"],
  urgent: ["esecuzione", "Consegna in via d’urgenza"],
  delivery: ["esecuzione", "Consegna dei lavori o del servizio"],
  executionChecks: ["esecuzione", "Verifiche durante l’esecuzione"],
  progress: ["esecuzione", "Stato di avanzamento"],
  subcontract: ["esecuzione", "Autorizzazione al subappalto"],
  change: ["esecuzione", "Varianti e modifiche del contratto"],
  suspension: ["esecuzione", "Sospensione"],
  extension: ["esecuzione", "Proroga tecnica"],
  resumption: ["esecuzione", "Ripresa"],
  commitment: ["esecuzione", "Impegno per una variante"],
  liquidation: ["esecuzione", "Liquidazione"],
  payment: ["esecuzione", "Pagamento"],
  partial: ["esecuzione", "Ultimazione parziale"],
  completion: ["chiusura", "Ultimazione effettiva"],
  earlyEnd: ["chiusura", "Conclusione anticipata"],
  inspection: ["chiusura", "Certificato di collaudo"],
  regularExecution: ["chiusura", "Certificato di regolare esecuzione"],
  other: [null, "Atto collegato"],
} as const satisfies Record<string, readonly [Phase | null, string]>;
export type Kind = keyof typeof milestone;
export type JourneyEvent = {
  kinds: Kind[];
  date: string | null;
  source: string;
  // Archive links refer to the unmodified public data, never to an internal document.
  archive?: string;
  url?: string;
  label?: string;
  // A dated notice may document a step without dating the step itself.
  dateLabel?: string;
  note?: string;
  context?: boolean;
};
export type MunicipalReference = {
  number: string;
  date: string | null;
  label: string;
  provider: "jcitygov" | "archive";
  published?: string;
  expires?: string;
  url?: string;
};
export type Journey = {
  acts?: MunicipalReference[];
  localMethod?: string;
  anacTitle?: string;
  id: number;
  headline?: string;
  tenderTitle?: true;
  method: string | null;
  outcome: string | null;
  buyerOutcome?: true;
  withheld?: boolean;
  awardAmount?: number;
  awardDate?: string;
  // Present when ANAC repeats the total of the tender on each of its lots.
  tenderAward?: { total: number; lots: number };
  criterion?: string;
  tenderers?: number;
  deadline?: string;
  cup?: string;
  project?: { cup: string; title: string };
  regionalProject?: { cup: string; title: string };
  events: JourneyEvent[];
};
export type Journeys = Record<string, Journey>;

export function getJourney(
  contract: { id: number; cig?: string | null },
  journeys?: Journeys,
) {
  const match = contract.cig ? journeys?.[contract.cig] : null;
  return match && match.id === contract.id ? match : null;
}
export function eventInPhase(event: JourneyEvent, phase: Phase) {
  return event.kinds.some((kind) => milestone[kind][0] === phase);
}

export function inPhase(journey: Journey, phase: Phase) {
  return journey.events.some((event) => eventInPhase(event, phase));
}
export function hasStep(journey: Journey, step: Kind) {
  return journey.events.some((event) => event.kinds.includes(step));
}
export function isCancelled(journey: Journey) {
  return /^(?:ANNULLAT|REVOCAT|DESERT|NON AGGIUDICAT)/i.test(
    journey.outcome ?? "",
  );
}
export function isDirect(journey: Journey) {
  return /^affidamento diretto\b/i.test(
    journey.localMethod ?? journey.method ?? "",
  );
}
export function decisionLabel(journey: Journey) {
  if (isCancelled(journey)) return "Esito senza aggiudicazione";
  if (journey.outcome === "AGGIUDICATA") return "Aggiudicata";
  return journey.outcome
    ? "Esito ANAC disponibile"
    : "Esito ANAC non disponibile";
}
export function hasEvidence(journey: Journey, key: string): boolean {
  if (key === "all") return true;
  if (phaseKeys.includes(key as Phase)) return inPhase(journey, key as Phase);
  switch (key) {
    case "decisioni":
      return hasStep(journey, "decision");
    case "inviti":
      return hasStep(journey, "invitation");
    case "offerte":
      return hasStep(journey, "offer");
    case "affidamenti":
      return hasStep(journey, "award") || journey.outcome === "AGGIUDICATA";
    case "diretti":
      return isDirect(journey);
    case "aperta":
      return /^procedura aperta$/i.test(
        journey.localMethod ?? journey.method ?? "",
      );
    case "esiti":
      return (
        !!journey.outcome ||
        hasStep(journey, "award") ||
        hasStep(journey, "outcome")
      );
    case "aggiudicata":
      return journey.outcome === "AGGIUDICATA";
    case "interrotta":
      return isCancelled(journey);
    case "senza-esito":
      return !hasEvidence(journey, "esiti");
    case "importi":
      return journey.awardAmount != null;
    case "urgenza":
      return hasStep(journey, "urgent");
    case "criterio":
      return !!journey.criterion;
    case "un-offerente":
      return (
        /^procedura aperta$/i.test(
          journey.localMethod ?? journey.method ?? "",
        ) && journey.tenderers === 1
      );
    case "offerenti":
      return journey.tenderers != null;
    case "stipula":
      return hasStep(journey, "signature");
    case "controlli":
      return hasStep(journey, "checks") || hasStep(journey, "executionChecks");
    case "avvio":
      return hasStep(journey, "start") || hasStep(journey, "delivery");
    case "sal":
      return hasStep(journey, "progress");
    case "subappalti":
      return hasStep(journey, "subcontract");
    case "varianti":
      return hasStep(journey, "change");
    case "proroghe":
      return hasStep(journey, "extension");
    case "sospensioni":
      return hasStep(journey, "suspension");
    case "impegni":
      return hasStep(journey, "commitment");
    case "liquidazioni":
      return hasStep(journey, "liquidation");
    case "pagamenti":
      return hasStep(journey, "payment");
    case "collaudo":
      return (
        hasStep(journey, "inspection") || hasStep(journey, "regularExecution")
      );
    case "fonti":
      return (
        journey.events.some((e) => e.source.startsWith("ANAC")) &&
        journey.events.some((e) => e.source.startsWith("Albo"))
      );
    default:
      return false;
  }
}
export const filters = {
  ...phaseName,
  decisioni: "Decisioni di contrarre",
  inviti: "Inviti documentati",
  offerte: "Offerte documentate",
  affidamenti: "Affidamenti documentati",
  diretti: "Affidamenti diretti",
  aperta: "Procedure aperte",
  esiti: "Esiti documentati",
  aggiudicata: "Aggiudicazioni",
  interrotta: "Esiti senza aggiudicazione",
  "senza-esito": "Esito non documentato",
  importi: "Importo di aggiudicazione",
  offerenti: "Numero di offerenti",
  criterio: "Criterio di aggiudicazione",
  "un-offerente": "Gare aperte con un solo offerente",
  urgenza: "Consegne in via d’urgenza",
  stipula: "Stipule",
  controlli: "Verifiche sugli operatori",
  avvio: "Avvii e consegne",
  sal: "Stati di avanzamento",
  subappalti: "Subappalti",
  varianti: "Varianti",
  proroghe: "Proroghe documentate",
  sospensioni: "Sospensioni",
  impegni: "Impegni per varianti",
  liquidazioni: "Liquidazioni",
  pagamenti: "Pagamenti",
  collaudo: "Collaudi e regolare esecuzione",
} satisfies Record<string, string>;
export type EvidenceFilter = keyof typeof filters;
export function isFilter(value: string): value is EvidenceFilter {
  return Object.hasOwn(filters, value);
}

export function sortEvents(events: JourneyEvent[]) {
  return [...events].sort((a, b) =>
    (a.date ?? "z").localeCompare(b.date ?? "z"),
  );
}

export function eventTitle(event: JourneyEvent) {
  return (
    event.label ||
    event.kinds
      .map((k) => milestone[k][1])
      .join(" e ")
      .replace(" e Liquidazione", " e liquidazione")
  );
}
