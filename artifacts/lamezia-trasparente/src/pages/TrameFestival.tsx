import type { ReactNode } from "react";
import { Link } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  ExternalLink,
} from "lucide-react";

import { CivicMonitorReturn } from "@/components/CivicMonitorReturn";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  getPublishedTrameFestivalCards,
  trameFestivalMethodology,
  trameFestivalQualityCriteria,
  type TramePublicCard,
} from "@/content/trameFestival";

const CONTENT_TYPE_LABELS: Record<TramePublicCard["content_type"], string> = {
  proposta: "Proposta",
  analisi_del_contesto: "Analisi del contesto",
  diagnosi: "Diagnosi",
  policy_suggestion: "Policy suggestion",
  memoria_civica: "Memoria civica",
  benchmark: "Benchmark",
  indicatore_potenziale: "Indicatore potenziale",
  accesso_civico_potenziale: "Accesso civico potenziale",
};

const TRANSCRIPT_STATUS_LABELS: Record<TramePublicCard["transcript_status"], string> = {
  not_started: "Transcript non avviato",
  auto_available: "Transcript automatico disponibile",
  downloaded: "Transcript scaricato",
  normalised: "Transcript normalizzato",
  review_required: "Revisione richiesta",
  human_verified: "Verificato umanamente",
  blocked: "Accesso transcript bloccato",
};

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

export function TrameFestival() {
  const publicCards = getPublishedTrameFestivalCards();

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 md:py-12">
      <Link
        href="/legalita"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Torna a Legalità
      </Link>

      <header className="mb-8 max-w-4xl space-y-3">
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
          Trame - Festival
        </h1>
        <p className="text-lg text-muted-foreground">
          {trameFestivalMethodology.subtitle}
        </p>
      </header>

      <section aria-labelledby="trame-public-cards" className="space-y-4">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              id="trame-public-cards"
              className="font-display text-2xl font-bold tracking-tight"
            >
              Idee, proposte e analisi approvate
            </h2>
          </div>
          {publicCards.length > 0 && (
            <Badge variant="outline">
              {publicCards.length}{" "}
              {publicCards.length === 1 ? "scheda" : "schede"}
            </Badge>
          )}
        </div>

        {publicCards.length > 0 ? (
          <div className="grid gap-4">
            {publicCards.map((card) => (
              <TramePublicCardView key={card.card_id} card={card} />
            ))}
          </div>
        ) : (
          <Empty className="border border-dashed border-border bg-muted/20">
            <EmptyHeader>
              <EmptyMedia variant="icon" className="bg-brand/10 text-brand">
                <BookOpenCheck className="h-6 w-6" aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Nessuna scheda pubblica approvata</EmptyTitle>
              <EmptyDescription>
                Ogni idea avrà il nome di chi parla e il minuto del video, dopo
                il controllo della redazione.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </section>

      <details className="method mt-8 max-w-3xl border-t border-border">
        <summary>Metodo pubblico</summary>
        <dl className="grid gap-3 text-sm md:grid-cols-2">
          <MethodItem label="Fonte principale">
            {trameFestivalMethodology.primarySource}
          </MethodItem>
          <MethodItem label="Criterio di selezione">
            {trameFestivalMethodology.selectionCriteria}
          </MethodItem>
          <MethodItem label="Stato trascrizioni">
            {trameFestivalMethodology.transcriptState}
          </MethodItem>
          <MethodItem label="Ultimo aggiornamento">
            {formatDate(trameFestivalMethodology.lastUpdated)}
          </MethodItem>
        </dl>
        <p className="mt-4 text-sm text-muted-foreground">
          {trameFestivalMethodology.knownLimits}
        </p>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {trameFestivalQualityCriteria.map((criterion) => (
            <li key={criterion}>{criterion}</li>
          ))}
        </ul>
      </details>

      <CivicMonitorReturn />
    </div>
  );
}

function MethodItem({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <dt className="font-semibold text-foreground">{label}</dt>
      <dd className="mt-1 text-muted-foreground">{children}</dd>
    </div>
  );
}

function TramePublicCardView({ card }: { card: TramePublicCard }) {
  return (
    <Card className="overflow-hidden p-0">
      <article className="p-5 md:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{CONTENT_TYPE_LABELS[card.content_type]}</Badge>
          <Badge variant="outline">
            {card.editorial_priority}
          </Badge>
          <Badge variant="outline">
            {card.verification_status}
          </Badge>
        </div>

        <h3 className="font-display text-xl font-bold tracking-tight">
          {card.card_title}
        </h3>

        <dl className="mt-4 grid gap-3 text-sm md:grid-cols-2">
          <MethodItem label="Interlocutore">
            {card.speaker_name}, {card.speaker_role}
          </MethodItem>
          <MethodItem label="Evento">
            {card.event_title}, Trame Festival {card.edition_year}
          </MethodItem>
          <MethodItem label="Data">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDate(card.event_date)}
            </span>
          </MethodItem>
          <MethodItem label="Fonte">
            <a
              href={card.video_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-primary hover:underline"
            >
              {card.source_label}, minuto {card.video_minute}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </MethodItem>
          <MethodItem label="Stato trascrizione">
            {TRANSCRIPT_STATUS_LABELS[card.transcript_status]}
          </MethodItem>
          <MethodItem label="Rilevanza territoriale">
            {card.territorial_relevance}
          </MethodItem>
        </dl>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <TextBlock title="Contenuto espresso">
            {card.content_summary}
          </TextBlock>
          <TextBlock title="Rilevanza per Lamezia">
            {card.relevance_for_lamezia}
          </TextBlock>
          <TextBlock title="Possibile traduzione civica">
            {card.possible_civic_translation}
          </TextBlock>
        </div>

        {card.editorial_note.trim() ? (
          <p className="mt-4 border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
            {card.editorial_note}
          </p>
        ) : null}
      </article>
    </Card>
  );
}

function TextBlock({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        {children}
      </p>
    </div>
  );
}
