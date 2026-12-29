import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { PropostePubbliche } from "@/pages/PropostePubbliche";
import { PUBLIC_PROPOSALS } from "@/data/propostePubbliche";
import { findCouncilSessionV0ReviewedRecord } from "@/data/councilSessionV0Reviewed";
import {
  getProposalSessionRelations,
  hasPublishableProposalSessionEvidence,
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

  it("preserves unique canonical relation IDs in both projections", () => {
    const relations = [
      ...getSessionProposalRelations(MICROFOREST_SESSION_ID),
      ...getSessionProposalRelations(SCORDOVILLO_SESSION_ID),
    ];
    expect(relations).toHaveLength(3);
    expect(new Set(relations.map((relation) => relation.id)).size).toBe(3);
    expect(relations[0].id).toBe(
      `proposal-session:official-agenda-topic:${MICROFOREST_PROPOSAL_ID}:${MICROFOREST_SESSION_ID}`,
    );
    for (const relation of relations) {
      expect(getProposalSessionRelations(relation.proposal.id).map((item) => item.id)).toContain(relation.id);
      expect(getSessionProposalRelations(relation.session.id).map((item) => item.id)).toContain(relation.id);
    }
  });

  it("requires complete source metadata on all three published relations", () => {
    const relations = [
      ...getSessionProposalRelations(MICROFOREST_SESSION_ID),
      ...getSessionProposalRelations(SCORDOVILLO_SESSION_ID),
    ];
    expect(relations).toHaveLength(3);
    for (const relation of relations) {
      expect(hasPublishableProposalSessionEvidence(relation)).toBe(true);
    }
  });

  it("rejects incomplete or malformed relation metadata without upgrading the claim", () => {
    const relation = getProposalSessionRelations(MICROFOREST_PROPOSAL_ID)[0];
    const valid = { source: relation.source, checkedAt: relation.checkedAt, limitation: relation.limitation };
    const invalid = [
      { ...valid, source: { ...valid.source, url: "" } },
      { ...valid, source: { ...valid.source, url: "/relative-source" } },
      { ...valid, source: { ...valid.source, url: "javascript:void(0)" } },
      { ...valid, source: { ...valid.source, url: "https://user@example.invalid/" } },
      { ...valid, source: { ...valid.source, label: " " } },
      { ...valid, checkedAt: "" },
      { ...valid, checkedAt: "2026-02-30" },
      { ...valid, checkedAt: "2026-12-01Tinvalid" },
      { ...valid, limitation: " " },
    ];
    for (const candidate of invalid) {
      expect(hasPublishableProposalSessionEvidence(candidate)).toBe(false);
    }
    expect(hasPublishableProposalSessionEvidence({ ...valid, checkedAt: "2024-02-29" })).toBe(true);
    expect(hasPublishableProposalSessionEvidence({ ...valid, checkedAt: "2026-12-01T12:00:00Z" })).toBe(true);
    expect(relation.verificationStatus).toBe("partial");
  });

  it("does not promote reviewed HOLD candidates merely because both records exist", () => {
    // #1963: N1/N2/S3 remain unproven identities, despite related subject matter.
    const candidates = [
      ["corso-numistrano-isola-pedonale-natalizia-branca-raso-2026", "albo-2026-287720-commissione-vi-2026-12-01"],
      ["corso-numistrano-isola-pedonale-natalizia-branca-raso-2026", "editorial-commissione-isola-pedonale-2026-11"],
      ["polo-sportivo-paralimpico-stretto-iona-2026", "albo-2026-2861-commissioni-iii-iv-2026-09-07"],
    ] as const;
    for (const [proposalId, sessionId] of candidates) {
      expect(PUBLIC_PROPOSALS.some((proposal) => proposal.id === proposalId)).toBe(true);
      expect(findCouncilSessionV0ReviewedRecord(sessionId)).toBeTruthy();
      expect(getProposalSessionRelations(proposalId).some((relation) => relation.session.id === sessionId)).toBe(false);
      expect(getSessionProposalRelations(sessionId).some((relation) => relation.proposal.id === proposalId)).toBe(false);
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


describe("proposal dossier metadata", () => {
  it("links only documented proposals to their atlas references", () => {
    const seed = PUBLIC_PROPOSALS.find((entry) => !entry.sourceUrl)!;
    for (const id of [seed.id, MICROFOREST_PROPOSAL_ID]) {
      const location = memoryLocation({ path: proposalDossierHref(id) });
      const page = render(
        <Router hook={location.hook} searchHook={location.searchHook}>
          <PropostePubbliche />
        </Router>,
      );
      const link = screen.queryByRole("link", { name: /Temi e luoghi/ });
      if (id === seed.id) expect(link).toBeNull();
      else expect(link).toHaveAttribute("href", "/temi?rif=proposta%3A" + id);
      page.unmount();
    }
  });

  it.each([
    [MICROFOREST_PROPOSAL_ID, proposalDossierHref(MICROFOREST_PROPOSAL_ID)],
    ["unknown-proposal", "/proposte-civiche"],
  ])("emits clean metadata for %s", (id, canonical) => {
    const location = memoryLocation({
      path: proposalDossierHref(id) + "&utm_source=test",
    });
    render(
      <Router hook={location.hook} searchHook={location.searchHook}>
        <PropostePubbliche />
      </Router>,
    );
    expect(screen.getByText("Dossier della proposta")).toBeVisible();
    const heading = screen.getByRole("heading", { level: 1 });
    if (id === "unknown-proposal") expect(heading).toHaveTextContent("Dossier della proposta");
    else expect(heading).toHaveTextContent(/microforesta/i);
    const expected = new URL(canonical, window.location.origin).href;
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute("href", expected);
    expect(document.head.querySelector('meta[property="og:url"]')).toHaveAttribute("content", expected);
    if (id === "unknown-proposal") {
      expect(screen.getByRole("status")).toHaveTextContent(/Proposta non trovata/);
    }
  });
});
