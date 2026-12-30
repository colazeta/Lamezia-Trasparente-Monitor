import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { CouncilSessionV0 } from "@/data/councilSessionV0";
import { civilDayKey } from "@/components/civic/CivicDateStamp";
import { officialSessionDate, formatSessionDate } from "./UpcomingSessions";
import { labelForMonth } from "./SessionsCalendar";

export function selectProgramme(
  records: readonly CouncilSessionV0[],
  now: number,
) {
  return records
    .flatMap((record) => {
      const first = officialSessionDate(record);
      if (
        !first?.includes("T") ||
        !["programmata", "non_verificata"].includes(
          record.sessionStatus.value ?? "",
        )
      )
        return [];
      const second = record.secondConvocationAt;
      const alternative =
        second &&
        /T.*(?:Z|[+-]\d\d:\d\d)$/.test(second) &&
        Date.parse(second) > Date.parse(first)
          ? second
          : null;
      const date = Date.parse(first) >= now ? first : alternative;
      return date && Date.parse(date) >= now
        ? [{ record, date, alternative, first }]
        : [];
    })
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
}
/** Le prime convocazioni in arrivo, prima di chiedere le altre. */
const FIRST = 4;
const weekday = new Intl.DateTimeFormat("it-IT", {
  weekday: "short",
  timeZone: "Europe/Rome",
});
const clock = new Intl.DateTimeFormat("it-IT", {
  timeStyle: "short",
  timeZone: "Europe/Rome",
});
function topics(items: readonly string[]) {
  const body = items.join(" ");
  const terms = [
    "IMU",
    "IRPEF",
    "TARI",
    "bilancio",
    "allagamenti",
    "via Raul Morelli",
    "litorale",
    "impianti sportivi",
  ].filter((t) => new RegExp("\\b" + t + "\\b", "i").test(body));
  return terms.length
    ? "Tra i temi, " + terms.slice(0, 4).join(" · ")
    : items[0];
}
export function SessionProgramme({
  records,
  noticeDays,
}: {
  records: readonly CouncilSessionV0[];
  noticeDays: Map<string, Set<string>>;
}) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  const [all, showAll] = useState(false);
  const months = new Map<string, ReturnType<typeof selectProgramme>>();
  const programme = selectProgramme(records, now);
  for (const item of all ? programme : programme.slice(0, FIRST)) {
    const key = civilDayKey(item.date)?.slice(0, 7);
    if (key) {
      const rows = months.get(key) ?? [];
      rows.push(item);
      months.set(key, rows);
    }
  }
  if (!programme.length) return null;
  return (
    <section className="sp-next" aria-labelledby="prossime-convocazioni">
      <h2 id="prossime-convocazioni" className="sr-only">
        Prossime convocazioni documentate
      </h2>
      {Array.from(months, ([month, rows]) => (
        <div key={month}>
          <h3 className="sp-month">
            <strong>In arrivo</strong>
            <span>{labelForMonth(month)}</span>
          </h3>
          {rows.map(({ record: r, date, first, alternative }) => {
            const shared =
              (noticeDays.get(r.provenance?.noticeId ?? "")?.size ?? 0) > 1;
            const items =
              !shared && r.agenda.sourceStatus === "verificato"
                ? (r.agenda.value ?? [])
                : [];
            const instant = new Date(date);
            return (
              <Link
                key={r.id}
                href={"/convocazioni/" + r.id}
                className="sp-row"
              >
                <time dateTime={date} aria-label={formatSessionDate(date)}>
                  <small>{weekday.format(instant)}</small>
                  <b>{civilDayKey(date)?.slice(-2)}</b>
                  <strong>{clock.format(instant)}</strong>
                </time>
                <div className="sp-info">
                  {date !== first && (
                    <strong>Eventuale seconda convocazione</strong>
                  )}
                  <h4>
                    {r.title.value?.replace(
                      / — seduta del(?:l[’']| )\d{1,2} [a-z]+ \d{4}$/i,
                      "",
                    ) || "Convocazione"}
                  </h4>
                  {r.venue && <p>{r.venue}</p>}
                  {alternative && (
                    <div className="sp-note">
                      {date === first
                        ? "Eventuale seconda convocazione"
                        : "Prima convocazione"}
                      <br />
                      <strong>
                        {formatSessionDate(
                          date === first ? alternative : first,
                        )}
                      </strong>
                    </div>
                  )}
                </div>
                <div className="sp-topics">
                  {shared
                    ? "L’avviso riguarda più date"
                    : items.length > 0 && <p>{topics(items)}</p>}
                  <strong>
                    {items.length
                      ? "Ordine del giorno · " +
                        items.length +
                        (items.length === 1 ? " punto" : " punti")
                      : "Apri convocazione"}
                    <ArrowRight size={18} aria-hidden />
                  </strong>
                </div>
              </Link>
            );
          })}
        </div>
      ))}
      {!all && programme.length > FIRST && (
        <button type="button" className="sp-all" onClick={() => showAll(true)}>
          Tutte le convocazioni in arrivo ({programme.length})
          <ChevronDown size={17} aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
