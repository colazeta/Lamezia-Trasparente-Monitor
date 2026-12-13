import { useRoute, Link } from "wouter";
import { useHistoryState } from "wouter/use-browser-location";
import { PageMeta } from "@/components/seo/PageMeta";
import { civilDayKey } from "@/components/civic/CivicDateStamp";
import "./civicPeople.css";
import { OfficialMandate } from "./OfficialMandate";
import {
  useGetOfficial,
  getGetOfficialQueryKey,
} from "@workspace/api-client-react";
import {
  ArrowLeft,
  CalendarClock,
  Briefcase,
  Euro,
  FileText,
  Vote,
  User,
  ExternalLink,
  ChevronRight,
  History,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import {
  getStaticOfficial,
  isOfficialProfile,
} from "@/lib/institutionalStaticData";

const ROLE_LABELS: Record<string, string> = {
  sindaco: "Sindaco",
  assessore: "Assessore",
  consigliere: "Consigliere",
  dirigente: "Dirigente",
  dipendente: "Dipendente",
};

const VOTE_VARIANTS: Record<
  string,
  "success" | "destructive" | "warning" | "outline"
> = {
  favorevole: "success",
  contrario: "destructive",
  astenuto: "warning",
  assente: "outline",
};

const displayDate = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "long",
  timeZone: "UTC",
});
function formatDate(value: string | null | undefined) {
  const day = civilDayKey(value);
  return day ? displayDate.format(new Date(day)) : "—";
}

function formatDateRange(
  startDate: string | null | undefined,
  endDate: string | null | undefined,
) {
  if (startDate && endDate) {
    return `${formatDate(startDate)} - ${formatDate(endDate)}`;
  }
  if (startDate) return `dal ${formatDate(startDate)}`;
  if (endDate) return `fino al ${formatDate(endDate)}`;
  return "Periodo da documentare";
}

function formatAmount(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Briefcase;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="people-section">
      <h2>
        <Icon size={20} aria-hidden="true" />
        {title}
      </h2>
      <div>{children}</div>
    </section>
  );
}

// The local biography records the municipal profile as a line of plain text.
// Only turn this specific official source into a link. Leave all other notes intact.
function LocalProfile({ text }: { text: string }) {
  const match =
    /^Scheda personale istituzionale: (https:\/\/www\.comune\.lamezia-terme\.cz\.it\/it\/persone\/[a-zA-Z0-9_-]+)\.$/m.exec(
      text,
    );
  const notes = match ? text.replace(match[0], "").trim() : text;
  return (
    <>
      {match && (
        <a
          href={match[1]}
          target="_blank"
          rel="noopener noreferrer"
          className="people-return"
        >
          Scheda sul sito del Comune{" "}
          <ExternalLink size={16} aria-hidden="true" />
        </a>
      )}
      {notes && (
        <details className="mandate-disclosure">
          <summary>
            {match ? "Note e fonti del registro" : "Leggi il profilo"}
          </summary>
          <p className="text-sm leading-6 text-muted-foreground whitespace-pre-line">
            {notes}
          </p>
        </details>
      )}
    </>
  );
}

