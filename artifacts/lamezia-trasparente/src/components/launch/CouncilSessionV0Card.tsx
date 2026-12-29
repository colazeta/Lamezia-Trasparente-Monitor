import { useId, useState, type ReactNode } from "react";
import { SessionCoverage, SessionPlayer } from "./SessionCoverage";
import { SessionReplay } from "./SessionReplay";
import { recordingsFor } from "@/data/sessionRecordings";
import { Link } from "wouter";
import {
  AlertTriangle,
  CalendarOff,
  ArrowRight,
  ChevronDown,
  Clock3,
  ExternalLink,
  Info,
  Newspaper,
  ShieldCheck,
  Video,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { officialSessionDate } from "./UpcomingSessions";
import { CivicDateStamp } from "@/components/civic/CivicDateStamp";
import { SourceLink } from "@/components/civic/SourceLink";
import { isClosedAlboAct } from "@/lib/scadenze";
import "./sessionProgramme.css";
import { VoteAgenda } from "./SessionVotes";
import { sittingId } from "@/data/sessionVotes";
import { ListOrdered, Files, AudioLines, Landmark, BookOpen } from "lucide-react";
import {
  councilSessionV0DemoFixture,
  councilSessionV0FieldStatusLabels,
  councilSessionV0StatusLabels,
  knownSessionStatus,
  type CouncilSessionV0,
  type CouncilSessionV0Field,
  type CouncilSessionV0FieldStatus,
  type CouncilSessionV0SourceReviewStatus,
} from "@/data/councilSessionV0";
import { SectionCover } from "@/components/layout/SectionCover";

function formatDate(value: string) {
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
  return "Avviso trovato nell’Albo";
}

function sourceReviewDescription(
  status: CouncilSessionV0SourceReviewStatus | undefined,
) {
  if (!status) {
    return "Fonte istituzionale non ancora acquisita";
  }
  if (status === "reviewed_against_official_attachment") {
    return "Metadati e allegato ufficiale controllati";
  }
  if (status === "reviewed_against_later_official_source") {
    return "Avviso ufficiale e fonte istituzionale successiva controllati";
  }
  if (status === "reviewed_against_official_decisions") return "Le delibere attestano lo svolgimento; la convocazione è una fonte distinta";
  return "Avviso trovato nell’Albo; allegato non ancora controllato";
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
      <SourceLink
        href={field.sourceUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        {String(field.value)}
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </SourceLink>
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
      <div className="border-t border-border py-4 text-amber-950 dark:text-amber-100">
        <div className="flex gap-3">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0"
            aria-hidden="true"
          />
          <div className="space-y-1 text-sm leading-relaxed">
            <p className="font-semibold">Esempio dimostrativo</p>
            <p>
              Questa scheda non rappresenta una convocazione reale. Non va usata
              come fonte.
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
      <div className="border-t border-border py-4 text-amber-950 dark:text-amber-100">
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
              Manca una fonte istituzionale certa. Data, ora, ordine del giorno
              e stato non sono dati ufficialmente verificati.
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
    <div className="border-t border-border py-4">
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
              : " Una convocazione non prova, da sola, che la seduta si sia svolta."}
          </p>
          {!compact && (
            <p className="text-muted-foreground">
              Per ogni campo: verificato, parziale o non trovato nella fonte.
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

export { officialSessionDate };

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
    // In elenco lo dice già il calendario barrato accanto al titolo. Nella testata della scheda no.
    return session.isDemoFixture
      ? <span className="session-when session-unconfirmed">Esempio dimostrativo</span>
      : <span className={full ? "session-when" : "sr-only"}>Senza data</span>;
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

  const titleId = useId();
  const headline = sessionHeading(session).replace(/^(\w+ Commissione) consiliare permanente$/, "$1");
  const agendaPreview = noticeScope && hasVerifiedAgenda && verifiedDate && session.agenda.value?.[0];
  const review = session.provenance?.sourceReviewStatus;
  const note = isDemo
    ? "Esempio tecnico privo di valore informativo reale."
    : !session.provenance
      ? null
      : !verifiedDate || review === "official_metadata_only"
        ? null
        : review === "reviewed_against_official_decisions"
          ? "Le delibere attestano lo svolgimento, non l’orario convocato o l’ordine del giorno completo."
          : review === "reviewed_against_later_official_source"
            ? verifiedDate.includes("T") && hasVerifiedAgenda
              ? "Data, ora e ordine del giorno sono stati verificati sull’allegato ufficiale. Una fonte istituzionale successiva aggiorna lo stato della seduta."
              : "Una fonte istituzionale successiva conferma data e svolgimento."
            : session.provenance.archivedDocumentUrl
              ? "Consulta l’allegato ufficiale archiviato nella scheda."
              : "Il documento è consultabile presso il Comune, finché disponibile.";

  const contextSummary =
    session.contextResearch.status === "reviewed_matches"
      ? [
          contextArticleCount > 0
            ? `${contextArticleCount} ${contextArticleCount === 1 ? "articolo contestuale revisionato" : "articoli contestuali revisionati"}`
            : null,
          contextMediaCount > 0
            ? `${contextMediaCount} ${contextMediaCount === 1 ? "video revisionato" : "video revisionati"}`
            : null,
        ]
          .filter(Boolean)
          .join(" · ")
      : "";
  const availableVideoCount = session.contextResearch.media.filter(
    (item) => item.availability !== "unavailable",
  ).length;
  const archiveState = archiveQuery || archiveSearch ? {
    sessionArchiveQuery: archiveQuery,
    sessionArchiveSearch: archiveSearch,
  } : undefined;
  // Keep the scope of a multi-date notice and the availability of the
  // document in the list. Longer verification notes are one click away.
  const showNote = isDemo || !verifiedDate || review !== "reviewed_against_official_attachment" ||
    !session.provenance?.archivedDocumentUrl;
  return (
    <article data-testid="council-session-summary" className="session-list-item row-target">
      <SessionMark session={session} />
      <div className="session-list-title">
        <div className="session-meta">
          <SessionWhen session={session} />
          {knownSessionStatus(session) && (
            <span className="session-status">{knownSessionStatus(session)}</span>
          )}
        </div>
        <div className="session-opening">
          <h3 id={titleId}>{headline}{session.title.value && headline !== session.title.value && (
            <span className="sr-only">{session.title.value.slice(headline.length)}</span>
          )}</h3>
          <Link
            className="session-open row-open"
            href={`/convocazioni/${session.id}`}
            aria-describedby={titleId}
            state={archiveState}
          >
            <span className="sr-only">{isDemo ? "Apri scheda demo" : "Apri scheda"}</span>
            <ArrowRight size={21} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="session-list-body">
        {agendaPreview && (
          <p className="session-agenda-preview">
            <span>{noticeScope === "multiple" ? "Nell’avviso per più date" : "Primo punto all’ordine del giorno"}</span>
            {" · "}{agendaPreview}
          </p>
        )}
        {showNote && (
          <p className="session-source">
            {(isDemo || !verifiedDate) && <strong>{isDemo ? "Esempio dimostrativo" : reviewedSourceLabel}</strong>}
            {note && <span>{note}</span>}
          </p>
        )}
        <div className="session-actions">
          {(contextArticleCount > 0 || availableVideoCount > 0) && (
            <Link
              href={`/convocazioni/${session.id}#contenuti-collegati`}
              aria-describedby={titleId}
              state={archiveState}
              className="session-media-link"
            >
              {contextArticleCount > 0 && (
                <>
                  <Newspaper size={16} aria-hidden="true" />
                  <span>{contextArticleCount} {contextArticleCount === 1 ? "articolo" : "articoli"}</span>
                </>
              )}
              {availableVideoCount > 0 && (
                <>
                  <Video size={16} aria-hidden="true" />
                  <span>{availableVideoCount} video</span>
                </>
              )}
            </Link>
          )}
          {session.sourceLink.sourceUrl ? (
            isClosedAlboAct(session.sourceLink.sourceUrl) && session.provenance?.archivedDocumentUrl ? (
              <a href={session.provenance.archivedDocumentUrl} target="_blank" rel="noreferrer">
                Copia archiviata
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            ) : (
              <SourceLink href={session.sourceLink.sourceUrl} target="_blank" rel="noreferrer">
                Fonte ufficiale
                <ExternalLink size={14} aria-hidden="true" />
              </SourceLink>
            )
          ) : (
            <Link href="/fonti-dati">Fonti e limiti</Link>
          )}
          {!isDemo && (verifiedDate || contextSummary) && (
            <details className="session-context">
              <summary>
                Verifiche e contesto
                <ChevronDown size={15} aria-hidden="true" />
              </summary>
              {verifiedDate && (
                <p className="session-source">
                  <strong>{reviewedSourceLabel}</strong>
                  {!showNote && note && <span>{note}</span>}
                </p>
              )}
              {contextSummary && <p>{contextSummary}</p>}
            </details>
          )}
        </div>
      </div>
    </article>
  );
}

export function CouncilSessionV0DemoSummaryCard() {
  return <CouncilSessionV0SummaryCard session={councilSessionV0DemoFixture} />;
}

function SessionAgenda({ field }: { field: CouncilSessionV0["agenda"] }) {
  const [expanded, setExpanded] = useState(false);
  const items = field.value ?? [];
  const previewSize = 4;
  return (
    <div className="session-agenda-items">
      <FieldValue field={expanded ? field : { ...field, value: items.slice(0, previewSize) }} />
      {items.length > previewSize && (
        <button type="button" className="session-expand" aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}>
          {expanded ? "Mostra meno punti" : `Tutti i punti (${items.length})`}
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function CouncilSessionV0Detail({
  session,
  back,
  tools,
}: {
  session: CouncilSessionV0;
  /** Il ritorno al calendario e le azioni sulla scheda, dentro la testata. */
  back?: ReactNode;
  tools?: ReactNode;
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
    ...availableFollowUpDocuments,
  ];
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
            : null;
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
  const withVotes = session.id === sittingId && !isDemo && !!decisionProvenance && session.agenda.sourceStatus === "verificato";
  const hasRecording = !isDemo && recordingsFor(session.id).length > 0;
  const sectionLinkClass = "session-jump";

  const documents = (
    <section
      id="documenti-ufficiali"
      aria-labelledby="session-documents-title"
      className="session-section scroll-mt-36"
    >
      <div className="flex items-center gap-2.5">
        <div>
          <h2
            id="session-documents-title"
            className="font-display text-xl font-bold tracking-tight"
          >
            {decisionSources.length > 0 ? "Delibere della seduta" : "Documenti e registrazioni"}
          </h2>
        </div>
      </div>

      {decisionSources.length > 0 && (
        <>
          <p className="mt-2 text-sm text-muted-foreground">
            Questi atti documentano i temi indicati, non l&apos;intero ordine del giorno o il verbale.
          </p>
          <ul className="mt-3 divide-y divide-border">
            {decisionSources.map((evidence) => (
              <li key={evidence.publicationNumber} className="py-1">
                {evidence.sourceUrl && (
                  <SourceLink
                    href={evidence.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-11 items-center justify-between gap-2 py-2 text-sm font-semibold text-brand hover:underline"
                  >
                    {evidence.verificationNote ?? evidence.sourceLabel}
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </SourceLink>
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
        <ul className="mt-4 divide-y divide-border">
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
              {field.sourceStatus === "verificato" && field.sourceUrl &&
                (field.key === "recording" || field.key === "liveStreaming") && (
                  <SessionPlayer url={field.sourceUrl} title={field.value ?? field.label} />
                )}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );

  return (
    <article className="session-programme">
      <div className="session-masthead">
        <SectionCover
          section="sedute"
          back={back}
          kicker={<SessionWhen session={session} full />}
          title={displayTitle}
        >
          {withVotes && <p>12:08 · Sala consiliare Renato Luisi</p>}
          {session.venue && <p>{session.venue}</p>}
          {session.secondConvocationAt && (
            <p>
              Eventuale seconda convocazione ·{" "}
              <time dateTime={session.secondConvocationAt}>
                {formatDate(session.secondConvocationAt)}
              </time>
            </p>
          )}
          {tools && <div className="lumera-tools">{tools}</div>}
        </SectionCover>

        <div className="session-review">
          <dl>
            {detailStatusLabel && (
              <div>
                <dt>Stato della seduta</dt>
                <dd>{detailStatusLabel}</dd>
              </div>
            )}
            <div>
              <dt>Verifica delle fonti</dt>
              <dd>{isDemo ? "Scheda demo" : sourceReviewLabel(session.provenance?.sourceReviewStatus)}</dd>
            </div>
          </dl>
          <div className="session-evidence">
            {!decisionProvenance && session.sourceLink.value && <FieldValue field={session.sourceLink} />}
            <p className="text-sm leading-5 text-muted-foreground">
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
      </div>

      <nav
        aria-label="Sezioni della scheda"
        className="session-index sv-index"
      >
        <div className="flex flex-wrap gap-x-5 text-sm font-semibold">
          {hasRecording && (
            <a href="#rivedi" className={sectionLinkClass}><AudioLines aria-hidden size={20}/>Che cosa si è detto</a>
          )}
          {agendaAvailable && (
            <a href="#ordine-del-giorno" className={sectionLinkClass} aria-label="Ordine del giorno"><ListOrdered aria-hidden size={20}/>{withVotes?"Agenda":"Ordine del giorno"}</a>
          )}
          {withVotes && <>
            <a href="#seduta-documenti" className={sectionLinkClass}><Files aria-hidden size={20}/>Documenti</a>
            <a href="#seduta-media" className={sectionLinkClass}><AudioLines aria-hidden size={20}/>Multimedia</a>
          </>}
          {hasDocuments && (
            <a href="#documenti-ufficiali" className={sectionLinkClass}>
              <Landmark aria-hidden size={20}/>{decisionSources.length > 0 ? `Delibere (${decisionSources.length})` : "Documenti"}
            </a>
          )}
          {!withVotes && (hasContextItems || hasEditorialAgenda) && (
            <a href="#contenuti-collegati" className={sectionLinkClass}>
              <Newspaper aria-hidden size={20}/>{hasContextMedia ? (hasContextArticles ? "Video e articoli" : "Video e interviste")
                : hasContextArticles ? "Articoli" : "Temi dalla copertura"}
            </a>
          )}
          {!withVotes && <a href="#fonti-limiti-v0" className={sectionLinkClass}><BookOpen aria-hidden size={20}/>Fonti</a>}
        </div>
      </nav>

      {hasRecording && <SessionReplay key={session.id} session={session.id} />}

      {agendaAvailable && (
        <section
          id="ordine-del-giorno"
          aria-labelledby="session-agenda-title"
          className="scroll-mt-36"
        >
          <div className="session-agenda">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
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
            {withVotes ? <VoteAgenda items={session.agenda.value ?? []} sources={decisionSources}/> : <SessionAgenda key={session.id} field={session.agenda} />}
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
      )}

      {withVotes && <div className="sv-support">
        <section id="seduta-documenti" className="scroll-mt-36">
          <h2>Documenti</h2>
          {session.agenda.sourceUrl && <a className="inline-flex items-center gap-2 font-semibold text-primary" href={session.agenda.sourceUrl}>Avviso del 17 luglio · PDF <ExternalLink size={16} aria-hidden/></a>}
          {!session.minutesOrReport.value && <p>Le quattro delibere non sostituiscono il verbale della seduta.</p>}
        </section>
        <section id="seduta-media" className="scroll-mt-36">
          <h2>Registrazioni e trascrizioni</h2>
          {session.recording.value ? <a href="#documenti-ufficiali">Consulta la registrazione</a> : <p>Nessuna registrazione istituzionale verificata per questa seduta.</p>}
          <a className="inline-flex items-center font-semibold text-primary" href="/archivio-sedute">Cerca interventi e trascrizioni nell’archivio</a>
        </section>
      </div>}
      {hasDocuments && documents}

      <SessionCoverage key={session.id} session={session} />

      <details
        id="fonti-limiti-v0"
        className="session-footnotes group scroll-mt-36"
      >
        <summary className="flex cursor-pointer list-none items-center gap-2.5 py-4 font-display text-base font-semibold tracking-tight">
          <Info className="h-4 w-4 text-brand" aria-hidden="true" />
          Fonti, verifiche e limiti
          <span className="ml-auto text-sm font-normal text-muted-foreground group-open:hidden">
            Mostra dettagli
          </span>
          <span className="ml-auto hidden text-sm font-normal text-muted-foreground group-open:inline">
            Nascondi dettagli
          </span>
        </summary>

        <div className="border-t border-border py-5 md:py-6">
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
                  {formatDate(session.provenance.retrievedAt)}
                </dd>
              </div>
              {session.lastCheckedAt.value && (
                <div>
                  <dt className="font-semibold text-foreground">
                    Ultimo controllo
                  </dt>
                  <dd className="mt-1 text-muted-foreground">
                    {formatDate(session.lastCheckedAt.value)}
                  </dd>
                </div>
              )}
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
              {session.lastCheckedAt.value && (
                <div>
                  <dt className="font-semibold text-foreground">
                    Ultimo controllo
                  </dt>
                  <dd className="mt-1 text-muted-foreground">
                    {formatDate(session.lastCheckedAt.value)}
                  </dd>
                </div>
              )}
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
                      className="border-t border-border py-3"
                    >
                      <SourceLink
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
                      </SourceLink>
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
            <div className="mt-3 divide-y divide-border">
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
