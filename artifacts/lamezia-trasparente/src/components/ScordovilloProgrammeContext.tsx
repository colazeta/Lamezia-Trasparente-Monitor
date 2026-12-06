import { Link } from "wouter";

import { SCORDOVILLO_DISCUSSION_IDS } from "@/data/proposalScoutingUpdates20261120Scordovillo";

const context = {
  date: "2026-12-03",
  dateLabel: "3 dicembre 2026",
  sourceUrl:
    "https://www.ansa.it/calabria/notizie/2026/12/03/demolite-altre-tre-abitazioni-nellinsediamento-scordovillo-a-lamezia_701b9dd3-38f3-47da-82dd-11b84d76ef69.html",
  republishedNoteUrl:
    "https://www.catanzaroinforma.it/cronaca/2026/12/03/scordovillo-demolite-tre-abitazioni-abusive-e-ricollocate-15-persone/435700/",
  editorialArchiveRoute:
    "/convocazioni/editorial-consiglio-aperto-scordovillo-2026-11",
} as const;

// Render once for the shared subject, not in either proposal's event history.
export function ScordovilloProgrammeContext({
  proposals,
}: {
  proposals: readonly { id: string }[];
}) {
  if (
    !proposals.some(({ id }) =>
      SCORDOVILLO_DISCUSSION_IDS.some((item) => item === id),
    )
  ) {
    return null;
  }

  return (
    <aside
      aria-labelledby="scordovillo-avanzamento"
      className="mt-3 space-y-2 rounded-xl border border-border bg-card px-4 py-3"
    >
      <div>
        <p className="text-xs text-muted-foreground">
          Contesto del programma ·{" "}
          <time dateTime={context.date}>{context.dateLabel}</time>
        </p>
        <h3
          id="scordovillo-avanzamento"
          className="font-display text-base font-semibold"
        >
          Scordovillo: tre demolizioni e 15 persone ricollocate
        </h3>
      </div>
      <p className="text-sm leading-relaxed text-foreground">
        Secondo una nota della Prefettura di Catanzaro riportata da ANSA, il 3
        dicembre sono state demolite tre unità abitative e ricollocate 15
        persone. A quella data avevano lasciato l’insediamento 62 dei 97 nuclei
        censiti, pari a 270 persone su 403. Questi totali comprendono anche
        l’ultimo intervento.
      </p>
      <p className="text-xs leading-relaxed text-muted-foreground">
        È un aggiornamento sul programma, non un esito della seduta del 19
        novembre né delle singole proposte. Non attesta il completamento della
        bonifica né l’esito di specifici acquisti o procedure di assegnazione.
      </p>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <li>
          <a
            className="font-semibold text-primary underline"
            href={context.sourceUrl}
          >
            ANSA: nota della Prefettura
          </a>
        </li>
        <li>
          <a
            className="font-semibold text-primary underline"
            href={context.republishedNoteUrl}
          >
            La stessa nota ripubblicata da CatanzaroInforma
          </a>
        </li>
        <li>
          <Link
            className="font-semibold text-primary underline"
            href={context.editorialArchiveRoute}
          >
            Contesto del Consiglio aperto del 19 novembre
          </Link>
        </li>
      </ul>
    </aside>
  );
}
