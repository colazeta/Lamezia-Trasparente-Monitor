import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "wouter";
import {
  officialSessionDate,
  selectUpcomingHomeSessions,
} from "@/components/launch/UpcomingSessions";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import type { CouncilSessionV0 } from "@/data/councilSessionV0";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import { configuredApiBaseUrl } from "@/lib/apiBaseUrl";
import { shortSessionTitle } from "@/lib/sessionTitle";
import { useContractIndex } from "@/lib/useContractIndex";
import { formatEuro } from "@/pages/contracts/contractValues";

const day = new Intl.DateTimeFormat("it-IT", {
  timeZone: "Europe/Rome",
  day: "numeric",
  month: "short",
});

/** The next two checked meetings or, when there is none, the latest one. */
export function sessionsForToday(
  now: number,
  records: readonly CouncilSessionV0[] = councilSessionV0ReviewedRecords,
) {
  const next = selectUpcomingHomeSessions(records, now).slice(0, 2);
  if (next.length) return { upcoming: true, sessions: next };
  const past = records
    .filter((session) => {
      const date = officialSessionDate(session);
      return date && Date.parse(date) <= now;
    })
    .sort(
      (a, b) =>
        Date.parse(b.scheduledAt.value!) - Date.parse(a.scheduledAt.value!),
    );
  return { upcoming: false, sessions: past.slice(0, 1) };
}

export default function HomeComune({ now }: { now: Date }) {
  const { upcoming, sessions } = sessionsForToday(now.getTime());
  return (
    <>
      <ul>
        {sessions.map((session) => {
          const date = session.scheduledAt.value!;
          const { status, articles, media } = session.contextResearch;
          const researchLabel = status === "not_run"
            ? "Ricerca da avviare"
            : status === "checked_no_match"
              ? "Nessun riscontro nel controllo"
              : "Fonti collegate";
          return (
            <li key={session.id}>
              <Link
                className="civic-row"
                href={`/convocazioni/${session.id}`}
              >
                <time dateTime={date}>{day.format(new Date(date))}</time>
                <span>
                  <strong>{shortSessionTitle(session.title.value)}</strong>
                  <small>
                    {researchLabel} · {articles.length} {articles.length === 1 ? "articolo" : "articoli"} · {media.length} video
                  </small>
                </span>
                <ChevronRight size={19} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
      <Contracts />
      {sessions.length > 0 && (
        <p className="home-caution">
          {upcoming
            ? "Possono mancare altre date o variazioni."
            : "Una convocazione non prova che la seduta si sia svolta."}
        </p>
      )}
    </>
  );
}

function Contracts() {
  const [settled, setSettled] = useState(false);
  const news = useContractIndex("news", () => setSettled(true));
  if (!news && !settled) return <ListSkeleton label="Carico i contratti…" rows={2} />;
  if (!news?.latest.length) return null;
  return (
    <ul>
      {news.latest.slice(0, 2).map((row) => (
        <li key={row.cig}>
          <Link
            className="civic-row"
            href={
              configuredApiBaseUrl
                ? `/contratti?q=${encodeURIComponent(row.cig)}`
                : `/contratti/${row.id}`
            }
          >
            <time dateTime={row.day}>
              {day.format(new Date(`${row.day}T12:00:00Z`))}
            </time>
            <span>
              <strong className="home-clamp">{row.title}</strong>
              <small>
                {row.awardAmount != null && row.awardAmount > 0
                  ? `Contratto · Aggiudicazione ${formatEuro(row.awardAmount)}`
                  : row.tender != null && row.tender > 0
                    ? `Contratto · Valore del lotto ${formatEuro(row.tender)}`
                    : "Contratto"}
              </small>
            </span>
            <ChevronRight size={19} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
