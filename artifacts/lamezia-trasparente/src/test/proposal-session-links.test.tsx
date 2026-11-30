import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";
import {
  getProposalSessionRelations,
  getSessionProposalRelations,
  MICROFOREST_PROPOSAL_ID,
  MICROFOREST_SESSION_ID,
  MICROFOREST_CALENDAR_EVENT_ID,
  SCORDOVILLO_SESSION_ID,
  proposalDossierHref,
} from "@/data/proposalSessionRelations";
import {
  ProposalSessionLinks,
  SessionProposalLinks,
} from "@/components/ProposalSessionLinks";

describe("reviewed proposal-session relations", () => {
  it("projects the same relation in both directions with a partial claim", () => {
    const relations = getProposalSessionRelations(MICROFOREST_PROPOSAL_ID);
    expect(relations).toHaveLength(1);
    expect(getSessionProposalRelations(MICROFOREST_SESSION_ID)).toEqual(relations);
    expect(relations[0]).toMatchObject({
      kind: "official_agenda_topic",
      verificationStatus: "partial",
      source: { type: "primary" },
    });
    expect(relations[0].limitation).toContain("non prova discussione");
    expect(relations[0].proposal.events.filter((event) => event.id === MICROFOREST_CALENDAR_EVENT_ID)).toHaveLength(1);
    expect(relations[0].proposal.events.find((event) => event.id === MICROFOREST_CALENDAR_EVENT_ID)?.sourceUrl).toBe(relations[0].session.provenance?.sourceUrl);
  });

  it("keeps the two separate Scordovillo promoters and editorial limits", () => {
    const relations = getSessionProposalRelations(SCORDOVILLO_SESSION_ID);
    expect(relations).toHaveLength(2);
    expect(new Set(relations.map((r) => r.proposal.id)).size).toBe(2);
    for (const relation of relations) {
      expect(relation.kind).toBe("editorial_discussion");
      expect(relation.source.type).toBe("secondary");
      expect(relation.verificationStatus).toBe("partial");
      expect(getProposalSessionRelations(relation.proposal.id)).toContain(relation);
    }
  });

  it("does not manufacture a relation for an unknown ID", () => {
    expect(getProposalSessionRelations("unknown")).toEqual([]);
    expect(getSessionProposalRelations("unknown")).toEqual([]);
  });

  it("exposes a real link in both directions with source and limits", () => {
    render(
      <Router>
        <ProposalSessionLinks proposalId={MICROFOREST_PROPOSAL_ID} />
        <SessionProposalLinks sessionId={MICROFOREST_SESSION_ID} />
      </Router>,
    );
    const fromProposal = screen.getByRole("region", { name: "Sedute collegate" });
    const fromSession = screen.getByRole("region", { name: "Proposte civiche collegate" });
    expect(within(fromProposal).getByRole("link", { name: /^III Commissione consiliare permanente/ })).toHaveAttribute(
      "href", `/convocazioni/${MICROFOREST_SESSION_ID}`,
    );
    expect(within(fromSession).getByRole("link", { name: /microforesta/i })).toHaveAttribute(
      "href", proposalDossierHref(MICROFOREST_PROPOSAL_ID),
    );
    expect(within(fromSession).getByText(/Non sono acquisiti il testo originale/)).toBeInTheDocument();
    expect(within(fromProposal).getByRole("link", { name: "Fonte: Convocazione ufficiale della III Commissione" })).toHaveAttribute("href", getProposalSessionRelations(MICROFOREST_PROPOSAL_ID)[0].source.url);
  });
});