export function AmministratoreDetail() {
  const [, params] = useRoute("/amministratori/:id");
  const history = useHistoryState<{
    peopleSearch?: string;
    organoSlug?: string;
  } | null>();
  const search = history?.peopleSearch;
  const fromList =
    typeof search === "string" && search.startsWith("?") ? search : "";
  const fromOrgano = history?.organoSlug;
  const routeId = params?.id ?? "";
  const id = routeId ? Number(routeId) : NaN;
  const apiEnabled = routeId !== "" && !Number.isNaN(id);

  const {
    data: officialData,
    isLoading,
    isError,
  } = useGetOfficial(id, {
    query: {
      enabled: apiEnabled,
      queryKey: getGetOfficialQueryKey(id),
    },
  });
  const fallbackOfficial = getStaticOfficial(routeId);
  const official = isOfficialProfile(officialData)
    ? officialData
    : fallbackOfficial;
  const showLoading = isLoading && !official;

  const showVotes =
    official?.role === "consigliere" ||
    official?.role === "assessore" ||
    official?.role === "sindaco";

  const gaps = official
    ? [
        !official.activities.length && "attività presso l’ente",
        !official.remunerations.length && "compensi",
        !official.declarations.length && "dichiarazioni",
        showVotes && !official.votes.length && "voti sulle delibere",
      ].filter((item): item is string => typeof item === "string")
    : [];

  const memberships = [...(official?.organi ?? [])].sort(
    (a, b) =>
      Number(b.isCurrent) - Number(a.isCurrent) ||
      (b.startDate ?? "").localeCompare(a.startDate ?? ""),
  );
  return (
    <div className="civic-wrap people-profile">
      <PageMeta
        title={official?.name ?? "Profilo istituzionale"}
        description="Incarichi, documenti, proposte censite e dati elettorali disponibili nel registro civico di Lamezia Terme."
        path={`/amministratori/${encodeURIComponent(routeId)}`}
      />
      <div className="flex flex-wrap gap-x-6">
        <Link href={`/amministratori${fromList}`} className="people-return">
          <ArrowLeft className="h-4 w-4" />
          Torna agli amministratori
        </Link>
        {typeof fromOrgano === "string" && /^[a-z0-9-]+$/.test(fromOrgano) && (
          <Link className="people-return" href={`/organi/${fromOrgano}`}>
            <ArrowLeft aria-hidden="true" size={16} />
            Torna all’organo
          </Link>
        )}
      </div>
      {showLoading ? (
        <div className="rounded-2xl border border-border bg-muted/30 p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start gap-5">
            <Skeleton className="h-16 w-16 rounded-full" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-9 w-3/4" />
              <Skeleton className="h-4 w-40" />
            </div>
          </div>
        </div>
      ) : (isError && !official) || !official ? (
        <Empty className="border bg-muted/20">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <User />
            </EmptyMedia>
            <EmptyTitle className="font-display">
              Soggetto non trovato
            </EmptyTitle>
            <EmptyDescription>
              Il profilo richiesto non è disponibile nelle fonti consultabili.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <header className="people-head">
            <span className="people-initials" aria-hidden="true">
              {initials(official.name)}
            </span>
            <div>
              <h1 className="civic-title">{official.name}</h1>
              <div className="flex flex-wrap items-baseline gap-2">
                <p className="text-xl font-semibold">
                  {official.roleTitle ||
                    ROLE_LABELS[official.role] ||
                    official.role}
                </p>
                {official.status === "cessato" && (
                  <Badge variant="outline">Incarico cessato</Badge>
                )}
                {official.group && (
                  <span className="text-muted-foreground">
                    {official.group}
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
                {civilDayKey(official.appointmentDate)
                  ? `Inizio incarico · ${formatDate(official.appointmentDate)}`
                  : "Data di inizio da documentare"}
              </div>
            </div>
          </header>

          {showVotes && (
            <OfficialMandate key={official.slug} person={official} />
          )}

          <div>
            {memberships.length > 0 && (
              <Section icon={History} title="Incarichi negli organi">
                <ol className="people-timeline">
                  {memberships.map((o) => (
                    <li
                      key={JSON.stringify([
                        o.id,
                        o.termLabel,
                        o.startDate,
                        o.membershipRole,
                      ])}
                      data-current={o.isCurrent}
                    >
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-semibold">
                          {o.isCurrent ? "In carica" : "Storico"}
                        </span>
                        <span className="text-muted-foreground">
                          {!o.isCurrent && o.startDate && !o.endDate
                            ? "Data di riferimento · " + formatDate(o.startDate)
                            : formatDateRange(o.startDate, o.endDate)}
                        </span>
                      </div>
                      <Link
                        href={`/organi/${o.slug}`}
                        className="inline-flex min-h-11 items-center gap-2 text-lg font-semibold leading-snug text-primary hover:underline"
                      >
                        {o.name}{" "}
                        <ChevronRight
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                      </Link>
                      <p className="text-sm">
                        {[
                          o.membershipRole,
                          o.isCurrent && o.termLabel === "Mandato corrente"
                            ? null
                            : (o.termLabel ?? "Mandato non classificato"),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      <div className="flex flex-wrap items-baseline gap-x-5">
                        {o.notes && (
                          <details className="mandate-disclosure">
                            <summary>Note sull’incarico</summary>
                            <p className="text-sm leading-6 text-muted-foreground">
                              {o.notes}
                            </p>
                          </details>
                        )}
                        {o.sourceUrl ? (
                          <a
                            href={o.sourceUrl}
                            aria-label={
                              o.sourceLabel
                                ? "Fonte · " + o.sourceLabel
                                : undefined
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:underline"
                          >
                            <ExternalLink
                              size={15}
                              className="shrink-0"
                              aria-hidden="true"
                            />
                            Fonte
                          </a>
                        ) : (
                          o.sourceLabel && (
                            <p className="mt-2 text-sm text-muted-foreground">
                              {o.sourceLabel}
                            </p>
                          )
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </Section>
            )}

            {official.biography && (
              <Section icon={User} title="Profilo e fonti">
                <LocalProfile text={official.biography} />
              </Section>
            )}

            {official.activities.length > 0 && (
              <Section icon={Briefcase} title="Attività svolte presso l'ente">
                <ul className="space-y-3">
                  {official.activities.map((a) => (
                    <li
                      key={a.id}
                      className="border-l-2 border-primary/30 pl-4 py-0.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-medium text-foreground">
                          {a.title}
                        </span>
                        {a.date && (
                          <span className="text-xs font-mono text-muted-foreground">
                            {formatDate(a.date)}
                          </span>
                        )}
                      </div>
                      {a.description && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {a.description}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {official.remunerations.length > 0 && (
              <Section icon={Euro} title="Compensi percepiti dall'ente">
                <div className="divide-y divide-border/60">
                  {official.remunerations.map((r) => (
                    <div
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                    >
                      <div>
                        <div className="font-medium text-foreground">
                          {r.type}
                          <span className="ml-2 font-mono text-xs text-muted-foreground">
                            {r.year}
                          </span>
                        </div>
                        {r.note && (
                          <p className="text-xs text-muted-foreground">
                            {r.note}
                          </p>
                        )}
                      </div>
                      <span className="font-mono font-semibold text-primary">
                        {formatAmount(r.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {official.declarations.length > 0 && (
              <Section icon={FileText} title="Dichiarazioni">
                <ul className="space-y-3">
                  {official.declarations.map((d) => (
                    <li key={d.id} className="border-t border-border py-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-medium text-foreground">
                          {d.title}
                        </span>
                        {d.date && (
                          <span className="text-xs font-mono text-muted-foreground">
                            {formatDate(d.date)}
                          </span>
                        )}
                      </div>
                      {d.content && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {d.content}
                        </p>
                      )}
                      {d.url && (
                        <a
                          href={d.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Apri documento
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {showVotes && official.votes.length > 0 && (
              <Section icon={Vote} title="Come ha votato sulle delibere">
                <ul className="space-y-2">
                  {official.votes.map((v) => (
                    <li
                      key={v.publicationId}
                      className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground leading-snug">
                          {v.oggetto}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          {v.subcategory && (
                            <span className="capitalize">{v.subcategory}</span>
                          )}
                          {v.numRegGen && <span>N. {v.numRegGen}</span>}
                          {v.dataAtto && <span>{formatDate(v.dataAtto)}</span>}
                        </div>
                      </div>
                      <Badge
                        variant={VOTE_VARIANTS[v.vote] ?? "outline"}
                        className="capitalize shrink-0"
                      >
                        {v.vote}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </Section>
            )}
            {gaps.length > 0 && (
              <p className="border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
                Per questo profilo il registro non contiene dati su{" "}
                {new Intl.ListFormat("it-IT").format(gaps)}.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
