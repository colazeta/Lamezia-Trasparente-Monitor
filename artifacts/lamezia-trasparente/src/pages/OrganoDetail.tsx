import { useRoute, Link } from "wouter";
import { COMMISSIONS_OVERVIEW, CommissionDirectory } from "./Organi";
import { CivicDateStamp, civilDayKey } from "@/components/civic/CivicDateStamp";
import { PageMeta } from "@/components/seo/PageMeta";
import "./civicPeople.css";
import {
  useGetOrgano,
  getGetOrganoQueryKey,
} from "@workspace/api-client-react";
import {
  ArrowLeft,
  Landmark,
  CalendarClock,
  ChevronRight,
  Info,
  ExternalLink,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { getStaticOrgano, isOrganoDetail } from "@/lib/institutionalStaticData";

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

function missingCompositionText(type: string) {
  if (type === "commissione") {
    return [
      "Non risultano componenti correnti registrati per questa commissione.",
      "Le eventuali composizioni storiche disponibili restano consultabili",
      "nella sezione dei mandati e delle fonti.",
    ].join(" ");
  }
  return "Non risultano componenti registrati per questo organo.";
}

export function OrganoDetail() {
  const [, params] = useRoute("/organi/:slug");
  const slug = params?.slug ?? "";

  const {
    data: organoData,
    isLoading,
    isError,
  } = useGetOrgano(slug, {
    query: {
      enabled: Boolean(slug),
      queryKey: getGetOrganoQueryKey(slug),
    },
  });
  const fallbackOrgano = getStaticOrgano(slug);
  const hasFeed = isOrganoDetail(organoData);
  const organo = hasFeed ? organoData : fallbackOrgano;
  const showLoading = isLoading && !organo;
  const overview =
    slug === COMMISSIONS_OVERVIEW &&
    !organo?.members.length &&
    !organo?.terms.length;

  return (
    <div className="civic-wrap people-profile">
      <PageMeta
        title={organo?.name ?? "Organo del Comune"}
        description="Componenti, mandati, fonti e sedute collegate all’organo comunale."
        path={`/organi/${encodeURIComponent(slug)}`}
      />
      <Link href="/organi" className="people-return">
        <ArrowLeft className="h-4 w-4" />
        Torna agli organi
      </Link>

      {showLoading ? (
        <div className="rounded-2xl border border-border bg-muted/30 p-6 md:p-8 space-y-4">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ) : (isError && !organo) || !organo ? (
        <Empty className="border bg-muted/20">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Landmark />
            </EmptyMedia>
            <EmptyTitle className="font-display">Organo non trovato</EmptyTitle>
            <EmptyDescription>
              La scheda richiesta non è disponibile nelle fonti consultabili.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <header className="people-head">
            <div>
              <h1 className="civic-title">
                {organo.name.replace(/\b(sanit|attivit)a'/g, "$1à")}
              </h1>
              {organo.description && (
                <p className="max-w-3xl leading-relaxed text-muted-foreground">
                  {organo.description}
                </p>
              )}
            </div>
          </header>
          {overview ? (
            <CommissionDirectory />
          ) : (
            <>
              <nav className="people-jumps" aria-label="Sezioni dell’organo">
                {organo.members.length > 0 && (
                  <a href="#componenti">
                    <strong>{organo.memberCount}</strong>
                    {organo.memberCount === 1 ? "componente" : "componenti"}
                  </a>
                )}
                {organo.terms.length > 0 && (
                  <a href="#mandati">Mandati e fonti</a>
                )}
                <a href="#sedute-organo">
                  {hasFeed && <strong>{organo.sedutaCount}</strong>}
                  {hasFeed
                    ? organo.sedutaCount === 1
                      ? "seduta"
                      : "sedute"
                    : "Consulta le sedute"}
                </a>
              </nav>
              {organo.members.length > 0 ? (
                <>
                  <h2 className="people-heading mb-3" id="componenti">
                    Composizione
                  </h2>
                  <ul data-tour="organi-members" className="people-list mb-10">
                    {organo.members.map((m) => (
                      <li key={m.officialId}>
                        <Link
                          href={`/amministratori/${m.officialId}`}
                          state={{ organoSlug: organo.slug }}
                          className="people-line"
                        >
                          <div>
                            <h3>{m.name}</h3>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {m.membershipRole ?? m.roleTitle ?? m.role}
                            </p>
                            {m.group && (
                              <p className="text-sm text-muted-foreground">
                                {m.group}
                              </p>
                            )}
                            {m.status === "cessato" && (
                              <span className="people-historical">
                                Incarico cessato
                              </span>
                            )}
                          </div>
                          <ChevronRight
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mb-6 text-sm text-muted-foreground">
                  {missingCompositionText(organo.type)}
                </p>
              )}
              {organo.terms.length > 0 ? (
                <>
                  <h2 className="people-heading mb-5" id="mandati">
                    Mandati e fonti
                  </h2>
                  <ol className="people-timeline mb-10">
                    {organo.terms.map((term) => (
                      <li
                        data-current={term.status === "current"}
                        key={`${term.label}-${term.startDate ?? "na"}-${term.endDate ?? "na"}`}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-display text-lg font-bold">
                                {term.label}
                              </h3>
                              {term.status !== "current" && (
                                <span className="text-sm text-muted-foreground">
                                  Storico
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {term.status !== "current" &&
                              term.startDate &&
                              !term.endDate
                                ? "Data di riferimento · " +
                                  formatDate(term.startDate)
                                : formatDateRange(
                                    term.startDate,
                                    term.endDate,
                                  )}{" "}
                              · {term.members.length} component
                              {term.members.length === 1 ? "e" : "i"}
                            </p>
                          </div>
                          {term.sourceUrl ? (
                            <a
                              href={term.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                            >
                              <ExternalLink className="h-4 w-4" />
                              {term.sourceLabel || "Fonte del mandato"}
                            </a>
                          ) : term.sourceLabel ? (
                            <span className="text-sm text-muted-foreground">
                              {term.sourceLabel}
                            </span>
                          ) : null}
                        </div>

                        {term.notes && (
                          <div className="mt-3 flex gap-2 text-sm text-muted-foreground">
                            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                            <p>{term.notes}</p>
                          </div>
                        )}

                        <details
                          open={
                            term.status !== "current" || !organo.members.length
                          }
                        >
                          <summary className="py-3 text-sm font-medium text-primary">
                            Componenti del mandato
                          </summary>
                          <ul className="grid gap-x-6 sm:grid-cols-2">
                            {term.members.map((member) => (
                              <li
                                key={`${member.officialId}-${member.membershipRole}`}
                              >
                                <Link
                                  href={`/amministratori/${member.officialId}`}
                                  state={{ organoSlug: organo.slug }}
                                  className="group block border-t border-border py-3 transition-colors hover:bg-primary/5"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                      <p className="font-medium text-foreground group-hover:text-brand">
                                        {member.name}
                                      </p>
                                      <p className="text-xs text-muted-foreground">
                                        {member.membershipRole ??
                                          member.roleTitle ??
                                          member.role}
                                      </p>
                                      {member.group && (
                                        <p className="text-xs text-muted-foreground">
                                          {member.group}
                                        </p>
                                      )}
                                    </div>
                                    <ChevronRight className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
                                  </div>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </details>
                      </li>
                    ))}
                  </ol>
                </>
              ) : (
                <p className="mb-6 text-sm text-muted-foreground">
                  Il registro non riporta mandati per questo organo.
                </p>
              )}
            </>
          )}
          <h2 className="people-heading mb-4" id="sedute-organo">
            Sedute
          </h2>
          {organo.sedute.length > 0 ? (
            <ul className="divide-y divide-border border-y border-border">
              {organo.sedute.map((s) => (
                <li key={s.id} className="flex items-start gap-4 py-4">
                  <CivicDateStamp value={s.date} compact />
                  <div className="min-w-0">
                    <h3 className="font-semibold">{s.agenda || "Seduta"}</h3>
                    {!civilDayKey(s.date) && (
                      <p className="text-sm text-muted-foreground">
                        Data da verificare
                      </p>
                    )}
                    {s.publicationId != null ? (
                      <Link
                        href={`/convocazioni/${s.publicationId}`}
                        className="people-return"
                      >
                        Vedi seduta{" "}
                        <ChevronRight aria-hidden="true" size={16} />
                      </Link>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Nessuna scheda collegata a questa seduta.
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm leading-6 text-muted-foreground">
              {hasFeed
                ? "Nessuna scheda di seduta collegata nell’elenco disponibile."
                : "Il registro locale non riporta i collegamenti alle sedute. Puoi cercare le convocazioni nell’archivio del portale."}
            </p>
          )}
          <Link
            className="people-return mt-2"
            href={
              organo.type === "consiglio"
                ? "/convocazioni?tipo=consiglio"
                : organo.type === "commissione"
                  ? "/convocazioni?tipo=commissioni"
                  : "/convocazioni"
            }
          >
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            Archivio del Consiglio e delle commissioni
          </Link>
        </>
      )}
    </div>
  );
}
