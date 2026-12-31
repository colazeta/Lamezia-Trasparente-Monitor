import { useRef, useState, type ReactNode } from "react";
import { Link, useSearch } from "wouter";
import { BookOpen, Newspaper, Search, Video, X } from "lucide-react";
import { civilDayKey } from "@/components/civic/CivicDateStamp";
import { SessionsCalendar, labelForMonth } from "./SessionsCalendar";
import "./sessionsCalendar.css";
import { SessionProgramme, selectProgramme } from "./SessionProgramme";
import "./sessionRegister.css";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CouncilSessionV0SummaryCard,
  officialSessionDate,
} from "@/components/launch/CouncilSessionV0Card";
import { formatSessionDate } from "@/components/launch/UpcomingSessions";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import { summaryOf } from "@/data/sessionSummaries";
import { summarizeReviewedCommissions } from "@/lib/reviewedCommissionSummary";

const PAGE_SIZE = 12;
const reviewedRecords = councilSessionV0ReviewedRecords.filter(
  (session) => !session.isDemoFixture,
);
const coverage = summarizeReviewedCommissions(reviewedRecords);
const editorialCount = reviewedRecords.filter(
  (session) => !session.provenance,
).length;

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

// Match the civil day shown on the card, including for timestamps around
// midnight. Generate keys from known dates instead of parsing arbitrary input.
const dayParts = new Intl.DateTimeFormat("it-IT", {
  timeZone: "Europe/Rome",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const dayKey = (text: string) => text.replace(/\b0(\d)\b/g, "$1");

// Only a complete date paired with a topic constrains the sitting’s date.
// Do not let an hour or a date mentioned in an agenda stand in for that date.
const civilDateInQuery =
  /\b(?:\d{1,2} (?:gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre) \d{4}|\d{4} \d{1,2} \d{1,2}|\d{1,2} \d{1,2} \d{4})\b/;

function sessionDayKeys(value: string | null) {
  if (!value) return [];
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return [];
  const { day, month, year } = Object.fromEntries(
    dayParts.formatToParts(date).map(({ type, value }) => [type, value]),
  );
  const iso = `${year}-${month}-${day}`;
  return [formatSessionDate(iso), `${day}/${month}/${year}`, iso].map((key) =>
    dayKey(normalize(key)),
  );
}

const searchableRecords = reviewedRecords.map((record) => ({
  record,
  day: civilDayKey(officialSessionDate(record)),
  // In elenco il giorno dei giornali vale quando manca l’avviso. Nel calendario no.
  listDay:
    civilDayKey(officialSessionDate(record)) ??
    summaryOf(record.id)?.day ??
    null,
  days: sessionDayKeys(record.scheduledAt.value),
  text: normalize(
    [
      record.title.value,
      record.scheduledAt.value,
      formatSessionDate(record.scheduledAt.value),
      record.provenance?.publicationNumber,
      ...(record.agenda.value ?? []),
    ]
      .filter(Boolean)
      .join(" "),
  ),
}));

// An attachment can cover several sittings. Never attribute its agenda to
// a single day just because a filter leaves only that day on screen.
const noticeDays = new Map<string, Set<string>>();
for (const { record, day } of searchableRecords) {
  const notice = record.provenance?.noticeId;
  if (!notice || !day) continue;
  const dates = noticeDays.get(notice) ?? new Set<string>();
  dates.add(day);
  noticeDays.set(notice, dates);
}
const months = [
  ...new Set(
    searchableRecords.flatMap(({ day }) => (day ? [day.slice(0, 7)] : [])),
  ),
].sort();
const typeOptions = [
  ["", "Tutte"],
  ["consiglio", "Consiglio"],
  ["commissioni", "Commissioni"],
] as const;
const contentOptions = [
  ["riassunto", "Con riassunto", BookOpen],
  ["video", "Con video", Video],
  ["articoli", "Con articoli", Newspaper],
] as const;
const formatDay = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "long",
  timeZone: "UTC",
});
const calendarKeys = ["giorno", "mese", "senzaData"];

function bySchedule(
  a: (typeof searchableRecords)[number],
  b: (typeof searchableRecords)[number],
) {
  if (!a.listDay || !b.listDay) return Number(!!b.listDay) - Number(!!a.listDay);
  return (
    b.listDay.localeCompare(a.listDay) ||
    (Date.parse(a.record.scheduledAt.value ?? "") || 0) -
      (Date.parse(b.record.scheduledAt.value ?? "") || 0)
  );
}

/** Le schede di fila, con un titolo ogni volta che cambia il mese. */
function byMonth(entries: typeof searchableRecords) {
  const groups: { month: string; entries: typeof searchableRecords }[] = [];
  for (const entry of entries) {
    const month = entry.listDay?.slice(0, 7) ?? "";
    const last = groups.at(-1);
    if (last?.month === month) last.entries.push(entry);
    else groups.push({ month, entries: [entry] });
  }
  return groups;
}

