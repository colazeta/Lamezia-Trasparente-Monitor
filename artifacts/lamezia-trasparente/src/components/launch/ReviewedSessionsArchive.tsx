import { useRef, useState } from "react";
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

const searchableRecords = reviewedRecords.map((record) => ({
  record,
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

export function ReviewedSessionsArchive() {
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const searchInput = useRef<HTMLInputElement>(null);
  const tokens = normalize(query).split(" ").filter(Boolean);
  const matches = searchableRecords.filter(({ text }) =>
    tokens.every((term) => text.includes(term)),
  );
  function updateQuery(value: string) {
    setQuery(value);
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <section
      id="archivio-sedute"
      className="mb-8 scroll-mt-24 space-y-4"
      aria-labelledby="reviewed-sessions-title"
    >
      <div>
        <h2
          id="reviewed-sessions-title"
          className="font-display text-2xl font-bold tracking-tight"
        >
          Cerca nell’archivio
        </h2>
        <p
          id="archivio-sedute-limiti"
          className="mt-1 text-sm text-muted-foreground"
        >
          Cerca nelle schede raccolte dal portale, non in tutte le sedute del
          Comune. Le segnalazioni senza fonte istituzionale sono indicate come
          editoriali.
        </p>
      </div>
      <div
        role="search"
        aria-label="Archivio delle sedute"
        className="space-y-2"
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
      <p className="text-sm text-muted-foreground" role="status">
        {matches.length === 0
          ? "Nessuna scheda trovata. Prova con un’altra parola o una data."
          : tokens.length > 0
            ? `${matches.length} ${matches.length === 1 ? "scheda trovata" : "schede trovate"}`
            : `${matches.length} schede nell’archivio del portale`}
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {matches.slice(0, visibleCount).map(({ record }) => (
          <CouncilSessionV0SummaryCard key={record.id} session={record} />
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
      <details className="rounded-xl border border-border p-3 text-sm text-muted-foreground">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold text-foreground">
          Copertura delle schede raccolte
        </summary>
        <p>
          Una seduta del Consiglio risulta confermata da una fonte istituzionale
          successiva; {coverage}. La selezione include {editorialCount}{" "}
          segnalazioni editoriali prive di fonte istituzionale acquisita. La
          copertura storica non è completa.
        </p>
      </details>
      <a
        href="#convocazioni-elenco"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline"
      >
        Vai ai filtri e agli indicatori della base dati
      </a>
    </section>
  );
}
