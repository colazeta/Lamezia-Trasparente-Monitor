import { Link } from "wouter";
import {
  getCanonicalProposalPresentation,
  getLatestProposalEvents,
  PUBLIC_PROPOSALS,
  type PublicProposal,
} from "@/data/propostePubbliche";

const day = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", timeZone: "UTC" });

/** Le tre proposte con il passaggio documentato più recente, senza promotori in vetrina. */
export function latestProposals(all: readonly PublicProposal[], limit = 3) {
  const seen = new Map<string, string>();
  for (const { proposalId, event } of getLatestProposalEvents(all, Infinity)) {
    if (!seen.has(proposalId)) seen.set(proposalId, event.date);
    if (seen.size === limit) break;
  }
  return [...seen].map(([id, date]) => ({ proposal: all.find((p) => p.id === id)!, date }));
}

export default function LatestProposals() {
  return (
    <section aria-labelledby="opening-proposals" className="ap-entry">
      <div className="ap-top">
        <h2 id="opening-proposals">Proposte civiche</h2>
        <span>Ultimi passaggi</span>
      </div>
      <ol>
        {latestProposals(PUBLIC_PROPOSALS).map(({ proposal, date }) => (
          <li key={proposal.id}>
            <Link href={"/proposte-civiche?proposta=" + encodeURIComponent(proposal.id)}>
              {getCanonicalProposalPresentation(proposal).title}
            </Link>
            <time dateTime={date}>{day.format(new Date(date))}</time>
          </li>
        ))}
      </ol>
    </section>
  );
}
