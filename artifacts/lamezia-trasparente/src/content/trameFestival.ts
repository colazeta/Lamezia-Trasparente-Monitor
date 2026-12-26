export type TrameContentType =
  | "proposta"
  | "analisi_del_contesto"
  | "diagnosi"
  | "policy_suggestion"
  | "memoria_civica"
  | "benchmark"
  | "indicatore_potenziale"
  | "accesso_civico_potenziale";

export type TramePublicationStatus =
  | "draft"
  | "needs_human_review"
  | "approved"
  | "published"
  | "excluded";

export type TrameEditorialPriority = "high" | "medium" | "low" | "exclude";

export type TrameTranscriptStatus =
  | "not_started"
  | "auto_available"
  | "downloaded"
  | "normalised"
  | "review_required"
  | "human_verified"
  | "blocked";

export interface TramePublicCard {
  card_id: string;
  card_title: string;
  content_type: TrameContentType;
  content_summary: string;
  speaker_name: string;
  speaker_role: string;
  event_title: string;
  event_date: string;
  edition_year: number;
  video_url: string;
  video_minute: string;
  source_label: string;
  transcript_status: TrameTranscriptStatus;
  verification_status: string;
  territorial_relevance: string;
  relevance_for_lamezia: string;
  possible_civic_translation: string;
  editorial_note: string;
  analytical_depth: number;
  non_obviousness: number;
  territorial_relevance_score: number;
  specificity: number;
  civic_transformability: number;
  source_verifiability: number;
  editorial_priority: TrameEditorialPriority;
  publication_status: TramePublicationStatus;
  last_reviewed: string;
}

export const TRAME_FESTIVAL_ROUTE = "/legalita/trame-festival" as const;

export const trameFestivalMethodology = {
  title: "Trame - Festival",
  subtitle:
    "Idee, proposte e analisi del festival utili a Lamezia.",
  primarySource:
    "Sito ufficiale del festival e playlist YouTube di Trame.15.",
  selectionCriteria:
    "Contenuti specifici, verificabili e utili al territorio.",
  transcriptState:
    "Nessuna trascrizione automatica è considerata verificata.",
  lastUpdated: "2026-06-19",
  knownLimits:
    "Prima di pubblicare, una persona controlla chi parla, il minuto del video e la trascrizione.",
} as const;

export const trameFestivalQualityCriteria = [
  "Non ovvia: niente formule generiche.",
  "Ragionata: collega cause, conseguenze e possibili interventi.",
  "Vicina: riguarda Lamezia, la Calabria, il Mezzogiorno o luoghi simili.",
  "Specifica: indica un problema, una pratica o una soluzione.",
  "Utile: può diventare una proposta, un indicatore o una richiesta di accesso civico.",
  "Verificabile: ha nome, ruolo, evento, data e minuto del video.",
] as const;

export const tramePublicCards: TramePublicCard[] = [];

const PUBLICATION_ALLOWED = new Set<TramePublicationStatus>([
  "approved",
  "published",
]);

const PRIORITY_ALLOWED = new Set<TrameEditorialPriority>(["high", "medium"]);

export function getPublishedTrameFestivalCards(
  cards: readonly TramePublicCard[] = tramePublicCards,
): TramePublicCard[] {
  return cards.filter(
    (card) =>
      PUBLICATION_ALLOWED.has(card.publication_status) &&
      PRIORITY_ALLOWED.has(card.editorial_priority),
  );
}

export function hasCompleteTramePublicAttribution(card: TramePublicCard) {
  return Boolean(
    card.speaker_name.trim() &&
      card.speaker_role.trim() &&
      card.event_title.trim() &&
      card.event_date.trim() &&
      card.video_url.trim() &&
      card.video_minute.trim() &&
      card.source_label.trim() &&
      card.transcript_status.trim() &&
      card.verification_status.trim(),
  );
}
