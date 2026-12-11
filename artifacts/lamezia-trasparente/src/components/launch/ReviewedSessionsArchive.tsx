import { useRef, useState, type ReactNode } from "react";
import { Link, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CouncilSessionV0SummaryCard } from "@/components/launch/CouncilSessionV0Card";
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

export function ReviewedSessionsArchive({
  upcoming,
  sourceNote,
  showAdvancedFilters = false,
}: {
  upcoming?: ReactNode;
  sourceNote?: ReactNode;
  showAdvancedFilters?: boolean;
}) {
  const search = useSearch();
  const query = (new URLSearchParams(search).get("q") ?? "").slice(0, 160);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const searchInput = useRef<HTMLInputElement>(null);
  const normalized = normalize(query);
  const tokens = normalized.split(" ").filter(Boolean);
  const requestedDay = dayKey(normalized);
  const exact: typeof searchableRecords = [];
  const other: typeof searchableRecords = [];
  for (const entry of searchableRecords) {
    if (entry.days.includes(requestedDay)) exact.push(entry);
    else if (tokens.every((term) => entry.text.includes(term))) other.push(entry);
  }
  const matches = [...exact, ...other];

  function updateQuery(value: string) {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    // Search updates one history entry, so Back from a detail restores the results.
    window.history.replaceState(window.history.state, "", url);
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <section
      id="archivio-sedute"
      className="mb-8 scroll-mt-24 space-y-4"
      aria-labelledby="reviewed-sessions-title"
    >
      <div className="grid gap-y-1 border-b border-border pb-6 lg:grid-cols-2 lg:items-start lg:gap-x-10">
        <h2
          id="reviewed-sessions-title"
          className="text-2xl font-semibold tracking-tight"
        >
          Cerca nell’archivio
        </h2>
        <p
          id="archivio-sedute-limiti"
          className="text-sm leading-6 text-muted-foreground lg:col-start-1"
        >
          Cerca nelle schede raccolte dal portale, non in tutte le sedute del
          Comune. Le segnalazioni senza fonte istituzionale sono indicate come
          editoriali.
        </p>
        <div
          role="search"
          aria-label="Archivio delle sedute"
          className="mt-2 space-y-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-center"
        >
          <label
            htmlFor="archivio-sedute-ricerca"
            className="block text-sm font-semibold"
          >
            Data, commissione o argomento
          </label>
          <div className="flex flex-wrap gap-2">
            <Input
              ref={searchInput}
              id="archivio-sedute-ricerca"
              type="search"
              className="min-h-11 min-w-0 flex-1 text-base"
              aria-describedby="archivio-sedute-limiti"
              placeholder="Es. trasporto scolastico"
              value={query}
              maxLength={160}
              onChange={(event) => updateQuery(event.currentTarget.value)}
            />
            {query && (
              <Button
                type="button"
                className="min-h-11"
                variant="outline"
                onClick={() => {
                  updateQuery("");
                  searchInput.current?.focus();
                }}
              >
                Azzera
              </Button>
            )}
          </div>
        </div>
      </div>
      {tokens.length === 0 && upcoming}
      {tokens.length === 0 && sourceNote}
      <p className="pt-2 font-semibold text-foreground tabular-nums" role="status">
        {matches.length === 0
          ? "Nessuna scheda trovata. Prova con un’altra parola o una data."
          : tokens.length > 0
            ? `${matches.length} ${matches.length === 1 ? "scheda trovata" : "schede trovate"}`
            : `${matches.length} schede nell’archivio del portale`}
        {exact.length > 0 && other.length > 0 &&
          ". Prima le schede del giorno cercato, poi le altre corrispondenze."}
      </p>
      <div className="grid gap-5 lg:grid-cols-2 [&>div]:min-w-0 [&>div]:rounded-md [&>div]:border-border [&>div]:shadow-none">
        {matches.slice(0, visibleCount).map(({ record }) => (
          <CouncilSessionV0SummaryCard
            key={record.id}
            session={record}
            archiveQuery={tokens.length > 0 ? query : undefined}
          />
        ))}
      </div>
      {visibleCount < matches.length && (
        <Button
          className="min-h-11"
          variant="outline"
          type="button"
          onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
        >
          Mostra altre schede
        </Button>
      )}
      <details className="border-y border-border text-sm leading-6 text-muted-foreground marker:text-primary">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold text-foreground">
          Copertura delle schede raccolte
        </summary>
        <p>
          Una seduta del Consiglio risulta confermata da una fonte istituzionale
          successiva; {coverage}. La selezione include {editorialCount}{" "}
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
