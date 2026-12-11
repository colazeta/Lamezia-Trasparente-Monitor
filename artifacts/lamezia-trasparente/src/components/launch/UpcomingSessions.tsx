import { Link } from "wouter";
import { ArrowRight, CalendarClock } from "lucide-react";
import { CivicDateStamp, civilDayKey } from "@/components/civic/CivicDateStamp";
import "./sessionProgramme.css";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import {
  councilSessionV0StatusLabels,
  type CouncilSessionV0,
} from "@/data/councilSessionV0";

export function formatSessionDate(value: string | null) {
  if (!value) return "Data da verificare";
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(dateOnly ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return "Data da verificare";
  return new Intl.DateTimeFormat("it-IT", {
    timeZone: dateOnly ? "UTC" : "Europe/Rome",
    dateStyle: "long",
    ...(dateOnly ? {} : { timeStyle: "short" as const }),
  }).format(date);
}

export function selectUpcomingHomeSessions(
  records: readonly CouncilSessionV0[],
  now: number,
): CouncilSessionV0[] {
  return records
    .filter((session) => {
      const scheduled = session.scheduledAt.value;
      const status = session.sessionStatus.value;
      return (
        !session.isDemoFixture &&
        !!session.provenance &&
        session.provenance.sourceReviewStatus !== "official_metadata_only" &&
        session.scheduledAt.sourceStatus === "verificato" &&
        (status === "programmata" || status === "non_verificata") &&
        scheduled !== null &&
        civilDayKey(scheduled) !== null &&
        /T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})$/.test(scheduled) &&
        Date.parse(scheduled) > now
      );
    })
    .sort(
      (a, b) =>
        Date.parse(a.scheduledAt.value!) - Date.parse(b.scheduledAt.value!) ||
        a.id.localeCompare(b.id),
    )
    .slice(0, 3);
}

export function UpcomingSessions({
  records = councilSessionV0ReviewedRecords,
  now = Date.now(),
  headingId = "home-upcoming-sessions",
  archiveHref = "/convocazioni",
  className = "mt-12",
}: {
  records?: readonly CouncilSessionV0[];
  now?: number;
  headingId?: string;
  archiveHref?: string | null;
  className?: string;
} = {}) {
  const sessions = selectUpcomingHomeSessions(records, now);
  // Count dates in the full reviewed collection, not only the visible subset.
  const datesByNotice = new Map<string, Set<string>>();
  for (const record of records) {
    const noticeId = record.provenance?.noticeId;
    const date = civilDayKey(record.scheduledAt.value);
    if (
      record.isDemoFixture ||
      !noticeId ||
      !date ||
      record.scheduledAt.sourceStatus !== "verificato"
    )
      continue;
    const dates = datesByNotice.get(noticeId) ?? new Set<string>();
    dates.add(date);
    datesByNotice.set(noticeId, dates);
  }

  return (
    <section
      aria-labelledby={headingId}
      className={`session-upcoming ${className}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2
          id={headingId}
          className="font-display text-2xl font-bold sm:text-3xl"
        >
          Prossime convocazioni documentate
        </h2>
        {archiveHref?.startsWith("#") ? (
          <a
            href={archiveHref}
            className="inline-flex min-h-11 items-center text-base font-semibold text-primary hover:underline"
          >
            Cerca nell’archivio
          </a>
        ) : archiveHref ? (
          <Link
            href={archiveHref}
            className="text-base font-semibold text-primary hover:underline"
          >
            Consulta l’archivio delle convocazioni
          </Link>
        ) : null}
      </div>
      {sessions.length > 0 ? (
        <ul className="mt-4 divide-y divide-border border-y border-border">
          {sessions.map((session) => {
            const noticeId = session.provenance?.noticeId;
            const hasSharedNotice = noticeId
              ? (datesByNotice.get(noticeId)?.size ?? 0) > 1
              : false;
            return (
              <li key={session.id}>
                <Link
                  href={`/convocazioni/${session.id}`}
                  className="session-next civic-service-session group"
                >
                  <div className="session-mark" aria-hidden="true">
                    <CivicDateStamp
                      value={session.scheduledAt.value}
                      tone={session.kind === "council" ? "brand" : "primary"}
                      compact
                    />
                  </div>
                  <div className="min-w-0">
                    <time
                      className="text-sm font-semibold text-primary"
                      dateTime={session.scheduledAt.value ?? undefined}
                    >
                      {formatSessionDate(session.scheduledAt.value)}
                    </time>
                    <h3 className="group-hover:text-primary">
                      {session.title.value?.split(" — seduta del ")[0] ??
                        "Convocazione"}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {
                        councilSessionV0StatusLabels[
                          session.sessionStatus.value ?? "non_verificata"
                        ]
                      }
                    </p>
                    {hasSharedNotice ? (
                      <p className="mt-1 text-sm leading-6">
                        L’avviso riguarda più date. Consulta l’ordine del giorno
                        nella scheda.
                      </p>
                    ) : (
                      session.agenda.sourceStatus === "verificato" &&
                      session.agenda.value?.[0] && (
                        <p className="mt-1 text-sm leading-6">
                          Ordine del giorno (primo punto):{" "}
                          {session.agenda.value[0]}
                        </p>
                      )
                    )}
                    <span className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                      Scheda e fonte
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="session-next-empty">
          <CalendarClock size={23} aria-hidden="true" />
          <p>
            Nessuna prossima convocazione con data e ora verificate nelle fonti
            acquisite. Questo non significa che non siano previste altre sedute.
          </p>
        </div>
      )}
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        Fino a tre convocazioni dalle fonti ufficiali acquisite, non un
        calendario completo. La convocazione non prova lo svolgimento della
        seduta; eventuali variazioni possono non essere ancora recepite.
      </p>
    </section>
  );
}