/**
 * Tutte le sedute in un solo elenco: prima quelle in arrivo, poi le altre per
 * mese. Il calendario accanto serve a scegliere il giorno, non è un’altra lista.
 */
export function ReviewedSessionsArchive({
  sourceNote,
  footer,
  showAdvancedFilters = false,
}: {
  sourceNote?: ReactNode;
  footer?: ReactNode;
  showAdvancedFilters?: boolean;
}) {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const query = (params.get("q") ?? "").slice(0, 160);
  const type =
    typeOptions.find(([key]) => key === params.get("tipo"))?.[0] ?? "";
  const requestedContent = params.get("contenuti");
  const content =
    contentOptions.find(([key]) => key === requestedContent)?.[0] ?? "";
  const onlyUndated = params.get("senzaData") === "1";
  const requested = params.get("giorno") ?? "";
  const selectedDay =
    !onlyUndated &&
    requested.length === 10 &&
    civilDayKey(requested) &&
    months.includes(requested.slice(0, 7))
      ? requested
      : "";
  const selectedMonth = onlyUndated
    ? ""
    : selectedDay.slice(0, 7) ||
      months.find((key) => key === params.get("mese")) ||
      "";
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const searchInput = useRef<HTMLInputElement>(null);
  const normalized = normalize(query);
  const queryDate = normalized.match(civilDateInQuery)?.[0];
  const dateWithTopic =
    queryDate && queryDate !== normalized ? queryDate : null;
  const tokens = (
    dateWithTopic ? normalized.replace(dateWithTopic, " ") : normalized
  )
    .split(" ")
    .filter(Boolean);
  const requestedDay = dayKey(dateWithTopic ?? normalized);
  const exact: typeof searchableRecords = [];
  const other: typeof searchableRecords = [];
  for (const entry of searchableRecords) {
    if (
      type &&
      entry.record.kind !== (type === "consiglio" ? "council" : "commission")
    )
      continue;
    const { articles, media } = entry.record.contextResearch;
    if (content === "riassunto" && !summaryOf(entry.record.id)) continue;
    if (content === "articoli" && !articles.length) continue;
    if (
      content === "video" &&
      !media.some((item) => item.availability !== "unavailable")
    )
      continue;
    const sameDay = entry.days.includes(requestedDay);
    if (dateWithTopic) {
      if (
        entry.day &&
        sameDay &&
        tokens.every((term) => entry.text.includes(term))
      ) {
        exact.push(entry);
      }
    } else if (sameDay) {
      exact.push(entry);
    } else if (tokens.every((term) => entry.text.includes(term))) {
      other.push(entry);
    }
  }
  const allMatches = [...exact.sort(bySchedule), ...other.sort(bySchedule)];
  const undatedCount = allMatches.filter(({ listDay }) => !listDay).length;
  const month =
    selectedMonth ||
    allMatches.find(({ day }) => day)?.day?.slice(0, 7) ||
    months[months.length - 1];
  const matches = allMatches.filter(({ day, listDay }) =>
    onlyUndated
      ? !listDay
      : selectedDay
        ? selectedDay === day
        : !selectedMonth || listDay?.startsWith(selectedMonth + "-"),
  );
  const hasSelection = Boolean(selectedMonth || onlyUndated);
  const filtered = hasSelection || !!content || !!type || tokens.length > 0;
  const rangeLabel = onlyUndated
    ? "Senza data"
    : selectedDay
      ? formatDay.format(new Date(selectedDay + "T00:00:00Z"))
      : selectedMonth
        ? labelForMonth(selectedMonth)
        : "";

  // Senza una ricerca, le sedute in arrivo stanno in cima e non si ripetono sotto.
  const upcoming =
    hasSelection || content || query
      ? []
      : selectProgramme(
          matches.map((entry) => entry.record),
          Date.now(),
        ).map(({ record }) => record);
  const listed = upcoming.length
    ? matches.filter(({ record }) => !upcoming.includes(record))
    : matches;
  function update(values: Record<string, string>, clearDate = false) {
    const url = new URL(window.location.href);
    // «vista» distingueva tre elenchi delle stesse sedute.
    url.searchParams.delete("vista");
    if (clearDate) calendarKeys.forEach((key) => url.searchParams.delete(key));
    for (const [name, value] of Object.entries(values)) {
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    window.history.replaceState(window.history.state, "", url);
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <section
      id="archivio-sedute"
      className="sessions-archive mb-8 scroll-mt-24"
      aria-labelledby="reviewed-sessions-title"
    >
      <h2 id="reviewed-sessions-title" className="sr-only">
        Cerca nell’archivio
      </h2>
      <div className="sessions-toolbar">
        <div
          className="sessions-search civic-search"
          role="search"
          aria-label="Archivio delle sedute"
        >
          <label htmlFor="archivio-sedute-ricerca" className="sr-only">
            Data, commissione o argomento
          </label>
          <Search size={18} aria-hidden="true" />
          <Input
            ref={searchInput}
            id="archivio-sedute-ricerca"
            type="search"
            aria-describedby="archivio-sedute-limiti"
            placeholder="Data, commissione o argomento"
            value={query}
            maxLength={160}
            onChange={(event) => update({ q: event.currentTarget.value })}
          />
        </div>
        <div className="sessions-choices">
          <div role="group" aria-label="Tipo di seduta">
            {typeOptions.map(([value, label]) => (
              <button
                type="button"
                key={value}
                aria-pressed={type === value}
                onClick={() => update({ tipo: value })}
              >
                {label}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Che cosa c’è nella scheda">
            {contentOptions.map(([value, label, Icon]) => (
              <button
                type="button"
                key={value}
                aria-pressed={content === value}
                onClick={() =>
                  update({ contenuti: content === value ? "" : value })
                }
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="sessions-index">
        <div className="sessions-calendar-column">
          {month && (
            <SessionsCalendar
              key={type + "-" + content + "-" + Boolean(query)}
              records={allMatches}
              month={month}
              months={months}
              allDates={!selectedMonth}
              day={selectedDay}
              onPick={(nextMonth, nextDay) =>
                update(
                  nextDay ? { giorno: nextDay } : { mese: nextMonth },
                  true,
                )
              }
            />
          )}
          {(undatedCount > 0 || onlyUndated) && (
            <button
              type="button"
              className="sessions-undated"
              aria-pressed={onlyUndated}
              onClick={() =>
                update({ senzaData: onlyUndated ? "" : "1" }, true)
              }
            >
              <span>Senza data</span>
              <strong>{undatedCount}</strong>
            </button>
          )}
        </div>
        <div className="sessions-results">
          {upcoming.length > 0 && (
            <SessionProgramme records={upcoming} noticeDays={noticeDays} />
          )}
          {rangeLabel && (
            <div className="sessions-selected">
              <strong>{rangeLabel}</strong>
              <button type="button" onClick={() => update({}, true)}>
                Tutte le date <X size={15} aria-hidden="true" />
              </button>
            </div>
          )}
          <div className="sessions-count">
            <p
              className={filtered ? "sessions-result-count" : "sr-only"}
              role="status"
            >
              {matches.length === 0
                ? "Nessuna scheda trovata. Prova con un’altra parola o una data."
                : filtered
                  ? `${matches.length} ${matches.length === 1 ? "scheda trovata" : "schede trovate"}`
                  : `${matches.length} sedute`}
              {!hasSelection &&
                exact.length > 0 &&
                other.length > 0 &&
                ". Prima le schede del giorno cercato, poi le altre corrispondenze."}
            </p>
            {(filtered || query) && (
              <button
                className="sessions-clear"
                type="button"
                onClick={() => {
                  update({ q: "", tipo: "", contenuti: "" }, true);
                  searchInput.current?.focus();
                }}
              >
                <X size={16} aria-hidden="true" />
                Azzera
              </button>
            )}
          </div>
          <div className="sessions-agenda">
            {byMonth(listed.slice(0, visibleCount)).map((group, index) => (
              <section key={group.month + index}>
                <h3 className="sessions-month-name">
                  {group.month
                    ? labelForMonth(group.month)
                    : "Senza una data ufficiale"}
                </h3>
                {group.entries.map(({ record }) => (
                  <CouncilSessionV0SummaryCard
                    key={record.id}
                    session={record}
                    archiveQuery={tokens.length > 0 ? query : undefined}
                    archiveSearch={search || undefined}
                    noticeScope={
                      record.provenance?.noticeId
                        ? (noticeDays.get(record.provenance.noticeId)?.size ??
                            0) > 1
                          ? "multiple"
                          : "single"
                        : undefined
                    }
                  />
                ))}
              </section>
            ))}
          </div>
          {visibleCount < listed.length && (
            <Button
              className="my-4 min-h-11 w-full"
              variant="outline"
              type="button"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            >
              Mostra altre sedute
            </Button>
          )}
        </div>
      </div>
      {!filtered && sourceNote}
      {!filtered && footer}
      <details className="border-y border-border text-sm leading-6 text-muted-foreground marker:text-primary">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold text-foreground">
          Che cosa c’è e che cosa manca
        </summary>
        <p id="archivio-sedute-limiti">
          L’archivio è parziale. Le segnalazioni senza fonte istituzionale sono
          indicate come editoriali.
        </p>
        <p>
          Una seduta del Consiglio risulta confermata da una fonte istituzionale
          successiva. {coverage}. La selezione include {editorialCount}{" "}
          segnalazioni editoriali prive di fonte istituzionale acquisita. La
          copertura storica non è completa. Un dato «da verificare» non è una
          valutazione sulla regolarità di un atto.
        </p>
        <Link
          href="/fonti-dati"
          className="inline-flex min-h-11 items-center font-semibold text-primary hover:underline"
        >
          Fonti e limiti
        </Link>
      </details>
      {showAdvancedFilters && (
        <a
          href="#convocazioni-elenco"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline"
        >
          Filtri e documenti delle sedute aggiuntive
        </a>
      )}
    </section>
  );
}
