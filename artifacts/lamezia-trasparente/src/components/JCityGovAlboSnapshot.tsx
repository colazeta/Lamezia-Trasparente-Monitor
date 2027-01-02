import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";

import {
  JCITYGOV_ALBO_OFFICIAL_URL,
  MUNICIPAL_ALBO_PAGE,
  JCITYGOV_ALBO_SNAPSHOT_PATH,
  jcitygovAlboSnapshotFreshness,
  parseJCityGovAlboSnapshot,
  type JCityGovAlboSnapshot as Snapshot,
} from "@/lib/jcitygovAlboSnapshot";
import { withPublicBasePath } from "@/lib/publicBasePath";

type State =
  | { kind: "loading" }
  | { kind: "unavailable" }
  | { kind: "ready"; snapshot: Snapshot };

const DATE_FORMAT = new Intl.DateTimeFormat("it-IT", {
  timeZone: "Europe/Rome",
  dateStyle: "medium",
  timeStyle: "short",
});
const NUMBER_FORMAT = new Intl.NumberFormat("it-IT", { useGrouping: "always" });

export const JCITYGOV_ALBO_HEADING_ID = "albo-comune-rilevazione";

export function JCityGovAlboSnapshot({ compact = false }: { compact?: boolean }) {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      controller.abort();
      setState({ kind: "unavailable" });
    }, 8_000);
    const load = async () => {
      try {
        const response = await fetch(
          withPublicBasePath(`/${JCITYGOV_ALBO_SNAPSHOT_PATH}`),
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );
        if (
          !response.ok ||
          !/^application\/json(?:\s*;|$)/i.test(
            response.headers.get("content-type") ?? "",
          )
        ) {
          throw new Error("Missing current Albo snapshot");
        }
        const snapshot = parseJCityGovAlboSnapshot(await response.json());
        if (!snapshot) throw new Error("Invalid current Albo snapshot");
        if (!controller.signal.aborted) setState({ kind: "ready", snapshot });
      } catch {
        if (!controller.signal.aborted) setState({ kind: "unavailable" });
      } finally {
        window.clearTimeout(timeout);
      }
    };
    void load();
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  const snapshot = state.kind === "ready" ? state.snapshot : null;
  const freshness = snapshot ? jcitygovAlboSnapshotFreshness(snapshot) : null;
  const showBreakdown =
    snapshot &&
    freshness === "fresh" &&
    snapshot.categoryCounts[0]?.category !== "Pubblicazioni";

  // Nel registro la rilevazione aggregata non è un conteggio delle righe.
  // Riutilizziamo la stessa validazione e la stessa soglia di freschezza.
  if (compact) return (
    <p className="text-sm text-muted-foreground" aria-live="polite">
      <strong className="text-foreground">Albo ufficiale</strong>{" · "}
      {state.kind === "loading" ? "Verifica in corso…" :
        !snapshot || freshness === "future" ? "Rilevazione non disponibile." : (
          <>
            {freshness === "fresh" && (
              <>
                <strong className="text-foreground">
                  {NUMBER_FORMAT.format(snapshot.total)}{" "}
                  {snapshot.total === 1 ? "pubblicazione rilevata" : "pubblicazioni rilevate"}
                </strong>{" · "}
              </>
            )}
            <time dateTime={snapshot.observedAt}>{DATE_FORMAT.format(new Date(snapshot.observedAt))}</time>
            {freshness === "stale" && " · Conteggio non aggiornato."}
          </>
        )}
    </p>
  );

  return (
    <section
      aria-labelledby={JCITYGOV_ALBO_HEADING_ID}
      className="mt-8 border-t border-border py-5 md:py-6"
    >
      <h2
        id={JCITYGOV_ALBO_HEADING_ID}
        tabIndex={-1}
        className="scroll-mt-24 font-bold"
      >
        Albo corrente
      </h2>
      <div role="status" className="text-sm">
        {state.kind === "loading" ? (
          <p>Verifica in corso…</p>
        ) : !snapshot || freshness === "future" ? (
          <p>Rilevazione del monitor non disponibile.</p>
        ) : (
          <>
            {freshness === "fresh" && (
              <strong className="block text-lg text-foreground">
                {NUMBER_FORMAT.format(snapshot.total)}{" "}
                {snapshot.total === 1
                  ? "pubblicazione rilevata"
                  : "pubblicazioni rilevate"}
              </strong>
            )}
            <p>
              Rilevazione del{" "}
              <time dateTime={snapshot.observedAt}>
                {DATE_FORMAT.format(new Date(snapshot.observedAt))}
              </time>
              {freshness === "stale" &&
                ". I conteggi non sono aggiornati."}
            </p>
          </>
        )}
      </div>
      <div className="flex flex-col items-start gap-x-4 sm:flex-row sm:flex-wrap">
        <a
          className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary underline underline-offset-2"
          href={JCITYGOV_ALBO_OFFICIAL_URL}
        >
          Consulta gli atti in pubblicazione
          <ExternalLink size={16} aria-hidden />
        </a>
        <a
          className="inline-flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-2"
          href={MUNICIPAL_ALBO_PAGE}
        >
          Informazioni e archivi del Comune
        </a>
      </div>
      {showBreakdown ? (
        <dl className="mt-3 grid gap-2 sm:grid-cols-3">
          {snapshot.categoryCounts.map(({ category, count }) => (
            <div key={category} className="border-t border-border py-3">
              <dt className="text-sm text-muted-foreground">{category}</dt>
              <dd className="text-lg font-semibold">
                {NUMBER_FORMAT.format(count)}
                <span
                  aria-hidden
                  className="albo-category-value"
                  style={{
                    width:
                      (snapshot.total ? (100 * count) / snapshot.total : 0) +
                      "%",
                  }}
                />
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </section>
  );
}
