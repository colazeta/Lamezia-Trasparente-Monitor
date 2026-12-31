import type { ReactElement, ReactNode } from "react";
import { onlineManager } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

import { focusContent } from "@/components/layout/focusContent";
import { SectionCover } from "@/components/layout/SectionCover";
import { PageMeta } from "@/components/seo/PageMeta";
import { isMissingRecord, isUnpublishedService } from "@/lib/queryRetry";

/** «Non c’è», «non è collegata» e «non risponde» sono tre risposte diverse. */
export function recordState(error: unknown) {
  // Senza rete la richiesta resta in pausa e non produce un errore.
  if (!error) return onlineManager.isOnline() ? "missing" : "failed";
  if (isUnpublishedService(error)) return "unpublished";
  return isMissingRecord(error) ? "missing" : "failed";
}

const REASONS = {
  missing: "Controlla l’indirizzo o torna all’elenco.",
  unpublished:
    "Il suo archivio non è collegato a questa edizione del sito. Non vuol dire che la scheda non esista.",
  failed: "La richiesta non è riuscita. Non vuol dire che la scheda non esista.",
};

/** Al posto di una scheda che non si può mostrare, con il motivo corretto. */
export function RecordUnavailable({
  error,
  missing,
  unpublished = REASONS.unpublished,
  back,
  onRetry,
  children,
}: {
  /** Errore della richiesta. Manca quando l’indirizzo non è valido. */
  error?: unknown;
  /** Titolo quando la scheda non c’è, per esempio «Tema non trovato». */
  missing: string;
  /** Motivo proprio, quando il sito pubblica una parte dell’archivio. */
  unpublished?: string;
  /** Il ritorno all’elenco, nella fascia come nelle schede. */
  back?: { href: string; label: string } | ReactElement;
  onRetry?: () => void;
  children?: ReactNode;
}) {
  const state = recordState(error);
  const title =
    state === "missing"
      ? missing
      : state === "unpublished"
        ? "Scheda non consultabile"
        : "Scheda non disponibile";
  const reason = state === "unpublished" ? unpublished : REASONS[state];

  return (
    <div data-record-state={state}>
      <PageMeta title={title} description={reason} noIndex={state !== "failed"} />
      <SectionCover
        section="progetto"
        title={title}
        back={
          back && "href" in back ? (
            <Link href={back.href}>
              <ArrowLeft aria-hidden="true" /> {back.label}
            </Link>
          ) : (
            back
          )
        }
      >
        <p role={state === "failed" ? "alert" : undefined}>{reason}</p>
      </SectionCover>
      <div className="flex min-h-24 flex-wrap items-start gap-x-7 gap-y-2 font-medium text-primary">
        {state === "failed" && onRetry && (
          <button
            type="button"
            className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-primary-foreground"
            onClick={() => {
              focusContent();
              onRetry();
            }}
          >
            Riprova
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
