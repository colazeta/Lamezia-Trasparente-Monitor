import { ExternalLink } from "lucide-react";

const FELS_2026_SOURCE =
  "https://www.anciabruzzo.it/wp-content/uploads/2026/05/FONDI-PER-COMUNE-decreto-fl-10-03-2026-all-1.1-utenti-risorse-aggiuntive-1.pdf#page=7";
const IFEL_NURSERY_SOURCE =
  "https://obiettiviincomune.fondazioneifel.it/obs/AsiliNido";
const MUNICIPAL_CAPACITY_SOURCE =
  "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/dup/2026-2028/dup-2026-2028.pdf#page=57";

const sourceLink =
  "inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export function NurserySourceReferences() {
  return (
    <section
      aria-labelledby="opendata-nursery-sources"
      className="mb-8 rounded-xl border border-card-border bg-card p-4 sm:p-5"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">
        Fonti esterne · Verificate il 6 dicembre 2026
      </p>
      <h2
        id="opendata-nursery-sources"
        className="mt-1 font-display text-lg font-bold text-foreground"
      >
        Asili nido: posti, fondi e obiettivi
      </h2>
      <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="font-semibold text-foreground">Capacità comunale</dt>
          <dd className="mt-1 text-muted-foreground">
            77 posti complessivi in tre nidi, secondo il DUP. Non sono posti liberi.
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">Riparto 2026</dt>
          <dd className="mt-1 text-muted-foreground">
            1.242.225,44 €; obiettivo di 162 utenti aggiuntivi.
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">Quadro IFEL 2027</dt>
          <dd className="mt-1 text-muted-foreground">
            2.768.169,04 €; obiettivo di 361 utenti aggiuntivi, nel quadro
            approvato dalla Commissione tecnica per i fabbisogni standard.
          </dd>
        </div>
      </dl>
      <p className="mt-3 max-w-prose text-sm text-muted-foreground">
        Gli obiettivi non sono iscrizioni effettive e non vanno sommati ai posti
        comunali. Il quadro 2027 non attesta un’erogazione o l’apertura del nido Nike.
        La scheda è aggiornata a mano dopo la verifica delle fonti.
      </p>
      <ul className="mt-2">
        {[
          [MUNICIPAL_CAPACITY_SOURCE, "Capacità nel DUP comunale (PDF)"],
          [FELS_2026_SOURCE, "Allegato del riparto 2026 (PDF)"],
          [IFEL_NURSERY_SOURCE, "Quadro IFEL: seleziona Lamezia Terme"],
        ].map(([href, label]) => (
          <li key={href}>
            <a className={sourceLink} href={href}>
              {label}
              <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
