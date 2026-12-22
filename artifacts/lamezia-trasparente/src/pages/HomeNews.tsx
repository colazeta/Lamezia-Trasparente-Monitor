import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import {
  officialSessionDate,
  selectUpcomingHomeSessions,
} from "@/components/launch/UpcomingSessions";
import {
  councilSessionV0StatusLabels,
  type CouncilSessionV0,
} from "@/data/councilSessionV0";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import { configuredApiBaseUrl } from "@/lib/apiBaseUrl";
import { useContractIndex } from "@/lib/useContractIndex";
import { formatEuro } from "./contracts/contractValues";

const SIZE = 3;
const dayMonth = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/Rome",
});
const hour = new Intl.DateTimeFormat("it-IT", {
  timeStyle: "short",
  timeZone: "Europe/Rome",
});

type NewsItem = {
  key: string;
  date: string;
  title: string;
  /** The hour of a meeting or the amount of a contract. */
  figure: string | null;
  detail: string;
  href: string;
};

function sessionTitle(session: CouncilSessionV0) {
  return (
    session.title.value
      ?.replace(/^Consiglio comunale su /, "")
      .replace(/ — seduta del(?:l[’']| )\d{1,2} [a-z]+ \d{4}$/i, "")
      .replace(" consiliare permanente", "") ?? "Seduta senza titolo"
  );
}

/** The next documented meeting, then the most recent past ones. */
export function sessionNews(
  records: readonly CouncilSessionV0[],
  now: number,
): NewsItem[] {
  const past = records
    .flatMap((session) => {
      const date = officialSessionDate(session);
      return date && Date.parse(date) <= now ? [{ session, date }] : [];
    })
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .map(({ session }) => session);
  return [...selectUpcomingHomeSessions(records, now).slice(0, 1), ...past]
    .slice(0, SIZE)
    .map((session) => {
      const date = officialSessionDate(session)!;
      const status =
        councilSessionV0StatusLabels[
          session.sessionStatus.value ?? "non_verificata"
        ];
      return {
        key: session.id,
        date,
        title: sessionTitle(session),
        figure: date.includes("T") ? hour.format(new Date(date)) : null,
        detail: status,
        href: `/convocazioni/${session.id}`,
      };
    });
}

export default function HomeNews({
  now = Date.now(),
  records = councilSessionV0ReviewedRecords,
}: {
  now?: number;
  records?: readonly CouncilSessionV0[];
}) {
  const contracts = (useContractIndex("news")?.latest ?? [])
    .slice(0, SIZE - 1)
    .map((row): NewsItem => {
      const award = row.awardAmount != null && row.awardAmount > 0;
      const lot = !award && row.tender != null && row.tender > 0;
      return {
        key: row.cig,
        date: row.day,
        title: row.title,
        figure: award
          ? formatEuro(row.awardAmount)
          : lot
            ? formatEuro(row.tender)
            : null,
        detail: award
          ? "Aggiudicazione"
          : lot
            ? "Valore del lotto"
            : `Contratto, CIG ${row.cig}`,
        href: configuredApiBaseUrl
          ? `/contratti?q=${encodeURIComponent(row.cig)}`
          : `/contratti/${row.id}`,
      };
    });
  const items = [
    ...sessionNews(records, now).slice(0, SIZE - contracts.length),
    ...contracts,
  ].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

  if (!items.length)
    return <p>Nessuna novità verificata. Consulta le sezioni qui sotto.</p>;
  return (
    <ul className="home-news">
      {items.map((item) => (
        <li key={item.key}>
          <Link href={item.href}>
            <time dateTime={item.date}>
              {dayMonth.format(new Date(item.date))}
            </time>
            <strong>{item.title}</strong>
            {item.figure && <b>{item.figure}</b>}
            <small>{item.detail}</small>
            <ArrowRight size={20} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
