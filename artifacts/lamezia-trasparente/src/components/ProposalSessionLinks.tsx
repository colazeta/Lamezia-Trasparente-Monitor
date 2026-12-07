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
    <div className="mt-1 space-y-1 text-xs leading-relaxed text-muted-foreground">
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

export function ProposalSessionLinks({ proposalId }: { proposalId: string }) {
  const relations = getProposalSessionRelations(proposalId);
  if (!relations.length) return null;
  return (
    <section aria-label="Sedute collegate" className="mt-3 rounded-lg border border-border p-3">
      <h4 className="text-sm font-semibold">Sedute collegate</h4>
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
    <section aria-label="Proposte civiche collegate" className="mt-5 rounded-xl border border-border bg-card p-4 sm:p-5">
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
