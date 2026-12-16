import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";

import {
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
const NUMBER_FORMAT = new Intl.NumberFormat("it-IT");

export const JCITYGOV_ALBO_HEADING_ID = "albo-comune-rilevazione";

export function JCityGovAlboSnapshot() {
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

  return (
    <section
      aria-labelledby={JCITYGOV_ALBO_HEADING_ID}
      className="mt-8 rounded-2xl border border-primary/20 bg-primary/5 p-5 md:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <h2
          id={JCITYGOV_ALBO_HEADING_ID}
          tabIndex={-1}
          className="scroll-mt-24 font-display text-xl font-bold tracking-tight md:text-2xl"
        >
          Albo corrente: rilevazione del monitor
        </h2>
        <a
          className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary underline underline-offset-2"
          href={MUNICIPAL_ALBO_PAGE}
        >
          Pagina informativa del Comune
          <ExternalLink size={16} aria-hidden="true" />
        </a>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Per l’elenco e gli allegati fa fede il portale comunale.
      </p>
      <div role="status" className="mt-3 text-sm">
        {state.kind === "loading" ? (
          <p>Caricamento della rilevazione del monitor…</p>
        ) : !snapshot || freshness === "future" ? (
          <p>Rilevazione del monitor non disponibile.</p>
        ) : (
          <p>
            Rilevazione del{" "}
            <time dateTime={snapshot.observedAt}>
              {DATE_FORMAT.format(new Date(snapshot.observedAt))}
            </time>
            {freshness === "stale"
              ? ". I conteggi non sono aggiornati. Consulta l’Albo ufficiale."
              : `. ${NUMBER_FORMAT.format(snapshot.total)} pubblicazioni rilevate.`}
          </p>
        )}
      </div>
      {showBreakdown ? (
        <dl className="mt-3 grid gap-2 sm:grid-cols-3">
          {snapshot.categoryCounts.map(({ category, count }) => (
            <div key={category} className="rounded-lg border border-border p-3">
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
