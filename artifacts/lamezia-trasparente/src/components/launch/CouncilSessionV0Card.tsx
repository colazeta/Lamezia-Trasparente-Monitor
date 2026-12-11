import { Link } from "wouter";
import {
  AlertTriangle,
  CalendarOff,
  ArrowUpRight,
  Clock3,
  ExternalLink,
  FileText,
  Info,
  ListChecks,
  Newspaper,
  ShieldCheck,
  Video,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CivicDateStamp, civilDayKey } from "@/components/civic/CivicDateStamp";
import "./sessionProgramme.css";
import {
  councilSessionV0DemoFixture,
  councilSessionV0ContextMediaAvailabilityLabels,
  councilSessionV0ContextMediaTypeLabels,
  councilSessionV0ContextRelationshipLabels,
  councilSessionV0FieldStatusLabels,
  councilSessionV0StatusLabels,
  type CouncilSessionV0,
  type CouncilSessionV0Field,
  type CouncilSessionV0FieldStatus,
  type CouncilSessionV0SourceReviewStatus,
} from "@/data/councilSessionV0";

function formatDate(value: string | null) {
  if (!value) return "Data da verificare";
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(isDateOnly ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(
    "it-IT",
    isDateOnly
      ? { dateStyle: "long", timeZone: "UTC" }
      : {
          dateStyle: "long",
          timeStyle: "short",
          timeZone: "Europe/Rome",
        },
  ).format(date);
}

function formatPublishedDate(value: string | null) {
  if (!value) return "Data non disponibile";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("it-IT", {
    dateStyle: "long",
    timeZone: "Europe/Rome",
  }).format(date);
}

function sourceReviewLabel(
  status: CouncilSessionV0SourceReviewStatus | undefined,
) {
  if (!status) {
    return "Solo copertura editoriale";
  }
  if (status === "reviewed_against_official_attachment") {
    return "Allegato ufficiale controllato";
  }
  if (status === "reviewed_against_later_official_source") {
    return "Fonte istituzionale successiva controllata";
  }
  if (status === "reviewed_against_official_decisions") return "Delibere ufficiali controllate";
  return "Metadati ufficiali disponibili";
}

function sourceReviewDescription(
  status: CouncilSessionV0SourceReviewStatus | undefined,
) {
  if (!status) {
    return "Fonte istituzionale non ancora acquisita; la copertura editoriale resta separata dai campi ufficiali";
  }
  if (status === "reviewed_against_official_attachment") {
    return "Metadati e allegato ufficiale controllati";
  }
  if (status === "reviewed_against_later_official_source") {
    return "Avviso ufficiale e fonte istituzionale successiva controllati";
  }
  if (status === "reviewed_against_official_decisions") return "Le delibere attestano lo svolgimento; la convocazione è una fonte distinta";
  return "Metadati ufficiali acquisiti; allegato non ancora revisionato";
}

function textValue(field: CouncilSessionV0Field<unknown>) {
  if (
    (field.key === "scheduledAt" || field.key === "lastCheckedAt") &&
    typeof field.value === "string"
  ) {
    return formatDate(field.value);
  }

  if (field.key === "sessionStatus" && typeof field.value === "string") {
    return (
      councilSessionV0StatusLabels[
        field.value as keyof typeof councilSessionV0StatusLabels
      ] ?? field.value
    );
  }

  if (typeof field.value === "string" && field.value.trim()) {
    return field.value;
  }

  return "Non disponibile";
}

function FieldValue({ field }: { field: CouncilSessionV0Field<unknown> }) {
  if (Array.isArray(field.value)) {
    if (field.value.length === 0) return <p>Non disponibile</p>;
    const listClass =
      "space-y-1.5 pl-5 text-sm leading-relaxed text-foreground";
    if (field.key === "agenda") {
      return (
        <ol className={`${listClass} list-decimal`}>
          {field.value.map((item, index) => (
            <li key={`${field.key}-${index}`}>{String(item)}</li>
          ))}
        </ol>
      );
    }
    return (
      <ul className={`${listClass} list-disc`}>
        {field.value.map((item, index) => (
          <li key={`${field.key}-${index}`}>{String(item)}</li>
        ))}
      </ul>
    );
  }

  if (field.key === "sourceLink" && field.sourceUrl && field.value) {
    return (
      <a
        href={field.sourceUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        {String(field.value)}
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    );
  }

  return <p className="text-sm text-foreground">{textValue(field)}</p>;
}

const FIELD_BADGE_VARIANTS: Record<
  CouncilSessionV0FieldStatus,
  "success" | "warning" | "secondary" | "outline"
> = {
  verificato: "success",
  parziale: "warning",
  assente: "outline",
  da_verificare: "warning",
  fixture_dimostrativa: "outline",
};

export function CouncilSessionV0Notice({
  session,
  compact = false,
}: {
  session: CouncilSessionV0;
  compact?: boolean;
}) {
  if (session.isDemoFixture) {
    return (
      <div className="rounded-2xl border border-amber-300/50 bg-amber-50 p-4 text-amber-950 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100">
        <div className="flex gap-3">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0"
            aria-hidden="true"
          />
          <div className="space-y-1 text-sm leading-relaxed">
            <p className="font-semibold">Fallback dimostrativo dichiarato</p>
            <p>
              Questa scheda usa una fixture tecnica e non rappresenta una
              convocazione reale. Non va usata come fonte civica.
            </p>
            {!compact && (
              <p>
                I contenuti reali richiedono fonte originaria, stato del dato,
                limiti e data di controllo.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!session.provenance) {
    return (
      <div className="rounded-2xl border border-amber-300/50 bg-amber-50 p-4 text-amber-950 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100">
        <div className="flex gap-3">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0"
            aria-hidden="true"
          />
          <div className="space-y-1 text-sm leading-relaxed">
            <p className="font-semibold">
              Segnalazione da copertura editoriale
            </p>
            <p>
              Non è stata acquisita una fonte istituzionale associabile con
              precisione. Data, ora, ordine del giorno e stato non sono dati
              ufficialmente verificati.
            </p>
            {!compact && (
              <p>
                L&apos;articolo collegato serve soltanto a documentare il
                contesto e non prova programmazione, svolgimento, votazioni o
                risultati.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-brand/30 bg-brand/5 p-4">
      <div className="flex gap-3">
        <ShieldCheck
          className="mt-0.5 h-5 w-5 shrink-0 text-brand"
          aria-hidden="true"
        />
        <div className="space-y-1 text-sm leading-relaxed">
          <p className="font-semibold text-foreground">
            Scheda collegata a fonte ufficiale
          </p>
          <p className="text-muted-foreground">
            La scheda parte dalla pubblicazione Albo{" "}
            {session.provenance?.publicationNumber}.
            {session.provenance.sourceReviewStatus === "reviewed_against_official_decisions"
              ? " Le delibere documentano che la seduta si è tenuta; non sostituiscono la convocazione."
              : session.provenance.sourceReviewStatus ===
            "reviewed_against_later_official_source"
              ? " Una fonte istituzionale successiva verifica gli elementi dichiarati nella scheda."
              : " La convocazione documenta una programmazione o un avviso: non prova, da sola, che la seduta si sia svolta."}
          </p>
          {!compact && (
            <p className="text-muted-foreground">
              Ogni campo distingue ciò che è stato verificato, ciò che è
              parziale e ciò che non è stato rilevato nella fonte consultata.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function CouncilSessionV0DemoNotice({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <CouncilSessionV0Notice
      session={councilSessionV0DemoFixture}
      compact={compact}
    />
  );
}

// A date in the press or a publication date is not a verified appointment.
export function officialSessionDate(session: CouncilSessionV0) {
  const { scheduledAt, provenance } = session;
  const value = scheduledAt.value;
  return provenance && provenance.sourceReviewStatus !== "official_metadata_only" &&
    !session.isDemoFixture && scheduledAt.sourceStatus === "verificato" &&
    value && civilDayKey(value) && (!value.includes("T") || /(?:Z|[+-]\d{2}:?\d{2})$/.test(value))
    ? value
    : null;
}

function SessionMark({ session }: { session: CouncilSessionV0 }) {
  const value = officialSessionDate(session);
  return (
    <div className="session-mark" aria-hidden="true">
      {value ? (
        <CivicDateStamp value={value} tone={session.kind === "council" ? "brand" : "primary"} />
      ) : (
        <span className="session-mark-unknown"><CalendarOff size={26} /></span>
      )}
    </div>
  );
}

function SessionWhen({ session, full = false }: { session: CouncilSessionV0; full?: boolean }) {
  const value = officialSessionDate(session);
  if (!value) {
    return <span className="session-when session-unconfirmed">{session.isDemoFixture ? "Esempio dimostrativo" : "Data da verificare"}</span>;
  }
  const instant = new Date(value);
  const timed = value.includes("T");
  const weekday = instant.toLocaleDateString("it-IT", { weekday: "long", timeZone: "Europe/Rome" });
  const hour = timed ? instant.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" }) : "";
  return (
    <time className="session-when" dateTime={value}>
      <span>{weekday}</span>
      {full ? (
        <span>{formatDate(value)}</span>
      ) : (
        <>
          <span className="sr-only">{formatDate(value)}</span>
          {timed && <span aria-hidden="true" className="inline-flex items-center gap-1.5"><Clock3 size={15} />{hour}</span>}
        </>
      )}
    </time>
  );
}

function sessionHeading(session: CouncilSessionV0) {
  const title = session.title.value ?? "Scheda seduta";
  return officialSessionDate(session)
    ? title.replace(/ — seduta del(?:l[’']| )\d{1,2} [a-z]+ \d{4}$/i, "")
    : title;
}

export function CouncilSessionV0SummaryCard({
  session,
  archiveQuery,
  archiveSearch,
  noticeScope,
}: {
  session: CouncilSessionV0;
  archiveQuery?: string;
  archiveSearch?: string;
  noticeScope?: "multiple" | "single";
}) {
  const isDemo = session.isDemoFixture;
  const reviewedSourceLabel = sourceReviewLabel(
    session.provenance?.sourceReviewStatus,
  );
  const contextArticleCount = session.contextResearch.articles.length;
  const contextMediaCount = session.contextResearch.media.length;
  const verifiedDate = officialSessionDate(session);
  const hasVerifiedAgenda =
    session.agenda.sourceStatus === "verificato" &&
    (session.agenda.value?.length ?? 0) > 0;

  const headline = sessionHeading(session);
  const agendaPreview = noticeScope && hasVerifiedAgenda && verifiedDate && session.agenda.value?.[0];
  const review = session.provenance?.sourceReviewStatus;
  const note = isDemo
    ? "Esempio tecnico privo di valore informativo reale."
    : !session.provenance
      ? "La scheda registra soltanto una copertura editoriale. Data, ora, ordine del giorno e stato restano da verificare su fonte istituzionale."
      : !verifiedDate || review === "official_metadata_only"
        ? "Avviso individuato nell’Albo. Data, ora e ordine del giorno restano da verificare."
        : review === "reviewed_against_official_decisions"
          ? "Le delibere attestano lo svolgimento, non l’orario convocato o l’ordine del giorno completo."
          : review === "reviewed_against_later_official_source"
            ? verifiedDate.includes("T") && hasVerifiedAgenda
              ? "Data, ora e ordine del giorno sono stati verificati sull’allegato ufficiale. Una fonte istituzionale successiva aggiorna lo stato della seduta."
              : "Una fonte istituzionale successiva conferma data e svolgimento. Orario e ordine del giorno completo non sono disponibili."
            : session.provenance.archivedDocumentUrl
              ? "Consulta l’allegato ufficiale archiviato nella scheda."
              : "Il documento è consultabile presso il Comune, finché disponibile.";

  return (
    <article data-testid="council-session-summary" className="session-list-item">
      <SessionMark session={session} />
      <div className="session-list-title">
        <div className="session-meta">
          <SessionWhen session={session} />
          <span className="session-status">
            {councilSessionV0StatusLabels[session.sessionStatus.value ?? "non_verificata"]}
          </span>
        </div>
        <h3>{headline}{session.title.value && headline !== session.title.value && (
          <span className="sr-only">{session.title.value.slice(headline.length)}</span>
        )}</h3>
      </div>
      <div className="session-list-body">
        {agendaPreview && (
          <p className="session-agenda-preview">
            <span>{noticeScope === "multiple" ? "Nell’avviso per più date" : "Primo punto all’ordine del giorno"}</span>
            {" · "}{agendaPreview}
          </p>
        )}
        <p className="session-source">
          <strong>{isDemo ? "Fixture dimostrativa" : reviewedSourceLabel}</strong>{" "}
          <span>{note}</span>
        </p>
        {!isDemo && (
          <details className="session-context">
            <summary>Ricerca di contesto{contextArticleCount + contextMediaCount > 0 ? ` (${contextArticleCount + contextMediaCount})` : ""}</summary>
            <p>
              {session.contextResearch.status === "reviewed_matches"
                ? [
                    contextArticleCount > 0
                      ? `${contextArticleCount} ${contextArticleCount === 1 ? "articolo contestuale revisionato" : "articoli contestuali revisionati"}`
                      : null,
                    contextMediaCount > 0
                      ? `${contextMediaCount} ${contextMediaCount === 1 ? "video revisionato" : "video revisionati"}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "Ricerca di contesto revisionata"
                : session.contextResearch.status === "checked_no_match"
                  ? "Ricerca di contesto eseguita: nessuna corrispondenza sufficientemente precisa"
                  : "Ricerca di contesto da eseguire"}
            </p>
          </details>
        )}
        <div className="session-actions">
          <Link
            href={`/convocazioni/${session.id}`}
            state={archiveQuery || archiveSearch ? {
              sessionArchiveQuery: archiveQuery,
              sessionArchiveSearch: archiveSearch,
            } : undefined}
          >
            {isDemo ? "Apri scheda demo" : "Apri scheda"}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          {session.sourceLink.sourceUrl ? (
            <a href={session.sourceLink.sourceUrl} target="_blank" rel="noreferrer">
              Fonte ufficiale
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          ) : (
            <Link href="/fonti-dati">Fonti e limiti</Link>
          )}
        </div>
      </div>
    </article>
  );
}

export function CouncilSessionV0DemoSummaryCard() {
  return <CouncilSessionV0SummaryCard session={councilSessionV0DemoFixture} />;
}

export function CouncilSessionV0Detail({
  session,
}: {
  session: CouncilSessionV0;
}) {
  const isDemo = session.isDemoFixture;
  const followUpDocuments = [
    session.liveStreaming,
    session.recording,
    session.minutesOrReport,
  ] as const;
  const availableFollowUpDocuments = followUpDocuments.filter(
    (field) => typeof field.value === "string" && field.value.trim().length > 0,
  );
  const technicalFields = [
    session.scheduledAt,
    session.agenda,
    ...followUpDocuments,
  ] as const;
  const agendaAvailable = (session.agenda.value?.length ?? 0) > 0;
  const displayTitle = sessionHeading(session);
  const detailStatusLabel =
    session.sessionStatus.value === "programmata"
      ? "Programmata"
      : session.sessionStatus.value === "svolta"
        ? "Svolta"
        : session.sessionStatus.value === "sospesa"
          ? "Sospesa"
          : session.sessionStatus.value === "rinviata"
            ? "Rinviata"
            : "Non verificato";
  const hasContextMedia = session.contextResearch.media.length > 0;
  const hasContextArticles = session.contextResearch.articles.length > 0;
  const hasEditorialAgenda =
    (session.contextResearch.editorialAgenda?.length ?? 0) > 0;
  const contextItemCount =
    session.contextResearch.articles.length +
    session.contextResearch.media.length;
  const hasContextItems = contextItemCount > 0;
  const decisionProvenance =
    session.provenance?.sourceReviewStatus === "reviewed_against_official_decisions"
      ? session.provenance
      : null;
  const decisionSources = decisionProvenance
    ? [
        {
          publicationNumber: decisionProvenance.publicationNumber,
          sourceLabel: decisionProvenance.sourceLabel,
          sourceUrl: decisionProvenance.documentUrl ?? decisionProvenance.sourceUrl,
          archivedDocumentUrl: decisionProvenance.archivedDocumentUrl,
          verificationNote: null,
        },
        ...(decisionProvenance.supplementalEvidence ?? []),
      ]
    : [];
  const hasDocuments = decisionSources.length > 0 || availableFollowUpDocuments.length > 0;
  const sectionLinkClass = "session-jump";

  const contextStatusLabel =
    session.contextResearch.status === "checked_no_match"
      ? "Nessun risultato"
      : session.contextResearch.status === "not_run"
        ? "Da controllare"
        : contextItemCount === 0
          ? "Ricerca eseguita"
          : contextItemCount === 1
            ? "1 collegamento"
            : `${contextItemCount} collegamenti`;

  const documents = (
    <section
      id="documenti-ufficiali"
      aria-labelledby="session-documents-title"
      className="session-section scroll-mt-36"
    >
      <div className="flex items-center gap-2.5">
        <span
          className={
            "flex items-center justify-center rounded-md bg-brand/10 text-brand " +
            (hasDocuments ? "h-8 w-8" : "h-7 w-7")
          }
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="session-documents-title"
            className={
              "font-display font-bold tracking-tight " +
              (hasDocuments
                ? "text-xl"
                : "text-base")
            }
          >
            {decisionSources.length > 0 ? "Delibere della seduta" : "Documenti e registrazioni"}
          </h2>
          {!hasDocuments && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              Nessun documento successivo disponibile.
            </p>
          )}
        </div>
      </div>

      {decisionSources.length > 0 && (
        <>
          <p className="mt-2 text-sm text-muted-foreground">
            Questi atti documentano i temi indicati, non l&apos;intero ordine del giorno o il verbale.
          </p>
          <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
            {decisionSources.map((evidence) => (
              <li key={evidence.publicationNumber} className="px-3 py-1">
                {evidence.sourceUrl && (
                  <a
                    href={evidence.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-11 items-center justify-between gap-2 py-2 text-sm font-semibold text-brand hover:underline"
                  >
                    {evidence.verificationNote ?? evidence.sourceLabel}
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                )}
                {evidence.archivedDocumentUrl && evidence.publicationNumber !== decisionProvenance?.publicationNumber && (
                  <a
                    href={evidence.archivedDocumentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center text-xs font-semibold text-brand hover:underline"
                  >
                    Copia archiviata {evidence.publicationNumber}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {availableFollowUpDocuments.length > 0 ? (
        <ul className="mt-4 divide-y divide-border rounded-xl border border-border">
          {availableFollowUpDocuments.map((field) => (
            <li
              key={field.key}
              className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="font-semibold text-foreground">
                {field.label}
              </span>
              {field.sourceUrl ? (
                <a
                  href={field.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  {field.value}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <span className="text-sm text-muted-foreground">
                  {field.value}
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );

  return (
    <article className="session-programme">
      <header className="session-masthead">
        <div className="session-masthead-grid">
          <SessionMark session={session} />
          <div className="min-w-0">
            <SessionWhen session={session} full />
            <h1>{displayTitle}</h1>
          </div>
        </div>

        <div className="session-review">
          <dl>
            <div>
              <dt>Stato della seduta</dt>
              <dd>{detailStatusLabel}</dd>
            </div>
            <div>
              <dt>Verifica</dt>
              <dd>{isDemo ? "Scheda demo" : sourceReviewLabel(session.provenance?.sourceReviewStatus)}</dd>
            </div>
          </dl>
          <div className="session-evidence">
            {!decisionProvenance && <FieldValue field={session.sourceLink} />}
            <p className="flex items-start gap-2 text-sm leading-5 text-muted-foreground">
              <ShieldCheck
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand"
                aria-hidden="true"
              />
              {isDemo
                ? "Esempio tecnico: non descrive una seduta reale."
                : !session.provenance
                  ? "La copertura editoriale non prova lo svolgimento della seduta."
                  : session.sessionStatus.value === "svolta" &&
                    session.sessionStatus.sourceStatus === "verificato"
                  ? session.provenance.sourceReviewStatus === "reviewed_against_official_decisions"
                    ? "Le delibere attestano che la seduta si è tenuta."
                    : "Una fonte istituzionale successiva conferma la seduta."
                  : session.sessionStatus.value === "sospesa" &&
                      session.sessionStatus.sourceStatus === "verificato"
                    ? "Una fonte istituzionale successiva conferma che la seduta si è tenuta ed è stata sospesa."
                    : "La convocazione non prova lo svolgimento della seduta."}
            </p>
          </div>
        </div>
      </header>

      <nav
        aria-label="Sezioni della scheda"
        className="session-index"
      >
        <div className="flex flex-wrap gap-x-5 text-sm font-semibold">
          {agendaAvailable && (
            <a href="#ordine-del-giorno" className={sectionLinkClass}>Ordine del giorno</a>
          )}
          {hasDocuments && (
            <a href="#documenti-ufficiali" className={sectionLinkClass}>
              {decisionSources.length > 0 ? `Delibere (${decisionSources.length})` : "Documenti"}
            </a>
          )}
          {(hasContextItems || hasEditorialAgenda) && (
            <a href="#contenuti-collegati" className={sectionLinkClass}>
              {hasContextMedia ? (hasContextArticles ? "Video e articoli" : "Video e interviste")
                : hasContextArticles ? "Articoli" : "Temi dalla copertura"}
            </a>
          )}
          <a href="#fonti-limiti-v0" className={sectionLinkClass}>Fonti</a>
        </div>
      </nav>

      {agendaAvailable ? (
        <section
          id="ordine-del-giorno"
          aria-labelledby="session-agenda-title"
          className="scroll-mt-36"
        >
          <div className="session-agenda">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand/10 text-brand">
                  <ListChecks className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2
                  id="session-agenda-title"
                  className="font-display text-2xl font-bold tracking-tight"
                >
                  Ordine del giorno
                </h2>
              </div>
              <Badge
                variant={FIELD_BADGE_VARIANTS[session.agenda.sourceStatus]}
                className="whitespace-normal"
              >
                {session.agenda.sourceStatus === "verificato"
                  ? "Verificato"
                  : session.agenda.sourceStatus === "parziale"
                    ? "Parziale"
                    : session.agenda.sourceStatus === "fixture_dimostrativa"
                      ? "Dimostrativo"
                      : "Non disponibile"}
              </Badge>
            </div>
            <div className="session-agenda-items">
              <FieldValue field={session.agenda} />
            </div>
            {session.agenda.sourceLinkLabel && (
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{session.agenda.limit}</p>
            )}
            {session.agenda.sourceUrl && (
              <a
                href={session.agenda.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand hover:underline"
              >
                {session.agenda.sourceLinkLabel ?? "Consulta l’ordine del giorno ufficiale"}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </section>
      ) : (
        <p id="ordine-del-giorno" className="scroll-mt-24 text-sm text-muted-foreground">
          Ordine del giorno non disponibile.
        </p>
      )}

      {hasDocuments && documents}

      <section
        id="contenuti-collegati"
        aria-labelledby="session-context-title"
        className="session-section scroll-mt-36"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand/10 text-brand">
              <Newspaper className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2
              id="session-context-title"
              className="font-display text-xl font-bold tracking-tight"
            >
              Copertura della seduta
            </h2>
          </div>
          <Badge variant="outline" className="whitespace-normal">
            {contextStatusLabel}
          </Badge>
        </div>

        {hasContextItems ? (
          <div className="mt-5 space-y-6">
            {hasContextMedia && (
              <div aria-labelledby="session-media-title">
                <h3
                  id="session-media-title"
                  className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-foreground"
                >
                  <Video className="h-4 w-4 text-brand" aria-hidden="true" />
                  Video e interviste
                </h3>

                <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
                  {session.contextResearch.media.map((media) => (
                    <li key={media.url} className="p-4">
                      <a
                        href={media.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-start gap-1.5 font-semibold text-foreground hover:text-brand hover:underline"
                      >
                        {media.title}
                        <ExternalLink
                          className="mt-1 h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {media.publisher} ·{" "}
                        {formatPublishedDate(media.publishedAt)}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {
                          councilSessionV0ContextMediaTypeLabels[
                            media.mediaType
                          ]
                        }{" "}
                        ·{" "}
                        {
                          councilSessionV0ContextMediaAvailabilityLabels[
                            media.availability
                          ]
                        }
                        {media.availability === "live"
                          ? ` al controllo del ${formatDate(media.reviewedAt)}`
                          : ""}
                      </p>
                      <details className="mt-2 text-xs text-muted-foreground">
                        <summary className="cursor-pointer font-semibold text-brand">
                          Perché è collegato
                        </summary>
                        <p className="mt-2 leading-relaxed">
                          {media.relevanceNote}
                        </p>
                      </details>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {hasContextArticles && (
              <div aria-labelledby="session-articles-title">
                <h3
                  id="session-articles-title"
                  className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-foreground"
                >
                  <Newspaper
                    className="h-4 w-4 text-brand"
                    aria-hidden="true"
                  />
                  Articoli e contesto
                </h3>

                <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
                  {session.contextResearch.articles.map((article) => (
                    <li key={article.url} className="p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="secondary"
                          className="whitespace-normal"
                        >
                          {
                            councilSessionV0ContextRelationshipLabels[
                              article.relationship
                            ]
                          }
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {article.publisher} ·{" "}
                          {formatPublishedDate(article.publishedAt)}
                        </span>
                      </div>
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-start gap-1.5 font-semibold leading-snug text-foreground hover:text-brand hover:underline"
                      >
                        {article.title}
                        <ExternalLink
                          className="mt-1 h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                      <details className="mt-2 text-xs text-muted-foreground">
                        <summary className="cursor-pointer font-semibold text-brand">
                          Perché è collegato
                        </summary>
                        <p className="mt-2 leading-relaxed">
                          {article.relevanceNote}
                        </p>
                      </details>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            {session.contextResearch.status === "not_run"
              ? "Nessun contenuto ancora revisionato."
              : "Nessun articolo o video pertinente trovato."}
          </p>
        )}

        {hasContextItems && !hasContextMedia && (
          <p className="mt-3 text-xs text-muted-foreground">
            Nessun video verificabile trovato.
          </p>
        )}
        {hasContextItems && !hasContextArticles && (
          <p className="mt-3 text-xs text-muted-foreground">
            Nessun articolo pertinente trovato.
          </p>
        )}

        {hasEditorialAgenda && (
          <div className="mt-6 border-t border-border pt-5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-foreground">
              Temi emersi dalla copertura
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Ricostruzione editoriale distinta dall&apos;ordine del giorno
              ufficiale: non certifica trattazione, votazioni o risultati.
            </p>
            <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
              {session.contextResearch.editorialAgenda?.map((item) => (
                <li key={item.title} className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="font-semibold leading-snug text-foreground">
                      {item.title}
                    </p>
                    <Badge variant="secondary" className="whitespace-normal">
                      Confidenza{" "}
                      {item.confidence === "high"
                        ? "alta"
                        : item.confidence === "medium"
                          ? "media"
                          : "bassa"}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {item.reason}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3">
                    {item.sourceUrls.map((url, index) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                      >
                        Fonte editoriale {index + 1}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div
          className={
            "flex flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-start sm:justify-between " +
            (hasContextItems ? "mt-5 border-t border-border pt-4" : "mt-3")
          }
        >
          {hasContextItems && (
            <p>Articoli e video non sostituiscono le fonti ufficiali.</p>
          )}
          <details className="shrink-0 sm:max-w-xl">
            <summary className="cursor-pointer font-semibold text-brand">
              Dettagli della ricerca
            </summary>
            <p className="mt-2 leading-relaxed">
              {session.contextResearch.searchNote}
            </p>
            {session.contextResearch.checkedAt && (
              <p className="mt-2">
                Controllata il {formatDate(session.contextResearch.checkedAt)}.
              </p>
            )}
          </details>
        </div>
      </section>

      {!hasDocuments && documents}

      <details
        id="fonti-limiti-v0"
        className="session-footnotes group scroll-mt-36"
      >
        <summary className="flex cursor-pointer list-none items-center gap-2.5 p-4 font-display text-base font-semibold tracking-tight">
          <Info className="h-4 w-4 text-brand" aria-hidden="true" />
          Fonti, verifiche e limiti
          <span className="ml-auto text-sm font-normal text-muted-foreground group-open:hidden">
            Mostra dettagli
          </span>
          <span className="ml-auto hidden text-sm font-normal text-muted-foreground group-open:inline">
            Nascondi dettagli
          </span>
        </summary>

        <div className="border-t border-border p-5 md:p-6">
          {isDemo ? (
            <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
              <li>La fixture non contiene una fonte reale.</li>
              <li>Non certifica copertura storica né una seduta effettiva.</li>
              <li>Serve esclusivamente a verificare struttura e copy.</li>
            </ul>
          ) : session.provenance ? (
            <dl className="grid gap-4 text-sm md:grid-cols-2">
              <div>
                <dt className="font-semibold text-foreground">
                  Pubblicazione Albo
                </dt>
                <dd className="mt-1 text-muted-foreground">
                  {session.provenance?.publicationNumber}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Acquisita il</dt>
                <dd className="mt-1 text-muted-foreground">
                  {formatDate(session.provenance?.retrievedAt ?? null)}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">
                  Ultimo controllo
                </dt>
                <dd className="mt-1 text-muted-foreground">
                  {formatDate(session.lastCheckedAt.value)}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">
                  Stato della fonte
                </dt>
                <dd className="mt-1 text-muted-foreground">
                  {sourceReviewDescription(
                    session.provenance?.sourceReviewStatus,
                  )}
                </dd>
              </div>
            </dl>
          ) : (
            <dl className="grid gap-4 text-sm md:grid-cols-2">
              <div>
                <dt className="font-semibold text-foreground">
                  Provenienza istituzionale
                </dt>
                <dd className="mt-1 text-muted-foreground">Non acquisita</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">
                  Ultimo controllo
                </dt>
                <dd className="mt-1 text-muted-foreground">
                  {formatDate(session.lastCheckedAt.value)}
                </dd>
              </div>
              <div className="md:col-span-2">
                <dt className="font-semibold text-foreground">
                  Stato della fonte
                </dt>
                <dd className="mt-1 text-muted-foreground">
                  {sourceReviewDescription(undefined)}
                </dd>
              </div>
            </dl>
          )}

          {!isDemo &&
            !decisionProvenance &&
            session.provenance?.supplementalEvidence &&
            session.provenance.supplementalEvidence.length > 0 && (
              <div className="mt-5 border-t border-border pt-5">
                <h3 className="font-semibold text-foreground">
                  Fonti istituzionali successive
                </h3>
                <ul className="mt-3 space-y-3">
                  {session.provenance.supplementalEvidence.map((evidence) => (
                    <li
                      key={evidence.publicationNumber}
                      className="rounded-xl border border-border p-3"
                    >
                      <a
                        href={evidence.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                      >
                        Pubblicazione {evidence.publicationNumber}
                        <ExternalLink
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </a>
                      {evidence.archivedDocumentUrl && (
                        <a
                          href={evidence.archivedDocumentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="ml-3 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                        >
                          Copia archiviata {evidence.publicationNumber}
                          <ExternalLink
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                        </a>
                      )}
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {evidence.verificationNote}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

          <div className="mt-5 border-t border-border pt-5">
            <h3 className="font-semibold text-foreground">Stato dei dati</h3>
            <div className="mt-3 divide-y divide-border rounded-xl border border-border">
              {technicalFields.map((field) => (
                <div key={field.key} className="p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {field.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {councilSessionV0FieldStatusLabels[field.sourceStatus]}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {field.limit}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {session.dataLimits.value && (
            <div className="mt-5 border-t border-border pt-5">
              <h3 className="font-semibold text-foreground">Limiti del dato</h3>
              <FieldValue field={session.dataLimits} />
            </div>
          )}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {session.provenance?.documentUrl && (
              <Button asChild variant="outline">
                <a
                  href={session.provenance.documentUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {session.provenance.sourceReviewStatus === "reviewed_against_official_decisions" ? "Delibera ufficiale" : "Allegato ufficiale"}
                  <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
            )}
            {session.provenance?.archivedDocumentUrl && (
              <Button asChild variant="outline">
                <a
                  href={session.provenance.archivedDocumentUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Copia archiviata
                  <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
            )}
            <Button asChild variant="ghost">
              <Link href="/metodologia">Leggi metodologia e cautele</Link>
            </Button>
          </div>
        </div>
      </details>
    </article>
  );
}

export function CouncilSessionV0DemoDetail({
  session = councilSessionV0DemoFixture,
}: {
  session?: CouncilSessionV0;
}) {
  return <CouncilSessionV0Detail session={session} />;
}
