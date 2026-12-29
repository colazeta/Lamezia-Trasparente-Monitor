import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { focusContent } from "@/components/layout/focusContent";
import { isUnpublishedService } from "@/lib/queryRetry";

/**
 * Al posto di un elenco che non si può mostrare: il motivo una volta sola e le
 * pagine dove la stessa materia si può leggere. «Riprova» compare solo se un
 * secondo tentativo può servire.
 */
export function ListUnavailable({
  error,
  title,
  subject,
  onRetry,
  alternatives,
}: {
  error?: unknown;
  title: string;
  /** Che cosa manca, al plurale: «gli atti», «i pareri». */
  subject: string;
  onRetry: () => void;
  alternatives: readonly { href: string; label: string; note: string }[];
}) {
  const unpublished = isUnpublishedService(error);
  return (
    <section className="max-w-3xl" aria-labelledby="elenco-non-disponibile">
      <h2 id="elenco-non-disponibile" className="text-2xl font-bold tracking-tight">
        {title}
      </h2>
      <p role="status" className="mt-2 max-w-prose text-muted-foreground">
        {unpublished
          ? "L’archivio non è collegato a questa edizione del sito."
          : "La richiesta non è riuscita."}{" "}
        Non vuol dire che {subject} non esistano.
      </p>
      {!unpublished && (
        <button
          type="button"
          className="min-h-11 font-semibold text-primary underline"
          onClick={() => {
            focusContent();
            onRetry();
          }}
        >
          Riprova
        </button>
      )}
      <h3 className="mt-7 text-lg font-semibold tracking-tight">Puoi consultare anche</h3>
      <ul className="mt-2 border-b border-border">
        {alternatives.map(({ href, label, note }) => (
          <li key={href} className="border-t border-border">
            <Link href={href} className="group flex min-h-16 items-center justify-between gap-4 py-3">
              <span>
                <strong className="block font-semibold group-hover:underline">{label}</strong>
                <span className="text-sm text-muted-foreground">{note}</span>
              </span>
              <ArrowRight size={18} className="shrink-0 text-primary" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
