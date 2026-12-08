import {
  PUBLIC_PROPOSALS,
  type PublicProposal,
} from "./propostePubbliche";
import { findCouncilSessionV0ReviewedRecord } from "./councilSessionV0Reviewed";
import type { CouncilSessionV0 } from "./councilSessionV0";
import {
  SCORDOVILLO_DISCUSSION_IDS,
  SCORDOVILLO_20261119_SOURCE,
} from "./proposalScoutingUpdates20261120Scordovillo";
import { normalizeCivicId } from "@/lib/civicGraph";
import { assessCivicRelationEvidence } from "@/lib/civicGraphEvidence";
import type { CivicEvidenceSource } from "@/lib/civicGraphEvidence";

export const MICROFOREST_PROPOSAL_ID =
  "microforesta-urbana-lamezia-respira-vescio-scaramuzzino-2026";
export const MICROFOREST_SESSION_ID =
  "albo-2026-287714-commissione-iii-2026-11-30";
export const MICROFOREST_CALENDAR_EVENT_ID =
  "lamezia-respira-calendarizzazione-terza-commissione-2026-11-27";
export const SCORDOVILLO_SESSION_ID =
  "editorial-consiglio-aperto-scordovillo-2026-11";

export type ProposalSessionRelationKind =
  | "official_agenda_topic"
  | "editorial_discussion";

export interface ProposalSessionRelation {
  /** Stable identity of the directional proposal-to-session relation. */
  id: string;
  proposal: PublicProposal;
  session: CouncilSessionV0;
  kind: ProposalSessionRelationKind;
  source: CivicEvidenceSource & { url: string; label: string };
  checkedAt: string;
  limitation: string;
  verificationStatus: "partial";
}

export function proposalDossierHref(id: string): string {
  return `/proposte-civiche?proposta=${encodeURIComponent(id)}`;
}

/** Metadata completeness for this public adapter, not independent source verification. */
export function hasPublishableProposalSessionEvidence(
  { source, checkedAt, limitation }: Pick<ProposalSessionRelation, "source" | "checkedAt" | "limitation">,
): boolean {
  if (
    !source.label?.trim() || !limitation?.trim() ||
    !/^https?:\/\//i.test(source.url ?? "") ||
    !/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(checkedAt ?? "")
  ) return false;
  try {
    const url = new URL(source.url);
    if (!url.hostname || url.username || url.password) return false;
    const day = checkedAt.slice(0, 10);
    const parsedDay = new Date(day);
    return Number.isFinite(parsedDay.getTime()) &&
      parsedDay.toISOString().slice(0, 10) === day &&
      Number.isFinite(Date.parse(checkedAt));
  } catch {
    return false;
  }
}

function resolveRelation(
  proposalId: string,
  sessionId: string,
  kind: ProposalSessionRelationKind,
): ProposalSessionRelation | null {
  const proposal = PUBLIC_PROPOSALS.find((p) => p.id === proposalId);
  const session = findCouncilSessionV0ReviewedRecord(sessionId);
  if (!proposal || !session || session.isDemoFixture) return null;

  let source: ProposalSessionRelation["source"];
  let checkedAt: string;
  let limitation: string;

  if (kind === "official_agenda_topic") {
    const agenda = session.agenda;
    const provenance = session.provenance;
    const calendarEvent = proposal.events.find(
      (event) =>
        event.id === MICROFOREST_CALENDAR_EVENT_ID &&
        event.type === "calendarizzazione" &&
        event.evidenceLevel === "fonte_ufficiale",
    );
    if (
      !provenance ||
      !calendarEvent ||
      calendarEvent.sourceUrl !== provenance.sourceUrl ||
      provenance.sourceReviewStatus === "official_metadata_only" ||
      agenda.sourceStatus !== "verificato" ||
      !agenda.sourceUrl ||
      !agenda.value?.some(
        (item) =>
          item.includes("Lamezia Respira") &&
          item.includes("microforesta") &&
          item.includes("76026/26"),
      )
    ) return null;

    source = {
      type: "primary",
      url: agenda.sourceUrl,
      label: "Convocazione ufficiale della III Commissione",
    };
    checkedAt = provenance.reviewedAt;
    limitation =
      "La convocazione ufficiale cita la mozione prot. 76026/26 relativa a Lamezia Respira. La calendarizzazione è già registrata nel dossier sulla stessa fonte. Non sono acquisiti il testo originale o la data esatta del deposito; il collegamento non prova discussione, approvazione o attuazione.";
  } else {
    const event = proposal.events.find(
      (item) =>
        item.type === "discussione" &&
        item.sourceUrl === SCORDOVILLO_20261119_SOURCE,
    );
    const article = session.contextResearch.articles.find(
      (item) =>
        item.url === SCORDOVILLO_20261119_SOURCE &&
        item.relationship === "same_session",
    );
    if (!event || !article) return null;
    source = { type: "secondary", url: article.url, label: article.publisher };
    checkedAt = article.reviewedAt;
    limitation =
      "Il collegamento deriva dalla cronaca del Consiglio aperto condivisa dai due dossier. Non certifica lo svolgimento istituzionale, l’attribuzione della convocazione a un promotore, una votazione o l’attuazione.";
  }

  if (!hasPublishableProposalSessionEvidence({ source, checkedAt, limitation })) return null;

  const evidence = assessCivicRelationEvidence({
    verificationStatus: "partial",
    sources: [source],
    quality: "partial_document",
  });
  if (evidence.effectiveStatus !== "partial") return null;
  return {
    id: normalizeCivicId("proposal-session", kind, proposal.id, session.id),
    proposal, session, kind, source, checkedAt, limitation, verificationStatus: "partial",
  };
}

/** One reviewed relation registry, read in both directions. No text matching across the archive. */
const RELATIONS = [
  resolveRelation(MICROFOREST_PROPOSAL_ID, MICROFOREST_SESSION_ID, "official_agenda_topic"),
  ...SCORDOVILLO_DISCUSSION_IDS.map((id) =>
    resolveRelation(id, SCORDOVILLO_SESSION_ID, "editorial_discussion"),
  ),
].filter((relation): relation is ProposalSessionRelation => relation !== null);

export function getProposalSessionRelations(proposalId: string) {
  return RELATIONS.filter((relation) => relation.proposal.id === proposalId);
}

export function getSessionProposalRelations(sessionId: string) {
  return RELATIONS.filter((relation) => relation.session.id === sessionId);
}
