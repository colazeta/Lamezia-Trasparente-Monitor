import { useRef, useState, type ReactNode } from "react";
import { Link, useSearch } from "wouter";
import { Newspaper, Search, Video, X } from "lucide-react";
import { civilDayKey } from "@/components/civic/CivicDateStamp";
import { SessionsCalendar, labelForMonth } from "./SessionsCalendar";
import "./sessionsCalendar.css";
import { SessionProgramme } from "./SessionProgramme";
import { SlidersHorizontal } from "lucide-react";
import "./sessionRegister.css";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CouncilSessionV0SummaryCard,
  officialSessionDate,
} from "@/components/launch/CouncilSessionV0Card";
import { formatSessionDate } from "@/components/launch/UpcomingSessions";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import { summarizeReviewedCommissions } from "@/lib/reviewedCommissionSummary";

const PAGE_SIZE = 4;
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
  ["", "Tutti"],
  ["consiglio", "Consiglio"],
  ["commissioni", "Commissioni"],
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
  if (!a.day || !b.day) return Number(!!b.day) - Number(!!a.day);
  return (
    b.day.localeCompare(a.day) ||
    Date.parse(a.record.scheduledAt.value!) -
      Date.parse(b.record.scheduledAt.value!)
  );
}

export function ReviewedSessionsArchive({
  programme = false,
  archiveLink,
  upcoming,
  sourceNote,
  showAdvancedFilters = false,
}: {
  programme?: boolean;
  archiveLink?: ReactNode;
  upcoming?: ReactNode;
  sourceNote?: ReactNode;
  showAdvancedFilters?: boolean;
}) {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const query = (params.get("q") ?? "").slice(0, 160);
  const type =
    typeOptions.find(([key]) => key === params.get("tipo"))?.[0] ?? "";
  const requestedContent = params.get("contenuti");
  const content =
    requestedContent === "articoli" || requestedContent === "video"
      ? requestedContent
      : "";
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
  const undatedCount = allMatches.filter(({ day }) => !day).length;
  const month =
    selectedMonth ||
    allMatches.find(({ day }) => day)?.day?.slice(0, 7) ||
    months[months.length - 1];
  const matches = allMatches.filter(({ day }) =>
    onlyUndated
      ? !day
      : selectedDay
        ? selectedDay === day
        : !selectedMonth || day?.startsWith(selectedMonth + "-"),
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

  const [filters, setFilters] = useState(!!type);
  const view =
    params.get("vista") ||
    (selectedMonth ? "calendario" : "") ||
    (filtered ||
    query ||
    (typeof window !== "undefined" &&
      window.location.hash === "#archivio-sedute")
      ? "archivio"
      : "prossime");
  const mode = !programme
    ? "classic"
    : view === "calendario" || view === "prossime"
      ? view
      : "archivio";
  function update(values: Record<string, string>, clearDate = false) {
    const url = new URL(window.location.href);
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
      data-view={mode}
      className="sessions-archive mb-8 scroll-mt-24"
      aria-labelledby="reviewed-sessions-title"
    >
      <h2 id="reviewed-sessions-title" className="sr-only">
        Cerca nell’archivio
      </h2>
      <div className="sessions-toolbar">
        {programme && (
          <div className="sp-nav civic-views" role="group" aria-label="Vista sedute">
            {["Prossime", "Calendario", "Archivio"].map((label) => (
              <button
                type="button"
                key={label}
                aria-pressed={mode === label.toLowerCase()}
                onClick={() => update({ vista: label.toLowerCase() }, true)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <div
          className="sessions-search civic-search"
          role="search"
          aria-label="Archivio delle sedute"
        >
          <label htmlFor="archivio-sedute-ricerca" className="sr-only">
            Data, commissione o argomento
          </label>
          <Search size={19} aria-hidden="true" />
          <Input
            ref={searchInput}
            id="archivio-sedute-ricerca"
            type="search"
            aria-describedby="archivio-sedute-limiti"
            placeholder="Data, commissione o argomento"
            value={query}
            maxLength={160}
            onChange={(event) =>
              update({
                q: event.currentTarget.value,
                ...(mode === "prossime" ? { vista: "" } : {}),
              })
            }
          />
        </div>
        {programme && (
          <button
            type="button"
            className="sp-filter"
            aria-label="Filtra per organo"
            aria-expanded={filters}
            onClick={() => setFilters(!filters)}
          >
            <SlidersHorizontal size={19} />
          </button>
        )}
        <div
          data-open={!programme || filters}
          className="sessions-types"
          role="group"
          aria-label="Tipo di seduta"
        >
          {typeOptions.map(([value, label]) => (
            <button
              type="button"
              key={value}
              aria-pressed={type === value}
              onClick={() =>
                update({
                  tipo: value,
                  ...(mode === "prossime" ? { vista: "prossime" } : {}),
                })
              }
            >
              {label}
            </button>
          ))}
        </div>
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
      {mode === "prossime" && (
        <SessionProgramme
          records={matches.map((x) => x.record)}
          noticeDays={noticeDays}
        />
      )}
      <div className="sessions-index">
        <div className="sessions-calendar-column">
          {month && (
            <SessionsCalendar
              initiallyExpanded={params.get("vista") === "calendario"}
              key={
                String(params.get("vista") === "calendario") +
                type +
                "-" +
                content +
                "-" +
                Boolean(query)
              }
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
          <div
            className="sessions-media-filter"
            role="group"
            aria-label="Copertura editoriale"
          >
            <button
              type="button"
              aria-pressed={content === "articoli"}
              onClick={() =>
                update({ contenuti: content === "articoli" ? "" : "articoli" })
              }
            >
              <Newspaper size={16} aria-hidden="true" />
              Con articoli
            </button>
            <button
              type="button"
              aria-pressed={content === "video"}
              onClick={() =>
                update({ contenuti: content === "video" ? "" : "video" })
              }
            >
              <Video size={16} aria-hidden="true" />
              Con video
            </button>
          </div>
          {rangeLabel && (
            <div className="sessions-selected">
              <strong>{rangeLabel}</strong>
              <button type="button" onClick={() => update({}, true)}>
                Tutte le date <X size={15} aria-hidden="true" />
              </button>
            </div>
          )}
          <p className="sessions-result-count" role="status">
            {matches.length === 0
              ? "Nessuna scheda trovata. Prova con un’altra parola o una data."
              : filtered
                ? `${matches.length} ${matches.length === 1 ? "scheda trovata" : "schede trovate"}`
                : `${matches.length} schede in archivio`}
            {!hasSelection &&
              exact.length > 0 &&
              other.length > 0 &&
              ". Prima le schede del giorno cercato, poi le altre corrispondenze."}
          </p>
          <div className="sessions-agenda">
            {matches.slice(0, visibleCount).map(({ record }) => (
              <CouncilSessionV0SummaryCard
                key={record.id}
                session={record}
                archiveQuery={tokens.length > 0 ? query : undefined}
                archiveSearch={search || undefined}
                noticeScope={
                  record.provenance?.noticeId
                    ? (noticeDays.get(record.provenance.noticeId)?.size ?? 0) >
                      1
                      ? "multiple"
                      : "single"
                    : undefined
                }
              />
            ))}
          </div>
          {visibleCount < matches.length && (
            <Button
              className="my-4 min-h-11 w-full"
              variant="outline"
              type="button"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            >
              Mostra altre schede
            </Button>
          )}
        </div>
        {!programme && !filtered && (
          <div className="sessions-extra">
            {upcoming}
            {sourceNote}
          </div>
        )}
      </div>
      {archiveLink}
      {programme && !filtered && sourceNote}
      <details className="border-y border-border text-sm leading-6 text-muted-foreground marker:text-primary">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold text-foreground">
          Copertura delle schede raccolte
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
