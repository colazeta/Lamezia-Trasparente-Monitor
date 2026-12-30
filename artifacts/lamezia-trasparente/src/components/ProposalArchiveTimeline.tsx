import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  getProposalTimelineBuckets,
  type ProposalTimelineMode,
  type ProposalTimelineRange,
} from "@/data/proposalArchiveTimeline";
import type { PublicProposal } from "@/data/propostePubbliche";

const monthName = new Intl.DateTimeFormat("it-IT", {
  month: "long",
  timeZone: "UTC",
});
const monthShort = new Intl.DateTimeFormat("it-IT", {
  month: "short",
  timeZone: "UTC",
});

export function ProposalArchiveTimeline({
  proposals,
  mode,
  activeRange,
  chosenYear,
  setYear,
  onModeChange,
  onRangeChange,
}: {
  proposals: readonly PublicProposal[];
  mode: ProposalTimelineMode;
  activeRange: ProposalTimelineRange | null;
  chosenYear: string | undefined;
  setYear: (year: string | undefined) => void;
  onModeChange: (mode: ProposalTimelineMode) => void;
  onRangeChange: (range: ProposalTimelineRange | null) => void;
}) {
  const buckets = getProposalTimelineBuckets(proposals, mode);
  const years = [...new Set(buckets.map(({ key }) => key.slice(0, 4)))];
  const year =
    chosenYear && years.includes(chosenYear) ? chosenYear : years.at(-1);
  const yearIndex = year ? years.indexOf(year) : -1;
  const byMonth = new Map(buckets.map((bucket) => [bucket.key, bucket]));
  const peak = Math.max(1, ...buckets.map(({ count }) => count));

  return (
    <section aria-labelledby="timeline-proposte" className="proposal-calendar">
      <h2 id="timeline-proposte">Distribuzione temporale</h2>
      <div
        className="proposal-switch civic-switch mt-3"
        role="group"
        aria-label="Tipo di data"
      >
        {(["origins", "events"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={mode === value}
            onClick={() => {
              if (value === mode) return;
              onModeChange(value);
              onRangeChange(null);
              setYear(undefined);
            }}
          >
            {value === "origins" ? "Nascita" : "Sviluppi"}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm leading-5 text-muted-foreground">
        {mode === "origins"
          ? "Scegli il mese della prima traccia documentata di una proposta."
          : "Scegli il mese di un evento. Una proposta può avere più eventi."}
      </p>
      {year ? (
        <>
          <div className="proposal-calendar-year">
            <button
              type="button"
              aria-label="Anno precedente"
              disabled={yearIndex <= 0}
              onClick={() => setYear(years[yearIndex - 1])}
            >
              <ChevronLeft aria-hidden="true" size={18} />
            </button>
            <strong aria-live="polite">{year}</strong>
            <button
              type="button"
              aria-label="Anno successivo"
              disabled={yearIndex >= years.length - 1}
              onClick={() => setYear(years[yearIndex + 1])}
            >
              <ChevronRight aria-hidden="true" size={18} />
            </button>
          </div>
          <div
            className="proposal-months"
            role="group"
            aria-label="Mesi della timeline delle proposte"
          >
            {Array.from({ length: 12 }, (_, i) => {
              const key = `${year}-${String(i + 1).padStart(2, "0")}`;
              const bucket = byMonth.get(key);
              const active = activeRange?.key === key;
              const month = new Date(`${key}-01T12:00:00Z`);
              const label = `${monthName.format(month)} ${year}`;
              const count = bucket?.count ?? 0;
              const proposalCount = bucket?.proposalCount ?? 0;
              const proposalsLabel =
                proposalCount === 1
                  ? "1 proposta"
                  : `${proposalCount} proposte`;
              const countLabel =
                mode === "origins"
                  ? proposalsLabel
                  : `${count === 1 ? "1 evento" : `${count} eventi`} su ${proposalsLabel}`;

              return (
                <button
                  key={key}
                  type="button"
                  disabled={!count && !active}
                  aria-pressed={active}
                  aria-label={`${label}, ${countLabel}`}
                  onClick={() =>
                    onRangeChange(
                      !active && bucket ? { ...bucket, label } : null,
                    )
                  }
                >
                  <span>{monthShort.format(month)}</span>
                  <strong>{count || "—"}</strong>
                  {count > 0 && (
                    <span
                      aria-hidden="true"
                      className="proposal-month-bar"
                      style={{ width: `${Math.max(6, (count / peak) * 100)}%` }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          Nessun evento disponibile per i filtri correnti.
        </p>
      )}
      {activeRange && (
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary"
          onClick={() => onRangeChange(null)}
        >
          <X size={15} aria-hidden="true" />
          Rimuovi {activeRange.label}
        </button>
      )}
    </section>
  );
}
