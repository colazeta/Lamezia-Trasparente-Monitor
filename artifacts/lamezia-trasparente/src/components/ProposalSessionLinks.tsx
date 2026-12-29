import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import {
  getProposalSessionRelations,
  getSessionProposalRelations,
  proposalDossierHref,
  type ProposalSessionRelation,
} from "@/data/proposalSessionRelations";

function RelationEvidence({ relation }: { relation: ProposalSessionRelation }) {
  return (
    <div className="mt-1 max-w-3xl space-y-1 text-sm leading-relaxed text-muted-foreground">
      <p>
        {relation.kind === "official_agenda_topic"
          ? "Calendarizzazione documentata · ordine del giorno ufficiale"
          : "Cronaca della seduta · fonte editoriale"}
      </p>
      <p>{relation.limitation}</p>
      <a
        href={relation.source.url}
        target="_blank"
        rel="noreferrer"
        className="font-semibold text-primary hover:underline"
      >
        Fonte: {relation.source.label}
      </a>
      <p>Verifica della fonte: {relation.checkedAt.slice(0, 10)}</p>
    </div>
  );
}

export function ProposalSessionLinks({
  proposalId,
  heading: Heading = "h4",
}: {
  proposalId: string;
  /** h2 nella pagina del dossier, h4 dentro una riga dell’archivio. */
  heading?: "h2" | "h4";
}) {
  const relations = getProposalSessionRelations(proposalId);
  if (!relations.length) return null;
  return (
    <section aria-label="Sedute collegate" className="mt-3 border-t border-border py-3">
      <Heading className={Heading === "h2" ? "text-lg font-semibold tracking-tight" : "text-sm font-semibold"}>Sedute collegate</Heading>
      <ul className="mt-2 space-y-3">
        {relations.map((relation) => (
          <li key={relation.id}>
            <Link
              href={`/convocazioni/${relation.session.id}`}
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              {relation.session.title.value ?? "Consulta la seduta"}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <RelationEvidence relation={relation} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SessionProposalLinks({ sessionId }: { sessionId: string }) {
  const relations = getSessionProposalRelations(sessionId);
  if (!relations.length) return null;
  return (
    <section aria-label="Proposte civiche collegate" className="mt-5 border-t border-border py-4 sm:py-5">
      <h2 className="text-lg font-semibold">Proposte civiche collegate</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Consulta i dossier correlati senza confondere il collegamento con una decisione o un esito amministrativo.
      </p>
      <ul className="mt-3 space-y-4">
        {relations.map((relation) => (
          <li key={relation.id}>
            <Link
              href={proposalDossierHref(relation.proposal.id)}
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              {relation.proposal.title}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <RelationEvidence relation={relation} />
          </li>
        ))}
      </ul>
    </section>
  );
}
