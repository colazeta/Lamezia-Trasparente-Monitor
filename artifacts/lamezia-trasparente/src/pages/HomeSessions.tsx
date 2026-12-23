import { CalendarSearch, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { CivicDateStamp } from "@/components/civic/CivicDateStamp";
import {
  officialSessionDate,
  SessionTime,
  UpcomingSessions,
} from "@/components/launch/UpcomingSessions";
import { CalendarLeaves } from "@/components/home/motion/reveal";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import { knownSessionStatus } from "@/data/councilSessionV0";

export {
  UpcomingSessions as HomeUpcomingSessions,
  selectUpcomingHomeSessions,
} from "@/components/launch/UpcomingSessions";

export function HomeInstitutionalSessions({ now = Date.now() }: { now?: number }) {
  // Retain one example per category without repeating an upcoming meeting.
  const records = councilSessionV0ReviewedRecords.filter(
    (record) => !record.isDemoFixture,
  );
  const dated = records.flatMap((session) => {
    const date = officialSessionDate(session);
    return date && Date.parse(date) <= now ? [{ session, date }] : [];
  });
  const undated = records.find(
    (session) => session.kind === "council" && !session.scheduledAt.value,
  );
  const selection = [
    dated.find(({ session }) => session.kind === "council"),
    dated.find(({ session }) => session.kind === "commission"),
  ]
    .filter((entry) => entry !== undefined)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

  const examples = [
    ...selection,
    ...(undated ? [{ session: undated, date: null }] : []),
  ].map((entry) => ({ ...entry, status: knownSessionStatus(entry.session) }));

  return (
    <section aria-labelledby="home-sessions" className="civic-archive">
      <div className="civic-agenda-head flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 id="home-sessions">Dall’archivio delle sedute</h2>
        <Link
          href="/convocazioni"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline"
        >
          Vedi tutte le sedute
        </Link>
      </div>
      <ul className="divide-y divide-border">
        {examples.map(({ session, date, status }) => (
          <li key={session.id}>
            <Link
              href={`/convocazioni/${session.id}`}
              className="civic-agenda-row group flex items-center gap-3 py-3 sm:gap-4"
            >
              <span
                aria-hidden="true"
                className="civic-agenda-date grid w-[3.375rem] shrink-0 place-items-center text-muted-foreground"
              >
                {date ? (
                  <>
                    <CivicDateStamp
                      value={date}
                      tone={session.kind === "council" ? "brand" : "primary"}
                      compact
                    />
                    <CalendarLeaves value={date} />
                  </>
                ) : (
                  <CalendarSearch size={25} strokeWidth={1.6} />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-pretty group-hover:text-primary">
                  {session.title.value
                    ?.replace(/ — segnalazione editoriale$/, "")
                    .replace(/^Consiglio comunale su /, "")
                    .replace(/ — seduta del(?:l[’']| )\d{1,2} [a-z]+ \d{4}$/i, "")
                    .replace(" consiliare permanente", "") ??
                    "Seduta senza titolo"}
                </h3>
                {(date || status) && (
                  <p className="civic-agenda-meta text-sm leading-6 text-muted-foreground">
                    {date && <SessionTime value={date} />}
                    {date?.includes("T") && status && " · "}
                    {status}
                  </p>
                )}
                {!session.provenance && (
                  <p className="civic-agenda-source text-sm leading-5 text-muted-foreground">
                    Solo fonti editoriali
                  </p>
                )}
              </div>
              <ChevronRight className="shrink-0 text-primary" size={18} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="civic-agenda-note text-sm leading-5 text-muted-foreground">
        Una convocazione non prova che la seduta si sia svolta.
      </p>
    </section>
  );
}

export default function HomeSessions({ now = Date.now() }: { now?: number }) {
  return (
    <div className="civic-home-agenda">
      <UpcomingSessions
        className="civic-upcoming"
        now={now}
        archiveHref={null}
        compact
      />
      <HomeInstitutionalSessions now={now} />
    </div>
  );
}
