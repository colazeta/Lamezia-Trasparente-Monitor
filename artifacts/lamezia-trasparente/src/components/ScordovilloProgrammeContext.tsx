import { useEffect, useRef } from "react";
import { Link } from "wouter";

import { SCORDOVILLO_DISCUSSION_IDS } from "@/data/proposalScoutingUpdates20261120Scordovillo";

const context = {
  date: "2026-12-03",
  dateLabel: "3 dicembre 2026",
  sourceUrl:
    "https://www.ansa.it/calabria/notizie/2026/12/03/demolite-altre-tre-abitazioni-nellinsediamento-scordovillo-a-lamezia_701b9dd3-38f3-47da-82dd-11b84d76ef69.html",
  republishedNoteUrl:
    "https://www.catanzaroinforma.it/cronaca/2026/12/03/scordovillo-demolite-tre-abitazioni-abusive-e-ricollocate-15-persone/435700/",
  ministryNoteUrl:
    "https://www.interno.gov.it/it/notizie/insediamento-scordovillo-proseguono-attivita-demolizione-dei-manufatti-abusivi-e-bonifica-dellarea",
  housingNoticeUrl:
    "https://www.aterpcalabria.it/wp-content/uploads/2026/12/20261124_avviso_pubblico_UIA3.pdf#page=3",
  housingDeadline: "2026-12-18T23:59:00+01:00",
  editorialArchiveRoute:
    "/convocazioni/editorial-consiglio-aperto-scordovillo-2026-11",
} as const;

// Linked together in ATERP’s 11 December notice no. 7; article 3 names all three.
const housingForms = [
  ["A.1 Domanda di partecipazione", "Allegato-A.1-Manifestazione-di-Interesse-1-1-1.docx"],
  ["A.2 Dichiarazione", "Allegato-A.2-Dichiarazione-di-insussistenza-3-1.docx"],
  ["A.3 Offerta economica", "Allegato-A.3-Offerta-economica-4-1.docx"],
] as const;

const employment = {
  date: "2026-12-10",
  dateLabel: "10 dicembre 2026",
  accountUrl:
    "https://ildispaccio.it/calabria/catanzaro/2026/12/10/scordovillo-90-colloqui-di-orientamento-e-7-tirocini-attivati-ora-il-confronto-con-le-imprese/",
  programmeUrl:
    "https://calabriaeuropa.regione.calabria.it/wp-content/uploads/2025/07/DDG-n.-9206-del-25.06.2025-appr.-progetto-esecutivo-e-atto-conc.-obbligo-Scordovillo.pdf#page=41",
} as const;

const sharedHeadingHashes = new Set([
  "#scordovillo-avanzamento",
  "#scordovillo-lavoro",
  "#scordovillo-avviso-aterp",
]);

// Render once for the shared subject, not in either proposal's event history.
export function ScordovilloProgrammeContext({
  proposals,
}: {
  proposals: readonly { id: string }[];
}) {
  const programmeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let frame: number | undefined;
    const revealSharedHeading = () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      const { hash } = window.location;
      if (!sharedHeadingHashes.has(hash)) return;
      frame = window.requestAnimationFrame(() => {
        if (window.location.hash !== hash) return;
        const heading = programmeRef.current?.querySelector<HTMLElement>(hash);
        if (!heading) return;
        heading.focus({ preventScroll: true });
        heading.scrollIntoView?.({ block: "start" });
      });
    };
    // A cold URL is processed before this lazy page has rendered its headings.
    revealSharedHeading();
    window.addEventListener("hashchange", revealSharedHeading);
    return () => {
      window.removeEventListener("hashchange", revealSharedHeading);
      if (frame !== undefined) window.cancelAnimationFrame(frame);
    };
  }, []);

  if (!proposals.some(({ id }) =>
    SCORDOVILLO_DISCUSSION_IDS.some((item) => item === id),
  )) return null;

  return (
    <aside
      ref={programmeRef}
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
          tabIndex={-1}
          className="scroll-mt-24 font-display text-base font-semibold"
        >
          Scordovillo: tre demolizioni e 15 persone ricollocate
        </h3>
      </div>
      <p className="text-sm leading-relaxed text-foreground">
        Al 3 dicembre avevano lasciato l’insediamento 62 dei 97 nuclei censiti,
        pari a 270 persone su 403, secondo la Prefettura di Catanzaro.
      </p>
      <p className="text-xs leading-relaxed text-muted-foreground">
        È un aggiornamento sul programma, non un esito della seduta o delle
        proposte. Non attesta la fine della bonifica, né acquisti o assegnazioni.
      </p>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <li>
          <a className="font-semibold text-primary underline" href={context.ministryNoteUrl}>
            Ministero dell’Interno: stessi dati (4 dicembre)
          </a>
        </li>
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
      <section
        aria-labelledby="scordovillo-lavoro"
        className="space-y-1 border-t border-border pt-2"
      >
        <h4 id="scordovillo-lavoro" tabIndex={-1} className="scroll-mt-24 text-sm font-semibold">
          INTRECCI: orientamento al lavoro e tirocini
        </h4>
        <p className="text-sm leading-relaxed">
          22 giovani adulti orientati al lavoro e sette tirocini avviati tra giugno
          e settembre 2026. Il resoconto del{" "}
          <time dateTime={employment.date}>{employment.dateLabel}</time> non dice
          quanti siano conclusi né se ci siano assunzioni.
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <li>
            <a className="font-semibold text-primary underline" href={employment.accountUrl}>
              Resoconto del progetto ripreso da Il Dispaccio
            </a>
          </li>
          <li>
            <a className="font-semibold text-primary underline" href={employment.programmeUrl}>
              Regione Calabria: piano di intervento (PDF)
            </a>
          </li>
        </ul>
      </section>
      <section
        aria-labelledby="scordovillo-avviso-aterp"
        className="space-y-1 border-t border-border pt-2"
      >
        <h4 id="scordovillo-avviso-aterp" tabIndex={-1} className="scroll-mt-24 text-sm font-semibold">
          ATERP: ricerca di immobili in vendita a Lamezia
        </h4>
        <p className="text-sm leading-relaxed">
          Per chi offre un immobile in vendita, solo nel Comune di Lamezia Terme. Non
          è per chi cerca un alloggio. Offerte entro il{" "}
          <time dateTime={context.housingDeadline} className="font-semibold">
            18 dicembre 2026 alle 23:59
          </time>{" "}
          (ora italiana).
        </p>
        <ul aria-label="Moduli ufficiali ATERP" className="flex flex-wrap gap-x-4 gap-y-1">
          {housingForms.map(([label, file]) => (
            <li key={file}>
              <a
                className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline"
                href={`https://www.aterpcalabria.it/wp-content/uploads/2026/10/${file}`}
              >
                {label} (DOCX)
              </a>
            </li>
          ))}
        </ul>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Servono anche la relazione e i documenti tecnici dell’articolo 3.
          L’articolo 2 spiega l’invio, anche senza PEC.
        </p>
        <a className="text-sm font-semibold text-primary underline" href={context.housingNoticeUrl}>
          Leggi l’avviso ufficiale ATERP (PDF)
        </a>
      </section>
    </aside>
  );
}
