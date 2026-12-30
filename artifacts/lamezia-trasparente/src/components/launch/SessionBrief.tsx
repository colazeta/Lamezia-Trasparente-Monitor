import { ArrowUpRight } from "lucide-react";
import { SourceLink } from "@/components/civic/SourceLink";
import type { CouncilSessionV0 } from "@/data/councilSessionV0";
import { summaryOf } from "@/data/sessionSummaries";
import "./sessionBrief.css";

/** Il riassunto della seduta: pochi punti, ognuno con la testata da cui viene. */
export function SessionBrief({ session }: { session: CouncilSessionV0 }) {
  const summary = summaryOf(session.id);
  if (!summary) return null;
  const testate = new Map(
    session.contextResearch.articles.map((a) => [a.url, a.publisher]),
  );
  return (
    <section
      id="in-breve"
      className="session-brief scroll-mt-36"
      aria-labelledby="in-breve-titolo"
    >
      <h2 id="in-breve-titolo">In breve</h2>
      <ul>
        {summary.points.map(({ text, sources }) => (
          <li key={text}>
            {text}
            <span>
              {sources.map((url) => (
                <SourceLink key={url} href={url} target="_blank" rel="noreferrer">
                  {testate.get(url) ?? "Fonte"}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </SourceLink>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <p>Dai resoconti dei giornali, non dal verbale. Per i voti fanno fede le delibere.</p>
    </section>
  );
}
