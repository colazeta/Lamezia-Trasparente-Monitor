import type { ReactNode } from "react";
import { Link } from "wouter";

import { PageMeta } from "@/components/seo/PageMeta";
import { isUnpublishedService } from "@/lib/queryRetry";

const MISSING_STATUS = new Set([400, 404, 410]);

/** «Non c’è», «non è collegata» e «non risponde» sono tre risposte diverse. */
export function recordState(error: unknown) {
  if (!error) return "missing";
  if (isUnpublishedService(error)) return "unpublished";
  return MISSING_STATUS.has(Number((error as { status?: unknown }).status)) ? "missing" : "failed";
}

const REASONS = {
  missing: "Controlla l’indirizzo o cercala nell’elenco.",
  unpublished:
    "Il suo archivio non è collegato a questa edizione del sito. Non vuol dire che la scheda non esista.",
  failed: "Il servizio non ha risposto. Non vuol dire che la scheda non esista.",
};

/** Al posto di una scheda che non si può mostrare, con il motivo corretto. */
export function RecordUnavailable({
  error,
  missing,
  back,
  onRetry,
  children,
}: {
  /** Errore della richiesta. Manca quando l’indirizzo non è valido. */
  error?: unknown;
  /** Titolo quando la scheda non c’è, per esempio «Tema non trovato». */
  missing: string;
  /** Solo se la pagina non ha già un collegamento all’elenco. */
  back?: { href: string; label: string };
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

  return (
    <div data-record-state={state}>
      <PageMeta title={title} description={REASONS[state]} noIndex />
      <h1 className="civic-title">{title}</h1>
      <p className="civic-intro-text">{REASONS[state]}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-2 font-medium text-primary">
        {state === "failed" && onRetry && (
          <button
            type="button"
            className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-primary-foreground"
            onClick={onRetry}
          >
            Riprova
          </button>
        )}
        {back && (
          <Link href={back.href} className="inline-flex min-h-11 items-center hover:underline">
            {back.label}
          </Link>
        )}
        {children}
      </div>
    </div>
  );
}
